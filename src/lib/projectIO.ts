import { zipSync, unzipSync, strToU8, strFromU8 } from 'fflate';
import type { Album } from '@/types/album';
import { SCHEMA_VERSION, APP_VERSION } from '@/types/album';
import { getBlob, putBlob, clearAllUrls } from './storage';

export async function buildAlbumZip(album: Album, onProgress?: (done: number, total: number) => void): Promise<Blob> {
  const manifest = JSON.parse(JSON.stringify(album));
  manifest.schemaVersion = SCHEMA_VERSION;
  manifest.appVersion = APP_VERSION;
  manifest.updated = new Date().toISOString();
  const files: Record<string, Uint8Array> = {
    'manifest.json': strToU8(JSON.stringify(manifest, null, 2)),
  };
  const blobIds = new Set<string>();
  if (manifest.coverData?.frontImage) blobIds.add(manifest.coverData.frontImage);
  if (manifest.coverData?.backImage) blobIds.add(manifest.coverData.backImage);
  for (const pg of manifest.pages) {
    if (pg.type === 'content') {
      for (const c of pg.cells || []) if (c.blobId) blobIds.add(c.blobId);
    }
  }
  let i = 0;
  for (const id of blobIds) {
    i++;
    onProgress?.(i, blobIds.size);
    const blob = await getBlob(id);
    if (blob) files[`images/${id}.jpg`] = new Uint8Array(await blob.arrayBuffer());
    const thumb = await getBlob(id + ':thumb');
    if (thumb) files[`thumbs/${id}.jpg`] = new Uint8Array(await thumb.arrayBuffer());
  }
  const zipped = zipSync(files, { level: 6 });
  return new Blob([zipped as BlobPart], { type: 'application/zip' });
}

export async function loadAlbumZip(blob: Blob, onProgress?: (done: number, total: number) => void): Promise<Album> {
  const buf = new Uint8Array(await blob.arrayBuffer());
  const entries = unzipSync(buf);
  const manifestRaw = entries['manifest.json'];
  if (!manifestRaw) throw new Error('No manifest.json in archive');
  const manifest = JSON.parse(strFromU8(manifestRaw)) as Album;
  if (typeof manifest !== 'object' || !Array.isArray(manifest.pages)) {
    throw new Error('Invalid manifest');
  }
  const imageEntries = Object.keys(entries).filter(k => k.startsWith('images/') && k.endsWith('.jpg'));
  let i = 0;
  for (const path of imageEntries) {
    i++;
    onProgress?.(i, imageEntries.length);
    const id = path.slice(7, -4);
    if (id.includes('/') || id.includes('..')) continue;
    await putBlob(id, new Blob([entries[path] as BlobPart], { type: 'image/jpeg' }));
    const thumb = entries[`thumbs/${id}.jpg`];
    if (thumb) await putBlob(id + ':thumb', new Blob([thumb as BlobPart], { type: 'image/jpeg' }));
  }
  clearAllUrls();
  return manifest;
}

export async function downloadBlob(blob: Blob, filename: string): Promise<void> {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url; a.download = filename;
  document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export async function saveProjectToFile(album: Album, fileHandle: FileSystemFileHandle | null, onProgress?: (d: number, t: number) => void): Promise<FileSystemFileHandle | null> {
  const blob = await buildAlbumZip(album, onProgress);
  const safeName = (album.title || 'chitra-album').replace(/[^a-z0-9 _-]/gi, '_');
  const fileName = `${safeName}.album.zip`;
  if ('showSaveFilePicker' in window) {
    try {
      let handle = fileHandle;
      if (handle) {
        const perm = await (handle as any).queryPermission?.({ mode: 'readwrite' });
        if (perm !== 'granted') {
          const req = await (handle as any).requestPermission?.({ mode: 'readwrite' });
          if (req !== 'granted') handle = null;
        }
      }
      if (!handle) {
        handle = await (window as any).showSaveFilePicker({
          suggestedName: fileName,
          types: [{ description: 'Chitra Album', accept: { 'application/zip': ['.zip', '.album.zip'] } }],
        });
      }
      const writable = await (handle as any).createWritable();
      await writable.write(blob);
      await writable.close();
      return handle;
    } catch (e: any) {
      if (e?.name === 'AbortError') return fileHandle;
    }
  }
  await downloadBlob(blob, fileName);
  return fileHandle;
}

export async function pickProjectFile(): Promise<{ file: File; handle: FileSystemFileHandle | null } | null> {
  if ('showOpenFilePicker' in window) {
    try {
      const [handle] = await (window as any).showOpenFilePicker({
        types: [{ description: 'Chitra Album', accept: { 'application/zip': ['.zip', '.album.zip'] } }],
      });
      const file = await handle.getFile();
      return { file, handle };
    } catch (e: any) {
      if (e?.name === 'AbortError') return null;
    }
  }
  // Fallback: hidden input
  return new Promise((resolve) => {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = '.zip,.album.zip,application/zip';
    input.onchange = () => {
      const f = input.files?.[0];
      resolve(f ? { file: f, handle: null } : null);
    };
    input.click();
  });
}
