import { motion, AnimatePresence } from 'framer-motion';
import { X, FlipHorizontal, FlipVertical, RotateCcw, RotateCw } from 'lucide-react';
import { useAlbumStore } from '@/state/albumStore';
import { useUIStore } from '@/state/uiStore';
import { FILTER_PRESETS } from '@/lib/filters';
import { FRAMES } from '@/lib/layouts';
import { defaultCrop } from '@/lib/crop';
import type { Cell, Crop, Filter, FilterPresetId, FrameId } from '@/types/album';

export function SidePanel() {
  const open = useUIStore(s => s.sidePanelOpen);
  const target = useUIStore(s => s.sidePanelTarget);
  const close = useUIStore(s => s.closeSidePanel);
  const album = useAlbumStore(s => s.album);
  const setCellField = useAlbumStore(s => s.setCellField);
  const setCoverField = useAlbumStore(s => s.setCoverField);

  if (!album || !target) {
    return (
      <AnimatePresence>
        {open && (
          <motion.aside
            initial={{ x: 360 }}
            animate={{ x: 0 }}
            exit={{ x: 360 }}
            className="fixed top-16 right-0 bottom-24 w-[360px] bg-white shadow-2xl z-30 overflow-y-auto scrollbar-thin no-print rounded-l-2xl"
          >
            <Header onClose={close} title="Edit" />
            <div className="p-6 text-sm text-chitra-500">Select a photo to edit.</div>
          </motion.aside>
        )}
      </AnimatePresence>
    );
  }

  let title = 'Edit';
  let crop: Crop, filter: Filter, blurBg: number, frame: FrameId, rotation: number, flipH: boolean, flipV: boolean, alt: string, blobId: string | null;
  let updateCrop: (c: Crop) => void;
  let updateFilter: (f: Filter) => void;
  let updateBlur: (n: number) => void;
  let updateFrame: (f: FrameId) => void;
  let updateRotation: (r: number) => void;
  let updateFlipH: (b: boolean) => void;
  let updateFlipV: (b: boolean) => void;
  let updateAlt: (s: string) => void;

  if (target.kind === 'cell') {
    const pg = album.pages[target.pageIdx];
    if (pg.type !== 'content') return null;
    const cell: Cell = pg.cells[target.cellIdx];
    title = `Edit Cell ${target.cellIdx + 1}`;
    blobId = cell.blobId;
    crop = cell.crop;
    filter = cell.filter;
    blurBg = cell.blurBg;
    frame = cell.frame;
    rotation = cell.rotation;
    flipH = cell.flipH; flipV = cell.flipV;
    alt = cell.alt;
    const setField = (patch: Partial<Cell>) => setCellField(target.pageIdx, target.cellIdx, patch);
    updateCrop = (c) => setField({ crop: c });
    updateFilter = (f) => setField({ filter: f });
    updateBlur = (n) => setField({ blurBg: n });
    updateFrame = (f) => setField({ frame: f });
    updateRotation = (r) => setField({ rotation: r as any });
    updateFlipH = (b) => setField({ flipH: b });
    updateFlipV = (b) => setField({ flipV: b });
    updateAlt = (s) => setField({ alt: s });
  } else {
    const which = target.which;
    title = `Edit ${which === 'front' ? 'Front' : 'Back'} Cover`;
    const cd = album.coverData;
    blobId = which === 'front' ? cd.frontImage : cd.backImage;
    crop = which === 'front' ? cd.frontCrop : cd.backCrop;
    filter = which === 'front' ? cd.frontFilter : cd.backFilter;
    blurBg = which === 'front' ? cd.frontBlurBg : cd.backBlurBg;
    frame = which === 'front' ? cd.frontFrame : cd.backFrame;
    rotation = which === 'front' ? cd.frontRotation : cd.backRotation;
    flipH = which === 'front' ? cd.frontFlipH : cd.backFlipH;
    flipV = which === 'front' ? cd.frontFlipV : cd.backFlipV;
    alt = '';
    const k = (front: keyof typeof cd, back: keyof typeof cd) => (which === 'front' ? front : back);
    updateCrop = (c) => setCoverField(k('frontCrop', 'backCrop'), c);
    updateFilter = (f) => setCoverField(k('frontFilter', 'backFilter'), f);
    updateBlur = (n) => setCoverField(k('frontBlurBg', 'backBlurBg'), n);
    updateFrame = (f) => setCoverField(k('frontFrame', 'backFrame'), f);
    updateRotation = (r) => setCoverField(k('frontRotation', 'backRotation'), r as any);
    updateFlipH = (b) => setCoverField(k('frontFlipH', 'backFlipH'), b);
    updateFlipV = (b) => setCoverField(k('frontFlipV', 'backFlipV'), b);
    updateAlt = () => {};
  }

  if (!blobId) {
    return (
      <AnimatePresence>
        {open && (
          <motion.aside
            initial={{ x: 360 }}
            animate={{ x: 0 }}
            exit={{ x: 360 }}
            className="fixed top-16 right-0 bottom-24 w-[360px] bg-white shadow-2xl z-30 rounded-l-2xl no-print"
          >
            <Header onClose={close} title={title} />
            <div className="p-6 text-sm text-chitra-500">Add a photo first.</div>
          </motion.aside>
        )}
      </AnimatePresence>
    );
  }

  return (
    <AnimatePresence>
      {open && (
        <motion.aside
          initial={{ x: 360 }}
          animate={{ x: 0 }}
          exit={{ x: 360 }}
          transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
          className="fixed top-16 right-0 bottom-24 w-[360px] bg-white shadow-2xl z-30 overflow-y-auto scrollbar-thin no-print rounded-l-2xl"
        >
          <Header onClose={close} title={title} />
          <div className="p-5 space-y-5">
            {/* Filter */}
            <Section title="Filter Preset">
              <div className="grid grid-cols-3 gap-2">
                {(Object.entries(FILTER_PRESETS) as [FilterPresetId, typeof FILTER_PRESETS[FilterPresetId]][]).map(([id, p]) => (
                  <button
                    key={id}
                    onClick={() => updateFilter({ ...filter, preset: id })}
                    className={`p-2 rounded-lg border-2 text-xs transition-all ${
                      filter.preset === id
                        ? 'border-chitra-500 bg-chitra-50 text-chitra-700 font-semibold'
                        : 'border-chitra-100 bg-white text-chitra-600 hover:border-chitra-300'
                    }`}
                  >
                    {p.name}
                  </button>
                ))}
              </div>
              <Slider
                label="Intensity"
                value={filter.intensity}
                min={0} max={100}
                onChange={(v) => updateFilter({ ...filter, intensity: v })}
                suffix="%"
              />
            </Section>

            {/* Background blur */}
            <Section title="Background Blur">
              <Slider
                label="Backdrop blur"
                value={blurBg}
                min={0} max={80}
                onChange={updateBlur}
                suffix="px"
              />
              <p className="text-xs text-chitra-400 italic">Adds an enlarged blurred copy behind the sharp image (iPhone style)</p>
            </Section>

            {/* Frame */}
            <Section title="Frame">
              <div className="grid grid-cols-2 gap-2">
                {FRAMES.map(f => (
                  <button
                    key={f.id}
                    onClick={() => updateFrame(f.id)}
                    className={`px-2 py-1.5 text-xs rounded-md border transition-all ${
                      frame === f.id
                        ? 'border-chitra-500 bg-chitra-500 text-white'
                        : 'border-chitra-200 text-chitra-600 hover:border-chitra-400'
                    }`}
                  >
                    {f.name}
                  </button>
                ))}
              </div>
            </Section>

            {/* Transform */}
            <Section title="Transform">
              <div className="grid grid-cols-2 gap-2">
                <SmallBtn onClick={() => updateFlipH(!flipH)} active={flipH}><FlipHorizontal size={14} /> Flip H</SmallBtn>
                <SmallBtn onClick={() => updateFlipV(!flipV)} active={flipV}><FlipVertical size={14} /> Flip V</SmallBtn>
                <SmallBtn onClick={() => updateRotation(((rotation - 90 + 360) % 360))}><RotateCcw size={14} /> Rotate</SmallBtn>
                <SmallBtn onClick={() => updateRotation(((rotation + 90) % 360))}><RotateCw size={14} /> Rotate</SmallBtn>
              </div>
            </Section>

            {/* Alt */}
            {target.kind === 'cell' && (
              <Section title="Alt Text (Accessibility)">
                <input
                  type="text"
                  value={alt}
                  onChange={(e) => updateAlt(e.target.value)}
                  placeholder="Describe this photo for screen readers"
                  maxLength={200}
                  className="input"
                />
              </Section>
            )}

            {/* Crop */}
            <Section title="Crop & Position">
              <div className="grid grid-cols-2 gap-2">
                <SmallBtn onClick={() => updateCrop({ ...defaultCrop(), fit: 'cover' })}>Fill</SmallBtn>
                <SmallBtn onClick={() => updateCrop({ ...defaultCrop(), fit: 'contain' })}>Contain</SmallBtn>
                <SmallBtn onClick={() => updateCrop({ ...crop, panX: 0, panY: 0 })}>Center</SmallBtn>
                <SmallBtn onClick={() => updateCrop(defaultCrop())}>Reset</SmallBtn>
              </div>
              <Slider
                label="Zoom"
                value={Math.round(crop.zoom * 100)}
                min={50} max={300}
                onChange={(v) => updateCrop({ ...crop, zoom: v / 100 })}
                suffix="%"
              />
              <p className="text-xs text-chitra-400 italic">Drag the image directly to pan. Mouse wheel to zoom.</p>
            </Section>
          </div>
        </motion.aside>
      )}
    </AnimatePresence>
  );
}

