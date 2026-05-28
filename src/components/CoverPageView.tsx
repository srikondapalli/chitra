import { Camera, Settings, X, RotateCw, Crop } from 'lucide-react';
import { toast } from 'sonner';
import { PhotoStage } from './PhotoStage';
import { useAlbumStore } from '@/state/albumStore';
import { useUIStore } from '@/state/uiStore';
import { processImageFile } from '@/lib/image';
import { cn } from '@/lib/utils';
import { frameClass } from '@/lib/layouts';

interface Props { which: 'front' | 'back' }

export function CoverPageView({ which }: Props) {
  const album = useAlbumStore(s => s.album);
  const setCoverField = useAlbumStore(s => s.setCoverField);
  const setCoverPhoto = useAlbumStore(s => s.setCoverPhoto);
  const removeCoverPhoto = useAlbumStore(s => s.removeCoverPhoto);
  const openSidePanel = useUIStore(s => s.openSidePanel);

  if (!album) return null;
  const d = album.coverData;
  const blobId = which === 'front' ? d.frontImage : d.backImage;
  const crop = which === 'front' ? d.frontCrop : d.backCrop;
  const filter = which === 'front' ? d.frontFilter : d.backFilter;
  const rotation = which === 'front' ? d.frontRotation : d.backRotation;
  const flipH = which === 'front' ? d.frontFlipH : d.backFlipH;
  const flipV = which === 'front' ? d.frontFlipV : d.backFlipV;
  const blurBg = which === 'front' ? d.frontBlurBg : d.backBlurBg;
  const frame = which === 'front' ? d.frontFrame : d.backFrame;

  const onUpload = () => {
    const inp = document.createElement('input');
    inp.type = 'file';
    inp.accept = 'image/*';
    inp.onchange = async () => {
      const f = inp.files?.[0]; if (!f) return;
      const t = toast.loading('Processing cover photo...');
      try {
        const r = await processImageFile(f);
        await setCoverPhoto(which, r.id);
        toast.success('Cover photo added (showing whole image, click Fill to crop to frame)', { id: t });
      } catch (e: any) {
        toast.error(e.message, { id: t });
      }
    };
    inp.click();
  };

  return (
    <div
      className="relative w-full h-full flex flex-col items-center justify-center overflow-hidden"
      style={{
        background: 'linear-gradient(160deg, rgba(245,240,232,0.95) 0%, rgba(179,136,217,0.08) 30%, rgba(245,240,232,0.9) 60%, rgba(74,44,110,0.05) 100%)',
      }}
    >
      <div className="absolute top-8 left-8 w-28 h-28 rounded-full border-2 border-chitra-500/15 pointer-events-none" />
      <div className="absolute bottom-8 right-8 w-20 h-20 rounded-full border-2 border-chitra-500/15 pointer-events-none" />

      <div
        className={cn(
          'relative z-10 group rounded-3xl overflow-hidden shadow-2xl border border-white/40',
          which === 'front' ? 'w-[65%] h-[60%]' : 'w-[55%] h-[50%]',
          !blobId && 'cursor-pointer bg-white/30 backdrop-blur-md',
          frameClass(frame),
        )}
        onClick={() => !blobId && onUpload()}
      >
        <PhotoStage
          blobId={blobId}
          crop={crop}
          filter={filter}
          rotation={rotation}
          flipH={flipH}
          flipV={flipV}
          blurBg={blurBg}
          alt=""
          onCropChange={blobId ? (next) => setCoverField(which === 'front' ? 'frontCrop' : 'backCrop', next) : undefined}
          hint="Drag to pan · Wheel to zoom"
          placeholder={
            <div className="absolute inset-0 flex flex-col items-center justify-center text-chitra-300 pointer-events-none">
              <Camera size={48} className="mb-2" />
              <span className="text-sm">Add {which === 'front' ? 'Cover' : 'Back'} Photo</span>
            </div>
          }
        />
        {blobId && (
          <>
            <div className="absolute top-2 left-2 z-30 hidden group-hover:flex flex-wrap gap-1 max-w-[60%]">
              <CellBtn onClick={() => openSidePanel({ kind: 'cover', which })} title="Edit"><Settings size={14} /> Edit</CellBtn>
              <CellBtn onClick={() => setCoverField(which === 'front' ? 'frontCrop' : 'backCrop', { ...crop, fit: 'cover', zoom: 1, panX: 0, panY: 0 })} title="Fill">Fill</CellBtn>
              <CellBtn onClick={() => setCoverField(which === 'front' ? 'frontCrop' : 'backCrop', { ...crop, fit: 'contain', zoom: 1, panX: 0, panY: 0 })} title="Fit">Fit</CellBtn>
              <CellBtn onClick={() => setCoverField(which === 'front' ? 'frontCrop' : 'backCrop', { ...crop, panX: 0, panY: 0 })} title="Center"><Crop size={12} /></CellBtn>
              <CellBtn onClick={() => setCoverField(which === 'front' ? 'frontRotation' : 'backRotation', ((rotation + 90) % 360) as any)} title="Rotate"><RotateCw size={12} /></CellBtn>
            </div>
            <div className="absolute top-2 right-2 z-30 hidden group-hover:flex">
              <CellBtn onClick={() => removeCoverPhoto(which)} danger title="Remove"><X size={14} /></CellBtn>
            </div>
          </>
        )}
      </div>

      {which === 'front' ? (
        <div className="relative z-10 mt-8 text-center w-4/5">
          <input
            type="text"
            value={d.frontTitle}
            onChange={(e) => setCoverField('frontTitle', e.target.value)}
            placeholder="Album Title"
            className="font-serif text-4xl font-bold text-chitra-700 bg-transparent border-none border-b-2 border-transparent focus:border-chitra-300 text-center w-full outline-none tracking-widest placeholder:text-chitra-400/40 transition-colors"
          />
          <input
            type="text"
            value={d.frontSubtitle}
            onChange={(e) => setCoverField('frontSubtitle', e.target.value)}
            placeholder="Subtitle or date"
            className="font-serif italic text-lg text-chitra-500 bg-transparent border-none border-b border-transparent focus:border-chitra-300 text-center w-full outline-none mt-2 tracking-wide placeholder:text-chitra-500/40 transition-colors"
          />
        </div>
      ) : (
        <div className="relative z-10 mt-6 text-center w-2/3">
          <textarea
            value={d.backCaption}
            onChange={(e) => setCoverField('backCaption', e.target.value)}
            placeholder="Back cover caption..."
            className="font-serif text-sm text-chitra-900 bg-transparent border-none border-b border-transparent focus:border-chitra-300 text-center w-full outline-none resize-none h-14 leading-relaxed placeholder:text-chitra-500/45"
          />
        </div>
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
