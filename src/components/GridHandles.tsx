import { useMemo, useRef } from 'react';
import { trackBoundaries, tracksToFractions, trackSpacePx } from '@/lib/gridMath';
import { cn } from '@/lib/utils';

export interface HandleSegment {
  start: number;
  end: number;
}

interface GridHandlesProps {
  rows: string[];
  cols: string[];
  containerWidth: number;
  containerHeight: number;
  gap?: number;
  padding?: number;
  rowSegments?: Record<number, HandleSegment[]>;
  colSegments?: Record<number, HandleSegment[]>;
  onRowResize: (handleIdx: number, deltaPx: number) => void;
  onColResize: (handleIdx: number, deltaPx: number) => void;
}

type DragState =
  | { axis: 'row'; handleIdx: number; start: number }
  | { axis: 'col'; handleIdx: number; start: number };

export function GridHandles({
  rows,
  cols,
  containerWidth,
  containerHeight,
  gap = 16,
  padding = 16,
  rowSegments,
  colSegments,
  onRowResize,
  onColResize,
}: GridHandlesProps) {
  const dragRef = useRef<DragState | null>(null);

  const rowPositions = useMemo(
    () => boundaryPositions(rows, containerHeight, padding, gap),
    [rows, containerHeight, padding, gap],
  );
  const colPositions = useMemo(
    () => boundaryPositions(cols, containerWidth, padding, gap),
    [cols, containerWidth, padding, gap],
  );

  const startDrag = (drag: DragState) => {
    dragRef.current = drag;

    const onPointerMove = (event: PointerEvent) => {
      event.preventDefault();
      const current = dragRef.current;
      if (!current) return;
      if (current.axis === 'row') {
        onRowResize(current.handleIdx, event.clientY - current.start);
      } else {
        onColResize(current.handleIdx, event.clientX - current.start);
      }
    };

    const onPointerUp = () => {
      dragRef.current = null;
      document.removeEventListener('pointermove', onPointerMove);
      document.removeEventListener('pointerup', onPointerUp);
    };

    document.addEventListener('pointermove', onPointerMove);
    document.addEventListener('pointerup', onPointerUp);
  };

  return (
    <div className="absolute inset-0 z-40 pointer-events-none no-print" aria-hidden="true">
      {rowPositions.flatMap((top, idx) => {
        const segments = rowSegments?.[idx];
        if (segments?.length) {
          return segments.map((segment, segmentIdx) => (
            <Handle
              key={`row-${idx}-${segmentIdx}`}
              testId={`row-handle-${idx}-segment-${segmentIdx}`}
              className="h-3 -translate-y-1/2 cursor-row-resize"
              style={{ top, left: segment.start, width: Math.max(0, segment.end - segment.start) }}
              onPointerDown={(event) => {
                event.preventDefault();
                startDrag({ axis: 'row', handleIdx: idx, start: event.clientY });
              }}
            />
          ));
        }

        return [
          <Handle
            key={`row-${idx}`}
            testId={`row-handle-${idx}`}
            className="left-4 right-4 h-3 -translate-y-1/2 cursor-row-resize"
            style={{ top }}
            onPointerDown={(event) => {
              event.preventDefault();
              startDrag({ axis: 'row', handleIdx: idx, start: event.clientY });
            }}
          />,
        ];
      })}
      {colPositions.flatMap((left, idx) => {
        const segments = colSegments?.[idx];
        if (segments?.length) {
          return segments.map((segment, segmentIdx) => (
            <Handle
              key={`col-${idx}-${segmentIdx}`}
              testId={`col-handle-${idx}-segment-${segmentIdx}`}
              className="w-3 -translate-x-1/2 cursor-col-resize"
              style={{ left, top: segment.start, height: Math.max(0, segment.end - segment.start) }}
              onPointerDown={(event) => {
                event.preventDefault();
                startDrag({ axis: 'col', handleIdx: idx, start: event.clientX });
              }}
            />
          ));
        }

        return [
          <Handle
            key={`col-${idx}`}
            testId={`col-handle-${idx}`}
            className="top-4 bottom-4 w-3 -translate-x-1/2 cursor-col-resize"
            style={{ left }}
            onPointerDown={(event) => {
              event.preventDefault();
              startDrag({ axis: 'col', handleIdx: idx, start: event.clientX });
            }}
          />,
        ];
      })}
    </div>
  );
}

function Handle({
  className,
  testId,
  style,
  onPointerDown,
}: {
  className: string;
  testId: string;
  style: React.CSSProperties;
  onPointerDown: (event: React.PointerEvent<HTMLButtonElement>) => void;
}) {
  return (
    <button
      type="button"
      data-testid={testId}
      className={cn(
        'absolute pointer-events-auto rounded-full bg-sky-400/45 ring-1 ring-sky-100/90 shadow-[0_0_18px_rgba(56,189,248,0.42)] transition-colors hover:bg-sky-400/75 active:bg-sky-300/90',
        className,
      )}
      style={style}
      onPointerDown={onPointerDown}
      tabIndex={-1}
    />
  );
}

function boundaryPositions(tracks: string[], containerPx: number, padding: number, gap: number): number[] {
  if (tracks.length <= 1 || containerPx <= padding * 2) return [];

  const trackSpace = trackSpacePx(tracks, containerPx, padding, gap);
  return trackBoundaries(tracksToFractions(tracks), trackSpace).map((boundary, idx) => (
    padding + boundary + gap * idx + gap / 2
  ));
}
