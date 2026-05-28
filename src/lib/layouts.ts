// Layouts and frames registries
import type { LayoutId, FrameId } from '@/types/album';

export interface LayoutDef {
  name: string;
  cells: number;
  textCells?: number[];
  // CSS grid template (rows / cols), used for both rendering and PDF rect calc
  template: string;
  // Optional placement overrides for special spans (per-cell index)
  placements?: Record<number, { gridRow?: string; gridColumn?: string }>;
}

export const LAYOUTS: Record<LayoutId, LayoutDef> = {
  '1-full':       { name: 'Full Page',      cells: 1, template: '1fr / 1fr' },
  '2-vert':       { name: '2 Stacked',      cells: 2, template: '1fr 1fr / 1fr' },
  '2-horiz':      { name: '2 Side',         cells: 2, template: '1fr / 1fr 1fr' },
  '3-left':       { name: 'Feature Left',   cells: 3, template: '1fr 1fr / 2fr 1fr', placements: { 0: { gridRow: '1 / 3' } } },
  '3-right':      { name: 'Feature Right',  cells: 3, template: '1fr 1fr / 1fr 2fr', placements: { 2: { gridRow: '1 / 3' } } },
  '3-top':        { name: 'Feature Top',    cells: 3, template: '2fr 1fr / 1fr 1fr', placements: { 0: { gridColumn: '1 / 3' } } },
  '4-grid':       { name: '4 Grid',         cells: 4, template: '1fr 1fr / 1fr 1fr' },
  '5-mosaic':     { name: '5 Mosaic',       cells: 5, template: '2fr 1fr / 1fr 1fr 1fr', placements: { 0: { gridColumn: '1 / 3' } } },
  '6-grid':       { name: '6 Grid',         cells: 6, template: '1fr 1fr / 1fr 1fr 1fr' },
  '8-grid':       { name: '8 Grid',         cells: 8, template: '1fr 1fr / 1fr 1fr 1fr 1fr' },
  '2-text-left':  { name: 'Text Left',      cells: 2, template: '1fr / 1fr 2fr', textCells: [0] },
  '2-text-right': { name: 'Text Right',     cells: 2, template: '1fr / 2fr 1fr', textCells: [1] },
  '3-text-top':   { name: 'Text Top',       cells: 3, template: '1fr 2fr / 1fr 1fr', textCells: [0], placements: { 0: { gridColumn: '1 / 3' } } },
  'hero-text':    { name: 'Hero + Text',    cells: 2, template: '3fr 1fr / 1fr', textCells: [1] },
  'text-hero':    { name: 'Text + Hero',    cells: 2, template: '1fr 3fr / 1fr', textCells: [0] },
  'magazine-1':   { name: 'Magazine A',     cells: 4, template: '1fr 1fr 1fr / 1fr 1fr', textCells: [3], placements: { 0: { gridRow: '1 / 3' } } },
  'magazine-2':   { name: 'Magazine B',     cells: 5, template: '2fr 1fr / 1fr 1fr 1fr', textCells: [4], placements: { 0: { gridColumn: '1 / 2', gridRow: '1 / 3' } } },
};

export const FRAMES: Array<{ id: FrameId; name: string }> = [
  { id: 'none',       name: 'None' },
  { id: 'thin',       name: 'Thin' },
  { id: 'thick',      name: 'Thick' },
  { id: 'double',     name: 'Double' },
  { id: 'shadow',     name: 'Shadow' },
  { id: 'vignette',   name: 'Vignette' },
  { id: 'watercolor', name: 'Watercolor' },
  { id: 'fade',       name: 'Fade' },
  { id: 'polaroid',   name: 'Polaroid' },
  { id: 'glass-deep', name: 'Deep Glass' },
];

export function frameClass(id: FrameId): string {
  if (id === 'none') return '';
  return `frame-${id}`;
}
