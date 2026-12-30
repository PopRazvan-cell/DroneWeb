import { describe, expect, it } from 'vitest';
import { kpiBucket, kpiColor, NO_ANALYSIS_COLOR } from './colorScale';

describe('colorScale', () => {
  it('aplică pragurile 0–2%, 2–5%, 5–10%, > 10%', () => {
    expect(kpiColor(0)).toBe('#2E7D32');
    expect(kpiColor(1.99)).toBe('#2E7D32');
    expect(kpiColor(2)).toBe('#2E7D32');

    expect(kpiColor(2.01)).toBe('#F9A825');
    expect(kpiColor(4.99)).toBe('#F9A825');
    expect(kpiColor(5)).toBe('#F9A825');

    expect(kpiColor(5.01)).toBe('#EF6C00');
    expect(kpiColor(9.99)).toBe('#EF6C00');
    expect(kpiColor(10)).toBe('#EF6C00');

    expect(kpiColor(10.01)).toBe('#C62828');
    expect(kpiColor(50)).toBe('#C62828');
  });

  it('întoarce gri pentru valori lipsă sau invalide', () => {
    expect(kpiColor(null)).toBe(NO_ANALYSIS_COLOR);
    expect(kpiColor(undefined)).toBe(NO_ANALYSIS_COLOR);
    expect(kpiColor(Number.NaN)).toBe(NO_ANALYSIS_COLOR);
    expect(kpiBucket(null)).toBeNull();
  });
});
