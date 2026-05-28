# Chitra

A modern, beautiful photo album builder that runs entirely in your browser. Built with React, TypeScript, Tailwind CSS, and Vite.

> Chitra (चित्र) means "picture" or "painting" in Sanskrit. The app stays true to that name: a clean, polished tool to compose your visual stories.

## Features

- **Onboarding wizard** that asks for title, theme, style preference, and number of pages on first launch
- **8 themes** (Wedding, Travel, Family, Newborn, Graduation, Minimal, Vintage, Midnight) with matching color palettes and default photo filters
- **17 layout templates** for content pages, with drag-resize between cells
- **9 photo filters** (Black & White, Sepia, Vintage, Vivid, Cool, Warm, Fade, Noir, Cinematic) with intensity slider
- **Background blur effect** for iPhone-style depth
- **10 frame styles** (Polaroid, Watercolor, Vignette, etc.)
- **Direct-manipulation crop** with mouse drag and wheel zoom
- **Rotate / Flip** transforms
- **Alt text** input for accessibility on every photo
- **`.album.zip` save/load** via File System Access API with download fallback
- **Autosave to IndexedDB** every 1.5s with crash recovery prompt
- **PDF export** at 3 quality levels (Print 300 DPI / Web 180 DPI / Draft 120 DPI)
- **Undo/Redo** via `zundo` (50 step history)
- **Editable page jumper** at the bottom
- **Keyboard shortcuts**: `Cmd/Ctrl+S`, `Cmd/Ctrl+Z`, `Cmd/Ctrl+Shift+Z`, arrow keys for page nav
- **Image preprocessing** with EXIF auto-rotation, resize to 3600 px max, JPEG q=0.88
- **All processing local** — your photos never leave your computer

## Tech stack

- React 18 + TypeScript
- Vite for build tooling
- Tailwind CSS for styling
- Zustand + zundo for state and undo
- Framer Motion for transitions
- pdf-lib for vector PDF export
- fflate for ZIP packing
- idb-keyval for IndexedDB
- Lucide React for icons
- Sonner for notifications

## Getting started

```bash
cd chitra
npm install
npm run dev
```

Open `http://localhost:5173`.

## Build for production

```bash
npm run build
npm run preview
```

The `dist/` folder is fully static; deploy to GitHub Pages, Netlify, Cloudflare Pages, or any static host.

### Deploy to GitHub Pages

1. Set `base` in `vite.config.ts` to `/<your-repo-name>/`.
2. `npm run build`.
3. Push `dist/` to the `gh-pages` branch (or use a GitHub Action).

## Project structure

```
chitra/
├── index.html
├── package.json
├── vite.config.ts
├── tailwind.config.ts
├── tsconfig.json
├── src/
│   ├── main.tsx
│   ├── App.tsx
│   ├── index.css
│   ├── types/album.ts          # Schema types
│   ├── lib/
│   │   ├── crop.ts             # Crop math
│   │   ├── filters.ts          # Filter presets and intensity blending
│   │   ├── image.ts            # Image preprocessing pipeline
│   │   ├── layouts.ts          # Layout registry
│   │   ├── pdfExport.ts        # pdf-lib export pipeline
│   │   ├── projectIO.ts        # .album.zip save/load
│   │   ├── storage.ts          # IndexedDB blob storage and URL cache
│   │   ├── themes.ts           # Theme definitions
│   │   └── utils.ts            # uuid, cn helpers
│   ├── state/
│   │   ├── albumStore.ts       # Zustand store with zundo middleware
│   │   └── uiStore.ts          # UI state (current page, zoom, modals)
│   └── components/
│       ├── Onboarding.tsx      # 5-step wizard
│       ├── Toolbar.tsx
│       ├── PageNav.tsx
│       ├── Editor.tsx
│       ├── ContentPageView.tsx
│       ├── CoverPageView.tsx
│       ├── InsidePageView.tsx
│       ├── PhotoStage.tsx      # Crop drag, filter, blur backdrop
│       ├── SidePanel.tsx       # Filter, frame, blur, alt, crop controls
│       ├── LayoutPickerModal.tsx
│       └── ExportDialog.tsx
└── README.md
```

## Project file format (`.album.zip`)

```
my-album.album.zip
├── manifest.json   # Album state, page list, cell config
├── images/         # Full-resolution JPEGs keyed by ID
└── thumbs/         # 320 px thumbnails
```

The manifest is plain JSON, validated on load via Zod.

## License

MIT.
