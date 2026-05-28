import { create } from 'zustand';

interface UIState {
  currentPageIndex: number;
  zoom: number;
  sidePanelOpen: boolean;
  sidePanelTarget: { kind: 'cell'; pageIdx: number; cellIdx: number } | { kind: 'cover'; which: 'front' | 'back' } | null;
  showOnboarding: boolean;
  showLayoutPicker: boolean;
  showThemePicker: boolean;
  showExportDialog: boolean;
  gridEditMode: boolean;
  fileHandle: FileSystemFileHandle | null;
  setPage: (i: number) => void;
  nextPage: () => void;
  prevPage: () => void;
  jumpToPage: (n: number, total: number) => void;
  setZoom: (z: number) => void;
  zoomIn: () => void;
  zoomOut: () => void;
  fitZoom: () => void;
  openSidePanel: (target: UIState['sidePanelTarget']) => void;
  closeSidePanel: () => void;
  setOnboarding: (v: boolean) => void;
  setLayoutPicker: (v: boolean) => void;
  setThemePicker: (v: boolean) => void;
  setExportDialog: (v: boolean) => void;
  setGridEditMode: (v: boolean) => void;
  setFileHandle: (h: FileSystemFileHandle | null) => void;
}

export const useUIStore = create<UIState>((set, get) => ({
  currentPageIndex: 0,
  zoom: 1,
  sidePanelOpen: false,
  sidePanelTarget: null,
  showOnboarding: false,
  showLayoutPicker: false,
  showThemePicker: false,
  showExportDialog: false,
  gridEditMode: false,
  fileHandle: null,
  setPage: (i) => set({ currentPageIndex: i, gridEditMode: false }),
  nextPage: () => set({ currentPageIndex: get().currentPageIndex + 1, gridEditMode: false }),
  prevPage: () => set({ currentPageIndex: Math.max(0, get().currentPageIndex - 1), gridEditMode: false }),
  jumpToPage: (n, total) => set({ currentPageIndex: Math.max(0, Math.min(total - 1, n - 1)), gridEditMode: false }),
  setZoom: (z) => set({ zoom: z }),
  zoomIn: () => set({ zoom: Math.min(1.5, get().zoom + 0.05) }),
  zoomOut: () => set({ zoom: Math.max(0.15, get().zoom - 0.05) }),
  fitZoom: () => {
    const vh = window.innerHeight - 220;
    const vw = window.innerWidth - 100;
    const pageH = 11 * 96, pageW = 14 * 96;
    set({ zoom: Math.min(vh / pageH, vw / pageW, 1) });
  },
  openSidePanel: (target) => set({ sidePanelOpen: true, sidePanelTarget: target }),
  closeSidePanel: () => set({ sidePanelOpen: false }),
  setOnboarding: (v) => set({ showOnboarding: v }),
  setLayoutPicker: (v) => set({ showLayoutPicker: v }),
  setThemePicker: (v) => set({ showThemePicker: v }),
  setExportDialog: (v) => set({ showExportDialog: v }),
  setGridEditMode: (v) => set({ gridEditMode: v }),
  setFileHandle: (h) => set({ fileHandle: h }),
}));
