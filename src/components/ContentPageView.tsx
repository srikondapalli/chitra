import { useLayoutEffect, useMemo, useRef, useState } from 'react';
import { Camera, Settings, X, Maximize2, Minimize2, RotateCw, Crop } from 'lucide-react';
import { toast } from 'sonner';
import { GridHandles, type HandleSegment } from './GridHandles';
import { PhotoStage } from './PhotoStage';
import type { ContentPage, Cell } from '@/types/album';
import { useAlbumStore } from '@/state/albumStore';
import { useUIStore } from '@/state/uiStore';
import { processImageFile } from '@/lib/image';
import { LAYOUTS, frameClass } from '@/lib/layouts';
import { defaultCrop } from '@/lib/crop';
import { parseTemplate, resizeTracks, trackSpacePx } from '@/lib/gridMath';
import { cn } from '@/lib/utils';

interface Props { page: ContentPage; pageIdx: number }

export function ContentPageView({ page, pageIdx }: Props) {
  const layout = LAYOUTS[page.layout];
  const setCellPhoto = useAlbumStore(s => s.setCellPhoto);
  const removeCellPhoto = useAlbumStore(s => s.removeCellPhoto);
  const setCellField = useAlbumStore(s => s.setCellField);
  const setCustomGrid = useAlbumStore(s => s.setCustomGrid);
  const setLayoutPicker = useUIStore(s => s.setLayoutPicker);
  const openSidePanel = useUIStore(s => s.openSidePanel);
  const gridEditMode = useUIStore(s => s.gridEditMode);
  const gridRef = useRef<HTMLDivElement>(null);
  const [gridMetrics, setGridMetrics] = useState<{
    width: number;
    height: number;
    rowSegments: Record<number, HandleSegment[]>;
    colSegments: Record<number, HandleSegment[]>;
  }>({ width: 0, height: 0, rowSegments: {}, colSegments: {} });
  const defaultGrid = useMemo(() => parseTemplate(layout.template), [layout.template]);
  const effectiveRows = page.customGrid?.rows?.length ? page.customGrid.rows : defaultGrid.rows;
  const effectiveCols = page.customGrid?.cols?.length ? page.customGrid.cols : defaultGrid.cols;
  const rowSignature = effectiveRows.join(' ');
  const colSignature = effectiveCols.join(' ');
  const canEditGrid = gridEditMode && (effectiveRows.length > 1 || effectiveCols.length > 1);

  useLayoutEffect(() => {
    const node = gridRef.current;
    if (!node) return;

    const updateSize = () => {
      setGridMetrics({
        width: node.offsetWidth,
        height: node.offsetHeight,
        ...measureHandleSegments(node),
      });
    };

    updateSize();
    const observer = new ResizeObserver(updateSize);
    observer.observe(node);
    return () => observer.disconnect();
  }, [page.layout, rowSignature, colSignature, page.cells.length]);

  const onUpload = (cellIdx: number) => {
    const inp = document.createElement('input');
    inp.type = 'file';
    inp.accept = 'image/*';
    inp.onchange = async () => {
      const f = inp.files?.[0]; if (!f) return;
      const t = toast.loading('Processing photo...');
      try {
        const r = await processImageFile(f);
        await setCellPhoto(pageIdx, cellIdx, r.id, r.dominantColor);
        setCellField(pageIdx, cellIdx, { alt: f.name.replace(/\.[^.]+$/, '') });
        toast.success('Photo added', { id: t });
      } catch (e: any) {
        toast.error(e.message, { id: t });
      }
    };
    inp.click();
  };

  return (
    <div className="relative w-full h-full">
      <button
        onClick={() => setLayoutPicker(true)}
        className="absolute top-2 left-2 z-30 w-8 h-8 rounded-full bg-chitra-700/85 text-white flex items-center justify-center backdrop-blur-sm hover:bg-chitra-600 transition-colors no-print"
        title="Change layout"
        aria-label="Change layout"
      >
        <Settings size={16} />
      </button>
      <div
        ref={gridRef}
        data-chitra-grid="true"
        data-layout-id={page.layout}
        className={cn('w-full h-full grid gap-4 p-4', canEditGrid && 'pointer-events-none select-none')}
        style={{
          gridTemplate: layout.template,
          gridTemplateRows: effectiveRows.join(' '),
          gridTemplateColumns: effectiveCols.join(' '),
        }}
      >
        {page.cells.map((cell, idx) => {
          const placement = layout.placements?.[idx];
          const style: React.CSSProperties = {};
          if (placement?.gridRow) style.gridRow = placement.gridRow;
          if (placement?.gridColumn) style.gridColumn = placement.gridColumn;
          return (
            <CellView
              key={cell.id}
              cell={cell}
              cellIdx={idx}
              pageIdx={pageIdx}
              style={style}
              frameClassName={frameClass(cell.frame)}
              dominantColor={cell.dominantColor}
              onUpload={() => onUpload(idx)}
              onRemove={() => removeCellPhoto(pageIdx, idx)}
              onCropChange={(crop) => setCellField(pageIdx, idx, { crop })}
              onTextChange={(text) => setCellField(pageIdx, idx, { text })}
              onFitCover={() => setCellField(pageIdx, idx, { crop: { ...defaultCrop(), fit: 'cover' } })}
              onFitContain={() => setCellField(pageIdx, idx, { crop: { ...defaultCrop(), fit: 'contain' } })}
              onCenter={() => setCellField(pageIdx, idx, { crop: { ...cell.crop, panX: 0, panY: 0 } })}
              onRotate={() => setCellField(pageIdx, idx, { rotation: ((cell.rotation + 90) % 360) as any })}
              onEdit={() => openSidePanel({ kind: 'cell', pageIdx, cellIdx: idx })}
            />
          );
        })}
      </div>
      {canEditGrid && gridMetrics.width > 0 && gridMetrics.height > 0 && (
        <GridHandles
          rows={effectiveRows}
          cols={effectiveCols}
          containerWidth={gridMetrics.width}
          containerHeight={gridMetrics.height}
          rowSegments={gridMetrics.rowSegments}
          colSegments={gridMetrics.colSegments}
          onRowResize={(handleIdx, deltaPx) => {
            setCustomGrid(pageIdx, {
              rows: resizeTracks(effectiveRows, handleIdx, deltaPx, trackSpacePx(effectiveRows, gridMetrics.height, 16, 16)),
              cols: page.customGrid?.cols ?? null,
            });
          }}
          onColResize={(handleIdx, deltaPx) => {
            setCustomGrid(pageIdx, {
              rows: page.customGrid?.rows ?? null,
              cols: resizeTracks(effectiveCols, handleIdx, deltaPx, trackSpacePx(effectiveCols, gridMetrics.width, 16, 16)),
            });
          }}
        />
      )}
    </div>
  );
}

