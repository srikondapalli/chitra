import { motion, AnimatePresence } from 'framer-motion';
import { X, FileText, Globe, Printer } from 'lucide-react';
import { toast } from 'sonner';
import { useAlbumStore } from '@/state/albumStore';
import { useUIStore } from '@/state/uiStore';
import { exportPDF, type PdfQuality } from '@/lib/pdfExport';
import { downloadBlob } from '@/lib/projectIO';

const QUALITIES: Array<{ id: PdfQuality; label: string; desc: string; icon: React.ComponentType<any>; accent: string }> = [
  { id: 'print', label: 'Print Quality', desc: 'Best for printing. 300 DPI. Larger file (~50-150 MB).', icon: Printer, accent: 'from-fuchsia-500 to-purple-600' },
  { id: 'web', label: 'Web Quality', desc: 'Good for sharing. 180 DPI. Medium file (~10-30 MB).', icon: Globe, accent: 'from-chitra-400 to-chitra-600' },
  { id: 'draft', label: 'Draft', desc: 'Fastest. 120 DPI. Small file (~3-8 MB).', icon: FileText, accent: 'from-chitra-200 to-chitra-400' },
];

export function ExportDialog() {
  const open = useUIStore(s => s.showExportDialog);
  const close = () => useUIStore.getState().setExportDialog(false);
  const album = useAlbumStore(s => s.album);

  if (!album) return null;

  const doExport = async (q: PdfQuality) => {
    close();
    const t = toast.loading(`Building ${q.toUpperCase()} PDF (page 0)...`);
    try {
      const blob = await exportPDF(album, q, (d, total) => {
        toast.loading(`Building ${q.toUpperCase()} PDF (page ${d}/${total})...`, { id: t });
      });
      const safe = (album.title || 'chitra-album').replace(/[^a-z0-9 _-]/gi, '_');
      await downloadBlob(blob, `${safe}.pdf`);
      toast.success('PDF exported', { id: t });
    } catch (e: any) {
      toast.error('PDF export failed: ' + (e?.message || 'unknown'), { id: t });
    }
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm"
          onClick={close}
        >
          <motion.div
            initial={{ scale: 0.95, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.95, opacity: 0 }}
            className="card max-w-md w-full p-6"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between mb-2">
              <h3 className="font-serif text-xl font-bold text-chitra-700">Export PDF</h3>
              <button onClick={close} className="text-chitra-400 hover:text-chitra-700"><X size={20} /></button>
            </div>
            <p className="text-sm text-chitra-500 mb-4">Choose a quality. Higher quality means larger file size.</p>
            <div className="space-y-2">
              {QUALITIES.map(q => {
                const Icon = q.icon;
                return (
                  <button
                    key={q.id}
                    onClick={() => doExport(q.id)}
                    className="w-full flex items-center gap-3 p-4 rounded-xl border-2 border-chitra-100 hover:border-chitra-400 hover:bg-chitra-50 text-left transition-all"
                  >
                    <div className={`w-12 h-12 rounded-lg bg-gradient-to-br ${q.accent} flex items-center justify-center text-white shadow-md`}>
                      <Icon size={22} />
                    </div>
                    <div className="flex-1">
                      <div className="font-semibold text-chitra-700">{q.label}</div>
                      <div className="text-xs text-chitra-500">{q.desc}</div>
                    </div>
                  </button>
                );
              })}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
