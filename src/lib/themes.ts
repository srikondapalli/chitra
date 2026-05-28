import type { ThemeId, FilterPresetId } from '@/types/album';

export interface ThemeDef {
  id: ThemeId;
  name: string;
  description: string;
  primary: string;
  background: string;
  pageBackground: string;
  accent: string;
  defaultFilter: FilterPresetId;
}

export const THEMES: ThemeDef[] = [
  {
    id: 'wedding',
    name: 'Wedding',
    description: 'Soft purples and warm beige for romantic memories',
    primary: '#7b4fa2',
    background: 'linear-gradient(135deg, #fdf4ff 0%, #f5f0e8 100%)',
    pageBackground: 'linear-gradient(160deg, rgba(245,240,232,0.95), rgba(179,136,217,0.08))',
    accent: '#b388d9',
    defaultFilter: 'warm',
  },
  {
    id: 'travel',
    name: 'Travel',
    description: 'Vibrant tones to capture adventures around the world',
    primary: '#0d9488',
    background: 'linear-gradient(135deg, #ecfeff 0%, #f0fdf4 100%)',
    pageBackground: 'linear-gradient(160deg, rgba(236,254,255,0.95), rgba(13,148,136,0.06))',
    accent: '#14b8a6',
    defaultFilter: 'vivid',
  },
  {
    id: 'family',
    name: 'Family',
    description: 'Warm, comfortable, classic family album feel',
    primary: '#ea580c',
    background: 'linear-gradient(135deg, #fff7ed 0%, #fef3c7 100%)',
    pageBackground: 'linear-gradient(160deg, rgba(255,247,237,0.95), rgba(234,88,12,0.06))',
    accent: '#fb923c',
    defaultFilter: 'warm',
  },
  {
    id: 'newborn',
    name: 'Newborn',
    description: 'Tender pastels for baby memories',
    primary: '#f472b6',
    background: 'linear-gradient(135deg, #fdf2f8 0%, #fae8ff 100%)',
    pageBackground: 'linear-gradient(160deg, rgba(253,242,248,0.95), rgba(244,114,182,0.05))',
    accent: '#fbcfe8',
    defaultFilter: 'fade',
  },
  {
    id: 'graduation',
    name: 'Graduation',
    description: 'Deep blues and gold for milestone celebrations',
    primary: '#1e40af',
    background: 'linear-gradient(135deg, #eff6ff 0%, #fef3c7 100%)',
    pageBackground: 'linear-gradient(160deg, rgba(239,246,255,0.95), rgba(30,64,175,0.05))',
    accent: '#fbbf24',
    defaultFilter: 'cinematic',
  },
  {
    id: 'minimal',
    name: 'Minimal',
    description: 'Clean white space, lets photos speak',
    primary: '#525252',
    background: 'linear-gradient(135deg, #fafafa 0%, #f5f5f5 100%)',
    pageBackground: '#ffffff',
    accent: '#a3a3a3',
    defaultFilter: 'none',
  },
  {
    id: 'vintage',
    name: 'Vintage',
    description: 'Warm sepia tones for timeless feel',
    primary: '#92400e',
    background: 'linear-gradient(135deg, #fffbeb 0%, #fef3c7 100%)',
    pageBackground: 'linear-gradient(160deg, rgba(255,251,235,0.95), rgba(146,64,14,0.06))',
    accent: '#d97706',
    defaultFilter: 'vintage',
  },
  {
    id: 'midnight',
    name: 'Midnight',
    description: 'Bold dark theme for cinematic photography',
    primary: '#a855f7',
    background: 'linear-gradient(135deg, #18181b 0%, #1e1b4b 100%)',
    pageBackground: 'linear-gradient(160deg, rgba(24,24,27,0.97), rgba(168,85,247,0.08))',
    accent: '#c084fc',
    defaultFilter: 'noir',
  },
];

export function getTheme(id: ThemeId): ThemeDef {
  return THEMES.find(t => t.id === id) ?? THEMES[0];
}
