import { useEffect } from 'react';
import { toast } from 'sonner';
import { useAlbumStore, loadAutosave } from '@/state/albumStore';
import { useUIStore } from '@/state/uiStore';
import { Onboarding } from '@/components/Onboarding';
import { Editor } from '@/components/Editor';
import { Toolbar } from '@/components/Toolbar';
import { PageNav } from '@/components/PageNav';
import { SidePanel } from '@/components/SidePanel';
import { LayoutPickerModal } from '@/components/LayoutPickerModal';
import { ExportDialog } from '@/components/ExportDialog';
import { getTheme } from '@/lib/themes';

export default function App() {
  const album = useAlbumStore(s => s.album);
  const setAlbum = useAlbumStore(s => s.setAlbum);
  const setOnboarding = useUIStore(s => s.setOnboarding);
  const showOnboarding = useUIStore(s => s.showOnboarding);
  const fitZoom = useUIStore(s => s.fitZoom);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      const snap = await loadAutosave();
      if (cancelled) return;
      if (snap) {
        setAlbum(snap.album);
        toast.success(`Draft restored from ${new Date(snap.savedAt).toLocaleString()}`, {
          action: {
            label: 'Start new',
            onClick: () => { setAlbum(null as any); setOnboarding(true); },
          },
          duration: 6000,
        });
        return;
      }
      setOnboarding(true);
    })();
    fitZoom();
    const onResize = () => fitZoom();
    window.addEventListener('resize', onResize);
    return () => { cancelled = true; window.removeEventListener('resize', onResize); };
  }, [setAlbum, setOnboarding, fitZoom]);

  const theme = album ? getTheme(album.theme) : null;
  const bg = theme?.background ?? 'linear-gradient(135deg, #1a1025 0%, #321d4f 100%)';

  return (
    <div className="w-full h-full overflow-hidden" style={{ background: bg }}>
      {showOnboarding && <Onboarding />}
      {album && (
        <>
          <Toolbar />
          <Editor />
          <PageNav />
          <SidePanel />
          <LayoutPickerModal />
          <ExportDialog />
        </>
      )}
    </div>
  );
}
