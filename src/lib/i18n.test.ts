import { describe, expect, it } from 'vitest';
import {
  formatArea,
  formatDate,
  formatDateTime,
  formatHa,
  formatM2,
  formatPct,
  formatRawNumber,
  TIME_ZONE,
} from './i18n';

describe('formatare i18n', () => {
  it('formatează procentele cu virgulă zecimală și o zecimală implicită', () => {
    expect(formatPct(12.345)).toBe('12,3%');
    expect(formatPct(50)).toBe('50,0%');
  });

  it('păstrează toate zecimalele pentru valorile brute din grafice', () => {
    expect(formatRawNumber(8.4321)).toBe('8,4321');
    expect(formatRawNumber(12.345)).toBe('12,345');
    expect(formatRawNumber(50)).toBe('50');
  });

  it('formatează ariile în ha și m²', () => {
    expect(formatArea(15000)).toBe('1,50 ha');
    expect(formatHa(1.5)).toBe('1,50 ha');
    expect(formatM2(1500)).toBe('1.500 m²');
    expect(formatArea(5000)).toBe('5.000 m²');
  });

  it('formatează datele în fusul orar Europe/Bucharest', () => {
    expect(TIME_ZONE).toBe('Europe/Bucharest');
    expect(formatDateTime('2026-05-18T09:00:00Z')).toContain('18.05.2026');
    expect(formatDateTime('2026-05-18T09:00:00Z')).toContain('12:00');
    expect(formatDate('2026-05-18T23:30:00Z')).toBe('19.05.2026');
  });
});
