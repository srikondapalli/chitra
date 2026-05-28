import { useAlbumStore } from '@/state/albumStore';

interface Props { which: 'inside-front' | 'inside-back' }

export function InsidePageView({ which }: Props) {
  const album = useAlbumStore(s => s.album);
  const setCoverField = useAlbumStore(s => s.setCoverField);
  if (!album) return null;
  const text = which === 'inside-front' ? album.coverData.insideFrontText : album.coverData.insideBackText;
  const field = which === 'inside-front' ? 'insideFrontText' : 'insideBackText';
  const placeholder = which === 'inside-front'
    ? 'Write a dedication, intro, or leave blank...'
    : 'Inside back cover - notes, credits, or leave blank...';
  return (
    <div
      className="relative w-full h-full flex items-center justify-center overflow-hidden p-16"
      style={{ background: 'linear-gradient(135deg, rgba(245,240,232,0.95), rgba(179,136,217,0.05))' }}
    >
      <div className={`absolute ${which === 'inside-front' ? 'top-8 left-8' : 'bottom-8 right-8'} w-28 h-28 rounded-full border-2 border-chitra-500/12 pointer-events-none`} />
      <textarea
        value={text}
        onChange={(e) => setCoverField(field, e.target.value)}
        placeholder={placeholder}
        className="w-4/5 h-3/5 bg-transparent border-none outline-none resize-none font-serif italic text-lg text-chitra-500 text-center leading-loose placeholder:text-chitra-500/55"
      />
    </div>
  );
}