function measureHandleSegments(
  grid: HTMLDivElement,
): { rowSegments: Record<number, HandleSegment[]>; colSegments: Record<number, HandleSegment[]> } {
  const cells = Array.from(grid.children).filter((child): child is HTMLElement => child instanceof HTMLElement);
  const rowSegments: Record<number, HandleSegment[]> = {};
  const colSegments: Record<number, HandleSegment[]> = {};
  const rows = sortedUnique(cells.map(cell => cell.offsetTop));
  const cols = sortedUnique(cells.map(cell => cell.offsetLeft));

  rows.forEach((rowTop, idx) => {
    if (idx === 0) return;
    rowSegments[idx - 1] = mergeSegments(
      cells
        .filter(cell => Math.abs(cell.offsetTop - rowTop) < 2)
        .map(cell => ({ start: cell.offsetLeft, end: cell.offsetLeft + cell.offsetWidth })),
    );
  });

  cols.forEach((colLeft, idx) => {
    if (idx === 0) return;
    colSegments[idx - 1] = mergeSegments(
      cells
        .filter(cell => Math.abs(cell.offsetLeft - colLeft) < 2)
        .map(cell => ({ start: cell.offsetTop, end: cell.offsetTop + cell.offsetHeight })),
    );
  });

  return { rowSegments, colSegments };
}

function sortedUnique(values: number[]): number[] {
  return Array.from(new Set(values)).sort((a, b) => a - b);
}

function mergeSegments(segments: HandleSegment[]): HandleSegment[] {
  return segments
    .filter(segment => segment.end > segment.start)
    .sort((a, b) => a.start - b.start)
    .reduce<HandleSegment[]>((merged, segment) => {
      const previous = merged[merged.length - 1];
      if (!previous || segment.start > previous.end + 1) {
        merged.push(segment);
      } else {
        previous.end = Math.max(previous.end, segment.end);
      }
      return merged;
    }, []);
}

