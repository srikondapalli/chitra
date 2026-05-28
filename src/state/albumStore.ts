import { create } from 'zustand';
import { temporal } from 'zundo';
import type { Album, Cell, ContentPage, Page, ThemeId, FrameId, FilterPresetId, LayoutId } from '@/types/album';
import { SCHEMA_VERSION, APP_VERSION } from '@/types/album';
import { LAYOUTS } from '@/lib/layouts';
import { uuid } from '@/lib/utils';
import { defaultCrop } from '@/lib/crop';
import { delBlob, revokeBlobUrl, putMeta, getMeta } from '@/lib/storage';
import { getTheme } from '@/lib/themes';

interface AlbumState {
  album: Album | null;
  setAlbum: (a: Album) => void;
  reset: () => void;

  setCoverField: <K extends keyof Album['coverData']>(k: K, v: Album['coverData'][K]) => void;
  setCellField: (pageIdx: number, cellIdx: number, patch: Partial<Cell>) => void;
  setPageField: (pageIdx: number, patch: Partial<ContentPage>) => void;

  addContentPageBefore: (pageIdx: number) => void;
  addContentPageAfter: (pageIdx: number) => void;
  removeContentPage: (pageIdx: number) => Promise<void>;
  movePageTo: (fromIdx: number, toIdx: number) => void;

  changeLayout: (pageIdx: number, layoutId: LayoutId) => void;
  setCustomGrid: (pageIdx: number, grid: ContentPage['customGrid']) => void;

  setCellPhoto: (pageIdx: number, cellIdx: number, blobId: string, dominantColor: string | null) => Promise<void>;
  removeCellPhoto: (pageIdx: number, cellIdx: number) => Promise<void>;

  setCoverPhoto: (which: 'front' | 'back', blobId: string) => Promise<void>;
  removeCoverPhoto: (which: 'front' | 'back') => Promise<void>;

  setTitle: (t: string) => void;
}

export const useAlbumStore = create<AlbumState>()(
  temporal(
    (set, get) => ({
      album: null,

      setAlbum: (a) => set({ album: a }),
      reset: () => set({ album: null }),

      setCoverField: (k, v) => {
        const a = get().album; if (!a) return;
        set({ album: { ...a, coverData: { ...a.coverData, [k]: v } } });
      },

      setCellField: (pageIdx, cellIdx, patch) => {
        const a = get().album; if (!a) return;
        const pages = a.pages.slice();
        const pg = pages[pageIdx];
        if (!pg || pg.type !== 'content') return;
        const cells = pg.cells.slice();
        cells[cellIdx] = { ...cells[cellIdx], ...patch };
        pages[pageIdx] = { ...pg, cells };
        set({ album: { ...a, pages } });
      },

      setPageField: (pageIdx, patch) => {
        const a = get().album; if (!a) return;
        const pages = a.pages.slice();
        const pg = pages[pageIdx];
        if (!pg || pg.type !== 'content') return;
        pages[pageIdx] = { ...pg, ...patch };
        set({ album: { ...a, pages } });
      },

      addContentPageBefore: (pageIdx) => {
        const a = get().album; if (!a) return;
        const pages = a.pages.slice();
        pages.splice(pageIdx, 0, createContentPage('4-grid'));
        set({ album: { ...a, pages } });
      },
      addContentPageAfter: (pageIdx) => {
        const a = get().album; if (!a) return;
        const pages = a.pages.slice();
        pages.splice(pageIdx + 1, 0, createContentPage('4-grid'));
        set({ album: { ...a, pages } });
      },
      removeContentPage: async (pageIdx) => {
        const a = get().album; if (!a) return;
        const pg = a.pages[pageIdx];
        if (!pg || pg.type !== 'content') return;
        // Cleanup blobs
        for (const c of pg.cells) {
          if (c.blobId) { revokeBlobUrl(c.blobId); await delBlob(c.blobId); }
        }
        const pages = a.pages.filter((_, i) => i !== pageIdx);
        set({ album: { ...a, pages } });
      },
      movePageTo: (fromIdx, toIdx) => {
        const a = get().album; if (!a) return;
        const pages = a.pages.slice();
        const [moved] = pages.splice(fromIdx, 1);
        pages.splice(toIdx, 0, moved);
        set({ album: { ...a, pages } });
      },

      changeLayout: (pageIdx, layoutId) => {
        const a = get().album; if (!a) return;
        const pages = a.pages.slice();
        const pg = pages[pageIdx];
        if (!pg || pg.type !== 'content') return;
        const layout = LAYOUTS[layoutId];
        const oldCells = pg.cells;
        const newCells: Cell[] = [];
        for (let i = 0; i < layout.cells; i++) {
          const isText = layout.textCells?.includes(i);
          if (i < oldCells.length) {
            const old = oldCells[i];
            newCells.push({ ...old, type: isText ? 'text' : (old.type === 'text' ? 'photo' : old.type) });
          } else {
            newCells.push(makeCell(!!isText));
          }
        }
        pages[pageIdx] = { ...pg, layout: layoutId, cells: newCells, customGrid: null };
        set({ album: { ...a, pages } });
      },

      setCustomGrid: (pageIdx, grid) => {
        const a = get().album; if (!a) return;
        const pages = a.pages.slice();
        const pg = pages[pageIdx];
        if (!pg || pg.type !== 'content') return;
        pages[pageIdx] = { ...pg, customGrid: grid };
        set({ album: { ...a, pages } });
      },

      setCellPhoto: async (pageIdx, cellIdx, blobId, dominantColor) => {
        const a = get().album; if (!a) return;
        const pages = a.pages.slice();
        const pg = pages[pageIdx];
        if (!pg || pg.type !== 'content') return;
        const cells = pg.cells.slice();
        const oldId = cells[cellIdx]?.blobId;
        if (oldId && oldId !== blobId) { revokeBlobUrl(oldId); await delBlob(oldId); }
        cells[cellIdx] = {
          ...cells[cellIdx],
          blobId,
          dominantColor,
          crop: defaultCrop(),
        };
        pages[pageIdx] = { ...pg, cells };
        set({ album: { ...a, pages } });
      },
      removeCellPhoto: async (pageIdx, cellIdx) => {
        const a = get().album; if (!a) return;
        const pages = a.pages.slice();
        const pg = pages[pageIdx];
        if (!pg || pg.type !== 'content') return;
        const cells = pg.cells.slice();
        const oldId = cells[cellIdx]?.blobId;
        if (oldId) { revokeBlobUrl(oldId); await delBlob(oldId); }
        cells[cellIdx] = { ...cells[cellIdx], blobId: null, dominantColor: null, crop: defaultCrop() };
        pages[pageIdx] = { ...pg, cells };
        set({ album: { ...a, pages } });
      },

      setCoverPhoto: async (which, blobId) => {
        const a = get().album; if (!a) return;
        const oldId = which === 'front' ? a.coverData.frontImage : a.coverData.backImage;
        if (oldId && oldId !== blobId) { revokeBlobUrl(oldId); await delBlob(oldId); }
        const initialCrop = { fit: 'contain' as const, zoom: 1, panX: 0, panY: 0 };
        const cover = { ...a.coverData };
        if (which === 'front') { cover.frontImage = blobId; cover.frontCrop = initialCrop; }
        else { cover.backImage = blobId; cover.backCrop = initialCrop; }
        set({ album: { ...a, coverData: cover } });
      },
      removeCoverPhoto: async (which) => {
        const a = get().album; if (!a) return;
        const oldId = which === 'front' ? a.coverData.frontImage : a.coverData.backImage;
        if (oldId) { revokeBlobUrl(oldId); await delBlob(oldId); }
        const cover = { ...a.coverData };
        if (which === 'front') cover.frontImage = null;
        else cover.backImage = null;
        set({ album: { ...a, coverData: cover } });
      },

      setTitle: (t) => {
        const a = get().album; if (!a) return;
        set({
          album: {
            ...a,
            title: t,
            coverData: { ...a.coverData, frontTitle: t },
          },
        });
      },
    }),
    { limit: 50 }
  )
);

