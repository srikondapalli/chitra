export const MIN_FR = 0.1;

export interface GridTracks {
  rows: string[];
  cols: string[];
}

export function parseTemplate(template: string): GridTracks {
  const [rowsPart, colsPart] = template.split('/').map(part => part.trim());
  return {
    rows: splitTracks(rowsPart),
    cols: splitTracks(colsPart),
  };
}

export function parseFr(track: string): number {
  const value = Number.parseFloat(track.trim().replace(/fr$/i, ''));
  return Number.isFinite(value) && value > 0 ? value : 1;
}

export function tracksToFractions(tracks: string[]): number[] {
  const values = tracks.map(parseFr);
  const total = values.reduce((sum, value) => sum + value, 0);
  if (total <= 0) return values.map(() => 0);
  return values.map(value => value / total);
}

export function trackBoundaries(fractions: number[], totalPx: number): number[] {
  let cursor = 0;
  return fractions.slice(0, -1).map(fraction => {
    cursor += fraction * totalPx;
    return roundPx(cursor);
  });
}

export function trackSpacePx(
  tracks: string[],
  containerPx: number,
  padding: number,
  gap: number,
): number {
  return Math.max(0, containerPx - padding * 2 - gap * Math.max(0, tracks.length - 1));
}

export function resizeTracks(
  tracks: string[],
  handleIdx: number,
  deltaPx: number,
  totalPx: number,
): string[] {
  if (handleIdx < 0 || handleIdx >= tracks.length - 1 || totalPx <= 0) {
    return tracks.slice();
  }

  const values = tracks.map(parseFr);
  const totalFr = values.reduce((sum, value) => sum + value, 0);
  const deltaFr = (deltaPx / totalPx) * totalFr;

  const left = values[handleIdx];
  const right = values[handleIdx + 1];
  const pairTotal = left + right;
  const maxLeft = pairTotal - MIN_FR;

  const nextLeft = clamp(left + deltaFr, MIN_FR, maxLeft);
  const nextRight = pairTotal - nextLeft;
  const nextValues = values.slice();
  nextValues[handleIdx] = nextLeft;
  nextValues[handleIdx + 1] = nextRight;

  return nextValues.map(formatFr);
}

function splitTracks(value: string | undefined): string[] {
  const tracks = value?.split(/\s+/).map(track => track.trim()).filter(Boolean) ?? [];
  return tracks.length > 0 ? tracks : ['1fr'];
}

function clamp(value: number, min: number, max: number): number {
  return Math.min(Math.max(value, min), max);
}

function formatFr(value: number): string {
  const rounded = Math.round(value * 100) / 100;
  return `${Number.isInteger(rounded) ? rounded.toFixed(0) : rounded}fr`;
}

function roundPx(value: number): number {
  return Math.round(value * 100) / 100;
}