interface CellViewProps {
  cell: Cell;
  cellIdx: number;
  pageIdx: number;
  style?: React.CSSProperties;
  frameClassName: string;
  dominantColor: string | null;
  onUpload: () => void;
  onRemove: () => void;
  onCropChange: (crop: any) => void;
  onTextChange: (t: string) => void;
  onFitCover: () => void;
  onFitContain: () => void;
  onCenter: () => void;
  onRotate: () => void;
  onEdit: () => void;
}

function CellView(p: CellViewProps) {
  const { cell, style, frameClassName } = p;
  if (cell.type === 'text') {
    return (
      <div
        style={style}
        data-grid-cell={p.cellIdx}
        className="relative bg-beige-50/60 backdrop-blur-md rounded-2xl border border-white/40 p-4 flex"
      >
        <textarea
          value={cell.text}
          onChange={(e) => p.onTextChange(e.target.value)}
          placeholder="Type your text here..."
          className="w-full h-full bg-transparent border-none outline-none resize-none font-serif text-[15px] text-chitra-900 placeholder:text-chitra-400 leading-relaxed"
        />
      </div>
    );
  }
  return (
    <div
      style={style}
      data-grid-cell={p.cellIdx}
      className={cn(
        'group relative rounded-2xl border border-white/40 backdrop-blur-md transition-all',
        cell.blobId ? 'bg-white/30 shadow-md' : 'bg-white/10 cursor-pointer hover:bg-white/20',
        frameClassName,
      )}
      onClick={() => !cell.blobId && p.onUpload()}
    >
      <PhotoStage
        blobId={cell.blobId}
        crop={cell.crop}
        filter={cell.filter}
        rotation={cell.rotation}
        flipH={cell.flipH}
        flipV={cell.flipV}
        blurBg={cell.blurBg}
        alt={cell.alt}
        onCropChange={cell.blobId ? p.onCropChange : undefined}
        hint="Drag to pan · Wheel to zoom"
        placeholder={
          <div className="absolute inset-0 flex flex-col items-center justify-center text-chitra-300 pointer-events-none">
            <Camera size={36} className="mb-1.5" />
            <span className="text-xs">Click or drop photo</span>
          </div>
        }
      />
      {cell.blobId && (
        <>
          <div className="absolute top-2 left-2 z-30 hidden group-hover:flex flex-wrap gap-1 max-w-[60%]">
            <CellBtn onClick={p.onEdit} title="Edit (filter, frame, blur, alt)"><Settings size={14} /> Edit</CellBtn>
            <CellBtn onClick={p.onFitCover} title="Fill frame">Fill</CellBtn>
            <CellBtn onClick={p.onFitContain} title="Fit (contain)">Fit</CellBtn>
            <CellBtn onClick={p.onCenter} title="Center"><Crop size={12} /></CellBtn>
            <CellBtn onClick={p.onRotate} title="Rotate 90°"><RotateCw size={12} /></CellBtn>
          </div>
          <div className="absolute top-2 right-2 z-30 hidden group-hover:flex">
            <CellBtn onClick={p.onRemove} danger title="Remove photo"><X size={14} /></CellBtn>
          </div>
          <button
            onClick={p.onEdit}
            className="absolute bottom-2 right-2 z-20 w-7 h-7 rounded-full bg-chitra-700/90 text-white flex items-center justify-center shadow-lg border border-white/40 hover:bg-chitra-600 transition-all"
            title="Edit"
            aria-label="Edit"
          >
            <Settings size={13} />
          </button>
        </>
      )}
    </div>
  );
}

function CellBtn({ children, onClick, title, danger }: { children: React.ReactNode; onClick: () => void; title?: string; danger?: boolean }) {
  return (
    <button
      onClick={(e) => { e.stopPropagation(); onClick(); }}
      title={title}
      className={cn(
        'inline-flex items-center gap-1 px-2 h-7 rounded-md text-white text-[11px] font-medium backdrop-blur-sm transition-all hover:scale-105',
        danger ? 'bg-red-600/90 hover:bg-red-600' : 'bg-chitra-700/85 hover:bg-chitra-700'
      )}
    >
      {children}
    </button>
  );
}
