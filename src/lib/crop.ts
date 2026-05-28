import type { Crop } from '@/types/album';

export function defaultCrop(): Crop {
  return { fit: 'cover', zoom: 1, panX: 0, panY: 0 };
}

export interface FitTransform {
  scale: number;
  tx: number;
  ty: number;
  dispW: number;
  dispH: number;
}

export function computeFitTransform(
  imgW: number, imgH: number,
  cellW: number, cellH: number,
  crop: Crop
): FitTransform {
  const coverScale = Math.max(cellW / imgW, cellH / imgH);
  const containScale = Math.min(cellW / imgW, cellH / imgH);
  const baseScale = crop.fit === 'contain' ? containScale : coverScale;
  const finalScale = baseScale * Math.max(0.5, Math.min(3.0, crop.zoom || 1));
  const dispW = imgW * finalScale;
  const dispH = imgH * finalScale;
  const excessX = Math.max(0, dispW - cellW);
  const excessY = Math.max(0, dispH - cellH);
  const tx = (crop.panX || 0) * (excessX / 2);
  const ty = (crop.panY || 0) * (excessY / 2);
  return { scale: finalScale, tx, ty, dispW, dispH };
}

export function clampCrop(crop: Crop): Crop {
  return {
    fit: crop.fit ?? 'cover',
    zoom: Math.max(0.5, Math.min(3.0, crop.zoom || 1)),
    panX: Math.max(-1, Math.min(1, crop.panX || 0)),
    panY: Math.max(-1, Math.min(1, crop.panY || 0)),
  };
}
