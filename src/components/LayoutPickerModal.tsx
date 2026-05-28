import { motion, AnimatePresence } from 'framer-motion';
import { X } from 'lucide-react';
import { useAlbumStore } from '@/state/albumStore';
import { useUIStore } from '@/state/uiStore';
import { LAYOUTS } from '@/lib/layouts';
import type { LayoutId } from '@/types/album';
import { toast } from 'sonner';

export function LayoutPickerModal() {
  const open = useUIStore(s => s.showLayoutPicker);
  const close = () => useUIStore.getState().setLayoutPicker(false);
  const album = useAlbumStore(s => s.album);
  const idx = useUIStore(s => s.currentPageIndex);
  const changeLayout = useAlbumStore(s => s.changeLayout);

  const pg = album?.pages[idx];
  if (!album || pg?.type !== 'content') return null;

  const onPick = (id: LayoutId) => {
    changeLayout(idx, id);
    toast.success(`Layout: ${LAYOUTS[id].name}`);
    close();
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm"
          onClick={close}
        >
          <motion.div
            initial={{ scale: 0.95, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.95, opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="card max-w-2xl w-full p-6"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-serif text-xl font-bold text-chitra-700">Choose Layout</h3>
              <button onClick={close} className="text-chitra-400 hover:text-chitra-700"><X size={20} /></button>
            </div>
            <div className="grid grid-cols-4 gap-3 max-h-[60vh] overflow-y-auto scrollbar-thin pr-2">
              {(Object.entries(LAYOUTS) as [LayoutId, typeof LAYOUTS[LayoutId]][]).map(([id, layout]) => (
                <button
                  key={id}
                  onClick={() => onPick(id)}
                  className={`group rounded-lg border-2 p-2 transition-all ${
                    pg.layout === id
                      ? 'border-chitra-500 bg-chitra-50'
                      : 'border-chitra-100 bg-white hover:border-chitra-300'
                  }`}
                  title={layout.name}
                >
                  <div
                    className="w-full aspect-[14/11] grid gap-0.5 rounded mb-1.5"
                    style={{ gridTemplate: layout.template }}
                  >
                    {Array.from({ length: layout.cells }, (_, i) => {
                      const isText = layout.textCells?.includes(i);
                      const placement = layout.placements?.[i];
                      const style: React.CSSProperties = isText
                        ? { background: '#e8dcc8', borderRadius: 2 }
                        : { background: 'rgba(123,79,162,0.4)', borderRadius: 2 };
                      if (placement?.gridRow) style.gridRow = placement.gridRow;
                      if (placement?.gridColumn) style.gridColumn = placement.gridColumn;
                      return <div key={i} style={style} />;
                    })}
                  </div>
                  <div className="text-[10px] text-chitra-600 font-medium text-center">{layout.name}</div>
                </button>
              ))}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
