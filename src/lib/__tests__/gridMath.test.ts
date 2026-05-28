import { describe, expect, it } from 'vitest';
import {
  parseFr,
  parseTemplate,
  resizeTracks,
  trackBoundaries,
  trackSpacePx,
  tracksToFractions,
} from '../gridMath';

describe('gridMath', () => {
  it('parses a balanced grid template into row and column tracks', () => {
    expect(parseTemplate('1fr 1fr / 1fr 1fr')).toEqual({
      rows: ['1fr', '1fr'],
      cols: ['1fr', '1fr'],
    });
  });

  it('parses unequal multi-track templates', () => {
    expect(parseTemplate('2fr 1fr / 1fr 2fr 1fr')).toEqual({
      rows: ['2fr', '1fr'],
      cols: ['1fr', '2fr', '1fr'],
    });
  });

  it('parses a single-cell template', () => {
    expect(parseTemplate('1fr / 1fr')).toEqual({ rows: ['1fr'], cols: ['1fr'] });
  });

  it('parses fr units into numbers', () => {
    expect(parseFr('2fr')).toBe(2);
    expect(parseFr('1.5fr')).toBe(1.5);
  });

  it('converts tracks into normalized fractions', () => {
    expect(tracksToFractions(['1fr', '2fr', '1fr'])).toEqual([0.25, 0.5, 0.25]);
  });

  it('computes track boundaries from fractions and total pixels', () => {
    expect(trackBoundaries([0.25, 0.5, 0.25], 800)).toEqual([200, 600]);
  });

  it('returns no boundaries for a single track', () => {
    expect(trackBoundaries([1], 800)).toEqual([]);
  });

  it('computes track space after removing padding and gaps', () => {
    expect(trackSpacePx(['1fr', '1fr', '1fr'], 400, 16, 16)).toBe(336);
  });

  it('resizes two equal adjacent tracks with a positive pixel delta', () => {
    expect(resizeTracks(['1fr', '1fr'], 0, 50, 400)).toEqual(['1.25fr', '0.75fr']);
  });

  it('resizes two equal adjacent tracks with a negative pixel delta', () => {
    expect(resizeTracks(['1fr', '1fr'], 0, -50, 400)).toEqual(['0.75fr', '1.25fr']);
  });

  it('clamps adjacent tracks to the minimum fraction size', () => {
    expect(resizeTracks(['1fr', '1fr'], 0, 1000, 400)).toEqual(['1.9fr', '0.1fr']);
  });

  it('resizes only the two tracks adjacent to the active handle', () => {
    expect(resizeTracks(['1fr', '2fr', '1fr'], 1, 50, 400)).toEqual(['1fr', '2.5fr', '0.5fr']);
  });
});