function Header({ onClose, title }: { onClose: () => void; title: string }) {
  return (
    <div className="sticky top-0 z-10 bg-chitra-700 text-white px-5 py-3 flex items-center justify-between rounded-tl-2xl">
      <h3 className="font-semibold text-sm tracking-wide uppercase">{title}</h3>
      <button onClick={onClose} className="text-white/80 hover:text-white" aria-label="Close panel">
        <X size={18} />
      </button>
    </div>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div>
      <h4 className="label">{title}</h4>
      <div className="space-y-2.5">{children}</div>
    </div>
  );
}

function Slider({ label, value, min, max, onChange, suffix = '' }: {
  label: string; value: number; min: number; max: number; onChange: (v: number) => void; suffix?: string;
}) {
  return (
    <div>
      <div className="flex justify-between items-center text-xs text-chitra-700 mb-1">
        <span>{label}</span>
        <span className="font-bold text-chitra-500">{value}{suffix}</span>
      </div>
      <input
        type="range"
        min={min}
        max={max}
        value={value}
        onChange={(e) => onChange(parseInt(e.target.value))}
        className="w-full accent-chitra-500"
      />
    </div>
  );
}

function SmallBtn({ children, onClick, active }: { children: React.ReactNode; onClick: () => void; active?: boolean }) {
  return (
    <button
      onClick={onClick}
      className={`inline-flex items-center justify-center gap-1 px-3 py-1.5 rounded-md text-xs font-medium border transition-all ${
        active ? 'border-chitra-500 bg-chitra-500 text-white' : 'border-chitra-200 bg-white text-chitra-700 hover:border-chitra-400'
      }`}
    >
      {children}
    </button>
  );
}
