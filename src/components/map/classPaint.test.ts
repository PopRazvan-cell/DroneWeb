import { describe, expect, it } from 'vitest';
import { classPaint } from './classPaint';

describe('classPaint', () => {
  it('construiește expresia match exact din codurile și culorile primite', () => {
    const expression = classPaint([
      { code: 3, color: '#1E88E5' },
      { code: 6, color: '#E53935' },
    ]);

    expect(expression).toEqual([
      'match',
      ['get', 'class_code'],
      3,
      '#1E88E5',
      6,
      '#E53935',
      'transparent',
    ]);
  });

  it('nu adaugă coduri care nu au fost primite', () => {
    const expression = classPaint([{ code: 7, color: '#9E9E9E' }]);

    expect(expression).toEqual(['match', ['get', 'class_code'], 7, '#9E9E9E', 'transparent']);
  });

  it('folosește transparent pentru culorile lipsă și permite altă proprietate', () => {
    const expression = classPaint([{ code: 255, color: null }], 'class_id');

    expect(expression).toEqual(['match', ['get', 'class_id'], 255, 'transparent', 'transparent']);
  });
});
