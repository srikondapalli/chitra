import type { Filter, FilterPresetId } from '@/types/album';

export interface FilterPreset { name: string; css: string }

export const FILTER_PRESETS: Record<FilterPresetId, FilterPreset> = {
  none:      { name: 'Original',  css: '' },
  bw:        { name: 'B&W',       css: 'grayscale(1) contrast(1.05)' },
  sepia:     { name: 'Sepia',     css: 'sepia(1) brightness(1.05) contrast(1.1)' },
  vintage:   { name: 'Vintage',   css: 'sepia(0.5) saturate(1.3) contrast(0.9) brightness(1.05) hue-rotate(-10deg)' },
  vivid:     { name: 'Vivid',     css: 'saturate(1.6) contrast(1.15) brightness(1.05)' },
  cool:      { name: 'Cool',      css: 'hue-rotate(180deg) saturate(1.2) brightness(0.95)' },
  warm:      { name: 'Warm',      css: 'sepia(0.3) saturate(1.3) brightness(1.05) hue-rotate(-15deg)' },
  fade:      { name: 'Fade',      css: 'contrast(0.85) saturate(0.7) brightness(1.1)' },
  noir:      { name: 'Noir',      css: 'grayscale(1) contrast(1.4) brightness(0.9)' },
  cinematic: { name: 'Cinematic', css: 'contrast(1.1) saturate(0.85) brightness(0.95) hue-rotate(-5deg)' },
};

export function composeFilter(filter: Filter | undefined): string {
  if (!filter) return 'none';
  const preset = FILTER_PRESETS[filter.preset];
  if (!preset) return 'none';
  const intensity = (filter.intensity ?? 100) / 100;
  if (!preset.css) return 'none';
  if (intensity >= 0.99) return preset.css;
  return preset.css.replace(/(\w+(?:-\w+)?)\(([^)]+)\)/g, (_match, fn, args) => {
    const numMatch = args.match(/-?\d+(?:\.\d+)?/);
    if (!numMatch) return `${fn}(${args})`;
    const v = parseFloat(numMatch[0]);
    const unit = (args.match(/(deg|%|px)/) || [''])[0];
    const identities: Record<string, number> = {
      grayscale: 0, sepia: 0, blur: 0, brightness: 1,
      contrast: 1, saturate: 1, 'hue-rotate': 0, invert: 0, opacity: 1,
    };
    const ident = identities[fn] ?? 1;
    const blended = ident + (v - ident) * intensity;
    return `${fn}(${blended.toFixed(2)}${unit})`;
  });
}
