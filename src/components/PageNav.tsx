import { useState } from 'react';
import { ChevronLeft, ChevronRight, ZoomIn, ZoomOut, Maximize } from 'lucide-react';
import { useAlbumStore } from '@/state/albumStore';
import { useUIStore } from '@/state/uiStore';

export function PageNav() {
  const album = useAlbumStore(s => s.album);
  const idx = useUIStore(s => s.currentPageIndex);
  const next = useUIStore(s => s.nextPage);
  const prev = useUIStore(s => s.prevPage);
  const jump = useUIStore(s => s.jumpToPage);
  const zoom = useUIStore(s => s.zoom);
  const zoomIn = useUIStore(s => s.zoomIn);
  const zoomOut = useUIStore(s => s.zoomOut);
  const fitZoom = useUIStore(s => s.fitZoom);

  const [editing, setEditing] = useState<string | null>(null);

  if (!album) return null;
  const total = album.pages.length;
  const pg = album.pages[idx];
  const labels: Record<string, string> = {
    'front-cover': 'Front Cover',
    'inside-front': 'Inside Front',
    'inside-back': 'Inside Back',
    'back-cover': 'Back Cover',
  };
  const label = labels[pg?.type] ?? '';

  return (
    <>
      {/* Zoom (top-left) */}
      <div className="fixed top-16 left-3 z-30 glass-dark rounded-xl px-2 py-1 flex items-center gap-1 no-print">
        <button onClick={zoomOut} className="icon-btn w-8 h-8" aria-label="Zoom out"><ZoomOut size={14} /></button>
        <span className="text-xs text-white/85 min-w-[40px] text-center">{Math.round(zoom * 100)}%</span>
        <button onClick={zoomIn} className="icon-btn w-8 h-8" aria-label="Zoom in"><ZoomIn size={14} /></button>
        <button onClick={fitZoom} className="icon-btn w-8 h-8" title="Fit to view" aria-label="Fit"><Maximize size={14} /></button>
      </div>

      {/* Page nav (bottom center) */}
      <div className="fixed bottom-4 left-1/2 -translate-x-1/2 z-40 glass-dark rounded-full px-4 py-2 flex items-center gap-3 shadow-2xl no-print">
        {label && (
          <span className="absolute -top-9 left-1/2 -translate-x-1/2 px-3 py-1 bg-chitra-700 text-chitra-200 rounded-full text-xs italic whitespace-nowrap shadow-lg">
            {label}
          </span>
        )}
        <button onClick={prev} disabled={idx === 0} className="icon-btn w-9 h-9 disabled:opacity-30" aria-label="Previous page">
          <ChevronLeft size={18} />
        </button>
        <div className="flex items-center gap-2 text-white/90 font-sans text-sm">
          <span>Page</span>
          <input
            type="number"
            min={1}
            max={total}
            value={editing ?? idx + 1}
            onChange={(e) => setEditing(e.target.value)}
            onFocus={(e) => { setEditing(String(idx + 1)); e.currentTarget.select(); }}
            onBlur={() => {
              const n = parseInt(editing ?? '');
              if (!isNaN(n)) jump(n, total);
              setEditing(null);
            }}
            onKeyDown={(e) => {
              if (e.key === 'Enter') (e.currentTarget as HTMLInputElement).blur();
              if (e.key === 'Escape') { setEditing(null); (e.currentTarget as HTMLInputElement).blur(); }
            }}
            className="w-14 px-2 py-1 bg-white/10 border border-white/20 rounded-md text-center text-white focus:outline-none focus:border-chitra-300"
          />
          <span className="text-white/60">/ {total}</span>
        </div>
        <button onClick={next} disabled={idx >= total - 1} className="icon-btn w-9 h-9 disabled:opacity-30" aria-label="Next page">
          <ChevronRight size={18} />
        </button>
      </div>
    </>
  );
}
