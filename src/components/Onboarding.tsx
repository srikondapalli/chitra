import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import type { LucideIcon } from 'lucide-react';
import { ChevronRight, ChevronLeft, Sparkles, Image as ImageIcon, FileText, Layers, Heart, Plane, Users, Baby, GraduationCap, Square, Camera, Moon } from 'lucide-react';
import { THEMES } from '@/lib/themes';
import { newAlbum } from '@/state/albumStore';
import { useAlbumStore } from '@/state/albumStore';
import { useUIStore } from '@/state/uiStore';
import type { ThemeId, Album } from '@/types/album';
import { cn } from '@/lib/utils';

const THEME_ICONS: Record<ThemeId, LucideIcon> = {
  wedding: Heart,
  travel: Plane,
  family: Users,
  newborn: Baby,
  graduation: GraduationCap,
  minimal: Square,
  vintage: Camera,
  midnight: Moon,
};

export function Onboarding() {
  const [step, setStep] = useState(0);
  const [title, setTitle] = useState('My Photo Album');
  const [theme, setTheme] = useState<ThemeId>('wedding');
  const [preference, setPreference] = useState<Album['preference']>('balanced');
  const [pageCount, setPageCount] = useState(20);
  const setAlbum = useAlbumStore(s => s.setAlbum);
  const setOnboarding = useUIStore(s => s.setOnboarding);
  const fitZoom = useUIStore(s => s.fitZoom);

  const STEPS = ['Welcome', 'Title', 'Theme', 'Style', 'Pages'];

  const finish = () => {
    const a = newAlbum({ title, theme, preference, pageCount });
    setAlbum(a);
    setOnboarding(false);
    setTimeout(fitZoom, 100);
  };

  const next = () => {
    if (step === STEPS.length - 1) finish();
    else setStep(step + 1);
  };
  const prev = () => setStep(Math.max(0, step - 1));

  const themeObj = THEMES.find(t => t.id === theme)!;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4" style={{ background: 'rgba(15, 9, 35, 0.85)', backdropFilter: 'blur(8px)' }}>
      <motion.div
        initial={{ opacity: 0, y: 24, scale: 0.96 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
        className="card w-full max-w-2xl overflow-hidden"
      >
        {/* Header */}
        <div className="px-8 pt-8 pb-4">
          <div className="flex items-center gap-2 mb-2">
            <Sparkles className="text-chitra-500" size={24} />
            <h1 className="font-serif text-3xl font-bold text-chitra-700">Chitra</h1>
          </div>
          <p className="text-sm text-chitra-500">Create a beautiful photo album in minutes</p>
        </div>

        {/* Progress */}
        <div className="px-8 pb-2 flex gap-1.5">
          {STEPS.map((_, i) => (
            <div
              key={i}
              className={cn(
                'h-1 flex-1 rounded-full transition-colors',
                i <= step ? 'bg-chitra-500' : 'bg-chitra-100'
              )}
            />
          ))}
        </div>

        {/* Content */}
        <div className="px-8 py-6 min-h-[320px]">
          <AnimatePresence mode="wait">
            <motion.div
              key={step}
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              transition={{ duration: 0.25 }}
            >
              {step === 0 && (
                <div className="text-center py-8">
                  <div className="mx-auto w-20 h-20 rounded-full bg-gradient-to-br from-chitra-300 to-chitra-600 flex items-center justify-center mb-4">
                    <Sparkles className="text-white" size={36} />
                  </div>
                  <h2 className="font-serif text-2xl font-bold text-chitra-700 mb-2">Welcome to Chitra</h2>
                  <p className="text-chitra-500 max-w-md mx-auto leading-relaxed">
                    A beautiful album builder that runs entirely in your browser. Your photos never leave your computer. Let us set up your album in 4 quick steps.
                  </p>
                </div>
              )}

              {step === 1 && (
                <div>
                  <h2 className="font-serif text-xl font-bold text-chitra-700 mb-2">Name your album</h2>
                  <p className="text-sm text-chitra-500 mb-4">This shows on the front cover. You can change it later.</p>
                  <input
                    autoFocus
                    type="text"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && next()}
                    className="input text-lg font-serif"
                    placeholder="e.g. Our Wedding Day"
                  />
                  <p className="text-xs text-chitra-400 mt-2">Tip: keep it short for the cover layout. You can add a subtitle later.</p>
                </div>
              )}

              {step === 2 && (
                <div>
                  <h2 className="font-serif text-xl font-bold text-chitra-700 mb-2">Pick a theme</h2>
                  <p className="text-sm text-chitra-500 mb-4">Sets the colour palette and default photo filter. Switch any time.</p>
                  <div className="grid grid-cols-4 gap-3">
                    {THEMES.map(t => {
                      const Icon = THEME_ICONS[t.id];
                      const selected = theme === t.id;
                      return (
                        <button
                          key={t.id}
                          onClick={() => setTheme(t.id)}
                          className={cn(
                            'relative flex flex-col items-center gap-2 p-3 rounded-xl border-2 transition-all',
                            selected ? 'border-chitra-500 bg-chitra-50 shadow-md' : 'border-chitra-100 bg-white hover:border-chitra-300'
                          )}
                          style={selected ? { borderColor: t.primary } : undefined}
                        >
                          <div
                            className="w-10 h-10 rounded-lg flex items-center justify-center"
                            style={{ background: t.background, color: t.primary }}
                          >
                            <Icon size={22} />
                          </div>
                          <span className="text-xs font-semibold text-chitra-700">{t.name}</span>
                        </button>
                      );
                    })}
                  </div>
                  <p className="text-xs text-chitra-500 mt-3 italic">{themeObj.description}</p>
                </div>
              )}

              {step === 3 && (
                <div>
                  <h2 className="font-serif text-xl font-bold text-chitra-700 mb-2">What suits your story?</h2>
                  <p className="text-sm text-chitra-500 mb-4">Sets the default page layout. Every page can be changed individually.</p>
                  <div className="space-y-2">
                    {([
                      { id: 'photo-heavy', label: 'Photo-heavy', desc: '4-grid pages, lots of pictures', icon: ImageIcon },
                      { id: 'balanced', label: 'Balanced', desc: 'Mix of feature photos and supporting shots', icon: Layers },
                      { id: 'text-heavy', label: 'Text-heavy', desc: 'Each page has a story alongside the photos', icon: FileText },
                    ] as const).map(opt => {
                      const Icon = opt.icon;
                      const selected = preference === opt.id;
                      return (
                        <button
                          key={opt.id}
                          onClick={() => setPreference(opt.id)}
                          className={cn(
                            'w-full flex items-center gap-4 p-4 rounded-xl border-2 transition-all text-left',
                            selected ? 'border-chitra-500 bg-chitra-50' : 'border-chitra-100 bg-white hover:border-chitra-300'
                          )}
                        >
                          <div className={cn('w-11 h-11 rounded-lg flex items-center justify-center', selected ? 'bg-chitra-500 text-white' : 'bg-chitra-100 text-chitra-600')}>
                            <Icon size={22} />
                          </div>
                          <div className="flex-1">
                            <div className="font-semibold text-chitra-700">{opt.label}</div>
                            <div className="text-xs text-chitra-500">{opt.desc}</div>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {step === 4 && (
                <div>
                  <h2 className="font-serif text-xl font-bold text-chitra-700 mb-2">How many pages?</h2>
                  <p className="text-sm text-chitra-500 mb-4">Add or remove pages later. Cover and inside pages are added automatically.</p>
                  <div className="flex items-center justify-center gap-6 py-4">
                    <button
                      onClick={() => setPageCount(Math.max(1, pageCount - 5))}
                      className="w-12 h-12 rounded-full bg-chitra-100 text-chitra-700 hover:bg-chitra-200 text-2xl font-bold transition-colors"
                    >−</button>
                    <div className="text-center">
                      <div className="font-serif text-6xl font-bold text-chitra-700">{pageCount}</div>
                      <div className="text-sm text-chitra-500 mt-1">content pages</div>
                    </div>
                    <button
                      onClick={() => setPageCount(Math.min(100, pageCount + 5))}
                      className="w-12 h-12 rounded-full bg-chitra-100 text-chitra-700 hover:bg-chitra-200 text-2xl font-bold transition-colors"
                    >+</button>
                  </div>
                  <input
                    type="range"
                    min={1}
                    max={60}
                    value={pageCount}
                    onChange={(e) => setPageCount(parseInt(e.target.value))}
                    className="w-full accent-chitra-500"
                  />
                  <div className="flex justify-between text-xs text-chitra-400 mt-1">
                    <span>1</span>
                    <span>30</span>
                    <span>60</span>
                  </div>
                  <div className="mt-6 p-4 bg-chitra-50 rounded-xl">
                    <div className="text-xs font-semibold text-chitra-700 uppercase tracking-wide mb-1">Album Summary</div>
                    <div className="text-sm text-chitra-600 space-y-0.5">
                      <div><span className="font-semibold">Title:</span> {title}</div>
                      <div><span className="font-semibold">Theme:</span> {themeObj.name}</div>
                      <div><span className="font-semibold">Style:</span> {preference}</div>
                      <div><span className="font-semibold">Total pages:</span> {pageCount + 4} (cover + inside front + {pageCount} content + inside back + back)</div>
                    </div>
                  </div>
                </div>
              )}
            </motion.div>
          </AnimatePresence>
        </div>

        {/* Footer */}
        <div className="px-8 py-4 border-t border-chitra-100 flex justify-between items-center bg-beige-50/40">
          <button
            onClick={prev}
            disabled={step === 0}
            className="btn-secondary disabled:opacity-30"
          >
            <ChevronLeft size={16} /> Back
          </button>
          <span className="text-xs text-chitra-500">{step + 1} of {STEPS.length}</span>
          <button onClick={next} className="btn-primary">
            {step === STEPS.length - 1 ? 'Create album' : 'Continue'} <ChevronRight size={16} />
          </button>
        </div>
      </motion.div>
    </div>
  );
}
