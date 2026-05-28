import { useAlbumStore } from '@/state/albumStore';
import { useUIStore } from '@/state/uiStore';
import { ContentPageView } from './ContentPageView';
import { CoverPageView } from './CoverPageView';
import { InsidePageView } from './InsidePageView';
import { getTheme } from '@/lib/themes';

export function Editor() {
  const album = useAlbumStore(s => s.album);
  const idx = useUIStore(s => s.currentPageIndex);
  const zoom = useUIStore(s => s.zoom);
  if (!album) return null;
  const pg = album.pages[idx];
  if (!pg) return null;
  const theme = getTheme(album.theme);
  const wrapperStyle = { transform: `scale(${zoom})` };

  return (
    <div className="absolute inset-0 pt-16 pb-24 flex items-center justify-center overflow-hidden">
      <div
        className="w-[14in] h-[11in] bg-white rounded-md shadow-2xl overflow-hidden origin-center transition-transform duration-300"
        style={{ ...wrapperStyle, background: pg.type === 'content' ? theme.pageBackground : 'white' }}
      >
        {pg.type === 'front-cover' && <CoverPageView which="front" />}
        {pg.type === 'back-cover' && <CoverPageView which="back" />}
        {pg.type === 'inside-front' && <InsidePageView which="inside-front" />}
        {pg.type === 'inside-back' && <InsidePageView which="inside-back" />}
        {pg.type === 'content' && <ContentPageView page={pg} pageIdx={idx} />}
      </div>
    </div>
  );
}
