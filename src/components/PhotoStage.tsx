import { useEffect, useRef, useState } from 'react';
import { computeFitTransform, clampCrop } from '@/lib/crop';
import { composeFilter } from '@/lib/filters';
import { getBlobUrl } from '@/lib/storage';
import type { Crop, Filter } from '@/types/album';
import { cn } from '@/lib/utils';

interface PhotoStageProps {
  blobId: string | null;
  crop: Crop;
  filter?: Filter;
  rotation?: number;
  flipH?: boolean;
  flipV?: boolean;
  blurBg?: number;
  alt?: string;
  onCropChange?: (next: Crop) => void;
  className?: string;
  hint?: string;
  placeholder?: React.ReactNode;
}

export function PhotoStage({
  blobId, crop, filter, rotation = 0, flipH = false, flipV = false,
  blurBg = 0, alt = '', onCropChange, className, hint, placeholder,
}: PhotoStageProps) {
  const stageRef = useRef<HTMLDivElement>(null);
  const imgRef = useRef<HTMLImageElement>(null);
  const [url, setUrl] = useState<string | null>(null);
  const [dragging, setDragging] = useState(false);

  useEffect(() => {
    let cancelled = false;
    if (!blobId) { setUrl(null); return; }
    getBlobUrl(blobId).then(u => { if (!cancelled) setUrl(u); });
    return () => { cancelled = true; };
  }, [blobId]);

  useEffect(() => {
    const img = imgRef.current;
    const stage = stageRef.current;
    if (!img || !stage || !url) return;
    const apply = () => {
      const cellW = stage.clientWidth;
      const cellH = stage.clientHeight;
      if (!cellW || !cellH || !img.naturalWidth) return;
      const t = computeFitTransform(img.naturalWidth, img.naturalHeight, cellW, cellH, crop);
      img.style.width = img.naturalWidth + 'px';
      img.style.height = img.naturalHeight + 'px';
      let extra = '';
      if (rotation) extra += ` rotate(${rotation}deg)`;
      if (flipH || flipV) extra += ` scale(${flipH ? -1 : 1}, ${flipV ? -1 : 1})`;
      img.style.transform = `translate(calc(-50% + ${t.tx}px), calc(-50% + ${t.ty}px)) scale(${t.scale})${extra}`;
    };
    if (img.complete && img.naturalWidth) apply();
    else img.onload = apply;
    const ro = new ResizeObserver(apply);
    ro.observe(stage);
    return () => ro.disconnect();
  }, [url, crop, rotation, flipH, flipV]);

  // Pointer drag for pan
  useEffect(() => {
    const img = imgRef.current;
    const stage = stageRef.current;
    if (!img || !stage || !url || !onCropChange) return;
    let startX = 0, startY = 0;
    let startCrop: Crop = crop;
    let stageW = 0, stageH = 0, imgW = 0, imgH = 0;
    let active = false;
    const onPointerDown = (e: PointerEvent) => {
      if (e.button !== 0) return;
      stageW = stage.clientWidth; stageH = stage.clientHeight;
      imgW = img.naturalWidth; imgH = img.naturalHeight;
      if (!stageW || !stageH || !imgW || !imgH) return;
      active = true;
      startX = e.clientX; startY = e.clientY;
      startCrop = { ...crop };
      img.setPointerCapture(e.pointerId);
      setDragging(true);
      e.preventDefault();
    };
    const onPointerMove = (e: PointerEvent) => {
      if (!active) return;
      const t = computeFitTransform(imgW, imgH, stageW, stageH, startCrop);
      const excessX = Math.max(0, t.dispW - stageW);
      const excessY = Math.max(0, t.dispH - stageH);
      const dx = e.clientX - startX;
      const dy = e.clientY - startY;
      const panX = startCrop.panX + (excessX > 0 ? (dx * 2 / excessX) : 0);
      const panY = startCrop.panY + (excessY > 0 ? (dy * 2 / excessY) : 0);
      onCropChange(clampCrop({ ...startCrop, panX, panY }));
    };
    const onPointerUp = () => { active = false; setDragging(false); };
    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      const delta = -Math.sign(e.deltaY) * 0.08;
      const newZoom = Math.max(0.5, Math.min(3.0, (crop.zoom || 1) + delta));
      onCropChange(clampCrop({ ...crop, zoom: newZoom }));
    };
    img.addEventListener('pointerdown', onPointerDown);
    img.addEventListener('pointermove', onPointerMove);
    img.addEventListener('pointerup', onPointerUp);
    img.addEventListener('pointercancel', onPointerUp);
    img.addEventListener('wheel', onWheel, { passive: false });
    return () => {
      img.removeEventListener('pointerdown', onPointerDown);
      img.removeEventListener('pointermove', onPointerMove);
      img.removeEventListener('pointerup', onPointerUp);
      img.removeEventListener('pointercancel', onPointerUp);
      img.removeEventListener('wheel', onWheel);
    };
  }, [url, crop, onCropChange]);

  return (
    <div
      ref={stageRef}
      className={cn('relative w-full h-full overflow-hidden rounded-2xl', className)}
    >
      {url ? (
        <>
          {blurBg > 0 && (
            <img
              src={url}
              aria-hidden
              className="absolute inset-0 w-[120%] h-[120%] object-cover -inset-[10%] z-0 pointer-events-none"
              style={{ filter: `blur(${blurBg}px) saturate(1.4)`, transform: 'scale(1.2)' }}
            />
          )}
          <img
            ref={imgRef}
            src={url}
            alt={alt}
            className={cn('absolute left-1/2 top-1/2 z-10 select-none touch-none', dragging ? 'cursor-grabbing' : 'cursor-grab')}
            style={{ filter: composeFilter(filter), willChange: 'transform' }}
            draggable={false}
          />
          {hint && (
            <div className="absolute bottom-2 left-1/2 -translate-x-1/2 bg-chitra-700/85 text-white text-[10px] px-2 py-1 rounded-full pointer-events-none opacity-0 hover:opacity-100 transition-opacity z-20">
              {hint}
            </div>
          )}
        </>
      ) : (
        placeholder
      )}
    </div>
  );
}
