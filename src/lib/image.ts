// Image preprocessing: resize, EXIF rotate, color extraction
import { uuid } from './utils';
import { putBlob } from './storage';

export const MAX_DIM = 3600;
export const TARGET_QUALITY = 0.88;

export interface ProcessedImage {
  id: string;
  width: number;
  height: number;
  dominantColor: string | null;
  palette: string[];
}

export async function processImageFile(file: File): Promise<ProcessedImage> {
  if (!file.type.startsWith('image/') && !/\.(heic|heif)$/i.test(file.name)) {
    throw new Error(`Not an image: ${file.name}`);
  }
  if (/heic|heif/i.test(file.type) || /\.(heic|heif)$/i.test(file.name)) {
    throw new Error(`HEIC/HEIF not supported yet. Convert ${file.name} to JPEG first.`);
  }
  if (file.size > 50 * 1024 * 1024) {
    throw new Error(`File too large (>50 MB): ${file.name}`);
  }

  let bitmap: ImageBitmap;
  try {
    bitmap = await createImageBitmap(file, { imageOrientation: 'from-image' });
  } catch {
    bitmap = await createImageBitmap(file);
  }

  const scale = Math.min(1, MAX_DIM / Math.max(bitmap.width, bitmap.height));
  const tw = Math.round(bitmap.width * scale);
  const th = Math.round(bitmap.height * scale);

  const blob = await renderToBlob(bitmap, tw, th, TARGET_QUALITY);
  // Thumbnail
  const tscale = Math.min(1, 320 / Math.max(tw, th));
  const thw = Math.max(1, Math.round(tw * tscale));
  const thh = Math.max(1, Math.round(th * tscale));
  const thumbBlob = await renderToBlob(bitmap, thw, thh, 0.78);

  // Color palette
  const palette = await extractPalette(bitmap, thw, thh);

  bitmap.close?.();

  const id = uuid();
  await putBlob(id, blob);
  await putBlob(id + ':thumb', thumbBlob);

  return { id, width: tw, height: th, dominantColor: palette[0] ?? null, palette };
}

async function renderToBlob(bitmap: ImageBitmap, w: number, h: number, q: number): Promise<Blob> {
  const canvas = (typeof OffscreenCanvas !== 'undefined')
    ? new OffscreenCanvas(w, h)
    : Object.assign(document.createElement('canvas'), { width: w, height: h });
  const ctx = (canvas as any).getContext('2d')!;
  ctx.drawImage(bitmap, 0, 0, w, h);
  if ((canvas as any).convertToBlob) {
    return (canvas as OffscreenCanvas).convertToBlob({ type: 'image/jpeg', quality: q });
  }
  return new Promise<Blob>((resolve, reject) => {
    (canvas as HTMLCanvasElement).toBlob(b => b ? resolve(b) : reject(new Error('toBlob failed')), 'image/jpeg', q);
  });
}

async function extractPalette(bitmap: ImageBitmap, w: number, h: number): Promise<string[]> {
  const canvas = (typeof OffscreenCanvas !== 'undefined')
    ? new OffscreenCanvas(w, h)
    : Object.assign(document.createElement('canvas'), { width: w, height: h });
  const ctx = (canvas as any).getContext('2d')!;
  ctx.drawImage(bitmap, 0, 0, w, h);
  const data = ctx.getImageData(0, 0, w, h).data;
  const buckets: Record<string, number> = {};
  for (let i = 0; i < data.length; i += 16) {
    const r = Math.round(data[i] / 32) * 32;
    const g = Math.round(data[i + 1] / 32) * 32;
    const b = Math.round(data[i + 2] / 32) * 32;
    const brightness = (r + g + b) / 3;
    if (brightness < 25 || brightness > 235) continue;
    const key = `${r},${g},${b}`;
    buckets[key] = (buckets[key] || 0) + 1;
  }
  return Object.entries(buckets)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5)
    .map(e => {
      const [r, g, b] = e[0].split(',');
      return `rgb(${r},${g},${b})`;
    });
}
