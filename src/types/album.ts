// Core domain types for Chitra album builder

export type FrameId =
  | 'none' | 'thin' | 'thick' | 'double' | 'shadow'
  | 'vignette' | 'watercolor' | 'fade' | 'polaroid' | 'glass-deep';

export type FilterPresetId =
  | 'none' | 'bw' | 'sepia' | 'vintage' | 'vivid'
  | 'cool' | 'warm' | 'fade' | 'noir' | 'cinematic';

export type LayoutId =
  | '1-full' | '2-vert' | '2-horiz'
  | '3-left' | '3-right' | '3-top'
  | '4-grid' | '5-mosaic' | '6-grid' | '8-grid'
  | '2-text-left' | '2-text-right' | '3-text-top'
  | 'hero-text' | 'text-hero' | 'magazine-1' | 'magazine-2';

export type ThemeId = 'wedding' | 'travel' | 'family' | 'newborn' | 'graduation' | 'minimal' | 'vintage' | 'midnight';

export type FitMode = 'cover' | 'contain';

export interface Crop {
  fit: FitMode;
  zoom: number;
  panX: number;
  panY: number;
}

export interface Filter {
  preset: FilterPresetId;
  intensity: number; // 0-100
}

export interface Cell {
  id: string;
  type: 'photo' | 'text';
  blobId: string | null;
  text: string;
  alt: string;
  frame: FrameId;
  crop: Crop;
  filter: Filter;
  blurBg: number;
  rotation: 0 | 90 | 180 | 270;
  flipH: boolean;
  flipV: boolean;
  dominantColor: string | null;
}

export interface ContentPage {
  id: string;
  type: 'content';
  layout: LayoutId;
  cells: Cell[];
  background: string | null;
  customGrid: { rows: string[] | null; cols: string[] | null } | null;
}

export interface CoverFrontPage { id: string; type: 'front-cover' }
export interface CoverBackPage { id: string; type: 'back-cover' }
export interface InsideFrontPage { id: string; type: 'inside-front' }
export interface InsideBackPage { id: string; type: 'inside-back' }

export type Page = ContentPage | CoverFrontPage | CoverBackPage | InsideFrontPage | InsideBackPage;

export interface CoverData {
  frontTitle: string;
  frontSubtitle: string;
  frontImage: string | null;
  frontCrop: Crop;
  frontFilter: Filter;
  frontBlurBg: number;
  frontFrame: FrameId;
  frontRotation: 0 | 90 | 180 | 270;
  frontFlipH: boolean;
  frontFlipV: boolean;
  insideFrontText: string;
  insideBackText: string;
  backImage: string | null;
  backCrop: Crop;
  backFilter: Filter;
  backBlurBg: number;
  backFrame: FrameId;
  backRotation: 0 | 90 | 180 | 270;
  backFlipH: boolean;
  backFlipV: boolean;
  backCaption: string;
}

export interface Album {
  schemaVersion: number;
  appVersion: string;
  created: string;
  updated?: string;
  title: string;
  theme: ThemeId;
  preference: 'photo-heavy' | 'balanced' | 'text-heavy';
  coverData: CoverData;
  pages: Page[];
}

export const SCHEMA_VERSION = 1;
export const APP_VERSION = '1.0.0';