export function makeCell(isText: boolean): Cell {
  return {
    id: uuid(),
    type: isText ? 'text' : 'photo',
    blobId: null,
    text: '',
    alt: '',
    frame: 'none',
    crop: defaultCrop(),
    filter: { preset: 'none', intensity: 100 },
    blurBg: 0,
    rotation: 0,
    flipH: false,
    flipV: false,
    dominantColor: null,
  };
}

export function createContentPage(layoutId: LayoutId): ContentPage {
  const layout = LAYOUTS[layoutId];
  const cells: Cell[] = [];
  for (let i = 0; i < layout.cells; i++) {
    cells.push(makeCell(!!layout.textCells?.includes(i)));
  }
  return { id: uuid(), type: 'content', layout: layoutId, cells, background: null, customGrid: null };
}

export function newAlbum(opts: {
  title: string;
  theme: ThemeId;
  preference: Album['preference'];
  pageCount: number;
}): Album {
  const theme = getTheme(opts.theme);
  const defaultLayout: LayoutId = opts.preference === 'photo-heavy' ? '4-grid'
    : opts.preference === 'text-heavy' ? '2-text-right'
    : '3-left';

  const pages: Page[] = [
    { id: uuid(), type: 'front-cover' },
    { id: uuid(), type: 'inside-front' },
  ];
  for (let i = 0; i < opts.pageCount; i++) {
    pages.push(createContentPage(defaultLayout));
  }
  pages.push({ id: uuid(), type: 'inside-back' });
  pages.push({ id: uuid(), type: 'back-cover' });

  return {
    schemaVersion: SCHEMA_VERSION,
    appVersion: APP_VERSION,
    created: new Date().toISOString(),
    title: opts.title,
    theme: opts.theme,
    preference: opts.preference,
    coverData: {
      frontTitle: opts.title,
      frontSubtitle: '',
      frontImage: null,
      frontCrop: defaultCrop(),
      frontFilter: { preset: theme.defaultFilter, intensity: 100 },
      frontBlurBg: 0,
      frontFrame: 'none',
      frontRotation: 0, frontFlipH: false, frontFlipV: false,
      insideFrontText: '',
      insideBackText: '',
      backImage: null,
      backCrop: defaultCrop(),
      backFilter: { preset: theme.defaultFilter, intensity: 100 },
      backBlurBg: 0,
      backFrame: 'none',
      backRotation: 0, backFlipH: false, backFlipV: false,
      backCaption: '',
    },
    pages,
  };
}

// Persistence helpers
const AUTOSAVE_KEY = 'autosave';
let autosaveTimer: number | null = null;
export function scheduleAutosave() {
  if (autosaveTimer) clearTimeout(autosaveTimer);
  autosaveTimer = window.setTimeout(async () => {
    const a = useAlbumStore.getState().album;
    if (a) await putMeta(AUTOSAVE_KEY, { album: a, savedAt: Date.now() });
  }, 1500);
}
export async function loadAutosave(): Promise<{ album: Album; savedAt: number } | null> {
  const snap = await getMeta<{ album: Album; savedAt: number }>(AUTOSAVE_KEY);
  if (snap?.album?.pages?.length) return snap;
  return null;
}

useAlbumStore.subscribe((state, prev) => {
  if (state.album && state.album !== prev.album) scheduleAutosave();
});
