import { useEffect } from 'react';
import { toast } from 'sonner';
import { Plus, Save, FolderOpen, FileText, Image as ImageIcon, Undo2, Redo2, Sparkles, Trash2, FilePlus, FileMinus, Grid3X3 } from 'lucide-react';
import { useAlbumStore } from '@/state/albumStore';
import { useUIStore } from '@/state/uiStore';
import { saveProjectToFile, pickProjectFile, loadAlbumZip } from '@/lib/projectIO';
import { processImageFile } from '@/lib/image';
import { LAYOUTS } from '@/lib/layouts';
import { parseTemplate } from '@/lib/gridMath';
import { cn } from '@/lib/utils';

export function Toolbar() {
  const album = useAlbumStore(s => s.album);
  const setAlbum = useAlbumStore(s => s.setAlbum);
  const undo = (useAlbumStore as any).temporal.getState().undo;
  const redo = (useAlbumStore as any).temporal.getState().redo;
  const fileHandle = useUIStore(s => s.fileHandle);
  const setFileHandle = useUIStore(s => s.setFileHandle);
  const setOnboarding = useUIStore(s => s.setOnboarding);
  const setExportDialog = useUIStore(s => s.setExportDialog);
  const gridEditMode = useUIStore(s => s.gridEditMode);
  const setGridEditMode = useUIStore(s => s.setGridEditMode);
  const currentPageIndex = useUIStore(s => s.currentPageIndex);
  const setPage = useUIStore(s => s.setPage);
  const addPage = useAlbumStore(s => s.addContentPageAfter);
  const removePage = useAlbumStore(s => s.removeContentPage);
  const setCellPhoto = useAlbumStore(s => s.setCellPhoto);

  if (!album) return null;
  const pg = album.pages[currentPageIndex];
  const activeLayout = pg?.type === 'content' ? LAYOUTS[pg.layout] : null;
  const activeTracks = activeLayout ? parseTemplate(activeLayout.template) : null;
  const canResizeGrid = !!activeTracks && (activeTracks.rows.length > 1 || activeTracks.cols.length > 1);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const tag = (document.activeElement as HTMLElement)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') {
        if ((e.ctrlKey || e.metaKey) && e.key === 's') { e.preventDefault(); doSave(); }
        return;
      }
      if ((e.ctrlKey || e.metaKey) && e.shiftKey && (e.key === 'z' || e.key === 'Z')) { e.preventDefault(); redo(); }
      else if ((e.ctrlKey || e.metaKey) && (e.key === 'z' || e.key === 'Z')) { e.preventDefault(); undo(); }
      else if ((e.ctrlKey || e.metaKey) && e.key === 's') { e.preventDefault(); doSave(); }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [album]);

  const doSave = async () => {
    if (!album) return;
    const t = toast.loading('Saving project archive...');
    try {
      const handle = await saveProjectToFile(album, fileHandle);
      if (handle) setFileHandle(handle);
      toast.success('Album saved', { id: t });
    } catch (e: any) {
      toast.error('Save failed: ' + (e?.message || 'unknown'), { id: t });
    }
  };
  const doSaveAs = async () => {
    setFileHandle(null);
    await doSave();
  };
  const doOpen = async () => {
    const picked = await pickProjectFile();
    if (!picked) return;
    const t = toast.loading('Opening album...');
    try {
      const a = await loadAlbumZip(picked.file);
      setAlbum(a);
      if (picked.handle) setFileHandle(picked.handle);
      setPage(0);
      toast.success('Album loaded', { id: t });
    } catch (e: any) {
      toast.error('Open failed: ' + (e?.message || 'invalid file'), { id: t });
    }
  };
  const doNew = () => {
    if (window.confirm('Discard current album and start a new one?')) {
      setAlbum(null as any);
      setOnboarding(true);
    }
  };

  const onMultiUpload = () => {
    const inp = document.createElement('input');
    inp.type = 'file';
    inp.accept = 'image/*';
    inp.multiple = true;
    inp.onchange = async () => {
      const files = Array.from(inp.files || []);
      if (!files.length) return;
      const total = files.length;
      const t = toast.loading(`Importing 0/${total} photos...`);
      let added = 0;
      let pageIdx = currentPageIndex;
      let cellIdx = 0;
      // Find first content page if cover
      if (album.pages[pageIdx].type !== 'content') {
        pageIdx = album.pages.findIndex(p => p.type === 'content');
      }
      // Find first empty cell on current page
      const pgFirst = album.pages[pageIdx];
      if (pgFirst.type === 'content') {
        const empty = pgFirst.cells.findIndex(c => c.type === 'photo' && !c.blobId);
        cellIdx = empty >= 0 ? empty : 0;
      }
      for (let i = 0; i < files.length; i++) {
        try {
          toast.loading(`Importing ${i + 1}/${total} photos...`, { id: t });
          // Find next empty photo cell
          while (true) {
            const p = album.pages[pageIdx];
            if (p.type === 'content' && cellIdx < p.cells.length) {
              if (p.cells[cellIdx].type === 'photo' && !p.cells[cellIdx].blobId) break;
              cellIdx++;
            } else {
              cellIdx = 0;
              pageIdx++;
              if (pageIdx >= album.pages.length || album.pages[pageIdx].type !== 'content') {
                toast.warning('Ran out of pages. Add more pages and try again.', { id: t });
                return;
              }
            }
          }
          const result = await processImageFile(files[i]);
          await setCellPhoto(pageIdx, cellIdx, result.id, result.dominantColor);
          cellIdx++;
          added++;
        } catch (e: any) {
          toast.error('Skipped one: ' + e.message);
        }
      }
      toast.success(`Added ${added} photo(s)`, { id: t });
    };
    inp.click();
  };

  return (
    <div className="fixed top-0 left-0 right-0 z-40 glass-dark border-b border-white/10 px-4 py-2.5 flex items-center justify-between gap-3 no-print">
      <div className="flex items-center gap-2">
        <Sparkles className="text-chitra-300" size={20} />
        <h1 className="font-serif text-lg font-bold text-white">Chitra</h1>
        <span className="hidden sm:inline text-xs text-white/50 ml-1 font-sans">{album.title}</span>
      </div>
      <div className="flex items-center gap-1.5 flex-wrap justify-end">
        <button onClick={() => undo()} className="icon-btn" title="Undo (⌘Z)" aria-label="Undo"><Undo2 size={16} /></button>
        <button onClick={() => redo()} className="icon-btn" title="Redo (⌘⇧Z)" aria-label="Redo"><Redo2 size={16} /></button>
        <div className="w-px h-6 bg-white/15 mx-1" />
        <button onClick={doNew} className="btn-ghost" title="New album"><FileText size={14} /> New</button>
        <button onClick={doOpen} className="btn-ghost"><FolderOpen size={14} /> Open</button>
        <button onClick={doSave} className="btn-primary"><Save size={14} /> Save</button>
        <button onClick={doSaveAs} className="btn-ghost text-xs">Save As</button>
        <div className="w-px h-6 bg-white/15 mx-1" />
        <button onClick={onMultiUpload} className="btn-secondary"><ImageIcon size={14} /> Add Photos</button>
        {pg?.type === 'content' && (
          <button
            onClick={() => setGridEditMode(!gridEditMode)}
            className={cn(gridEditMode ? 'btn-secondary' : 'btn-ghost', !canResizeGrid && 'opacity-50 cursor-not-allowed')}
            title={gridEditMode ? 'Exit grid edit mode' : 'Resize grid tracks'}
            aria-label={gridEditMode ? 'Exit grid edit mode' : 'Resize grid tracks'}
            aria-pressed={gridEditMode}
            disabled={!canResizeGrid}
          >
            <Grid3X3 size={14} /> Grid
          </button>
        )}
        <button onClick={() => addPage(currentPageIndex)} className="btn-ghost"><FilePlus size={14} /> + Page</button>
        {pg?.type === 'content' && (
          <button
            onClick={async () => {
              if (window.confirm('Delete this page?')) await removePage(currentPageIndex);
            }}
            className="btn-ghost text-red-300 hover:text-red-200"
            title="Delete page"
          ><FileMinus size={14} /></button>
        )}
        <div className="w-px h-6 bg-white/15 mx-1" />
        <button onClick={() => setExportDialog(true)} className="btn-export"><Plus size={14} /> Export</button>
      </div>
    </div>
  );
}
