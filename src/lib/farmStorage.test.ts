import { beforeEach, describe, expect, it, vi } from 'vitest';
import {
  loadSelectedFarmId,
  resolveInitialFarmId,
  saveSelectedFarmId,
  SELECTED_FARM_STORAGE_KEY,
} from './farmStorage';

beforeEach(() => {
  window.localStorage.clear();
  vi.restoreAllMocks();
});

describe('farmStorage', () => {
  it('salvează și citește ferma selectată', () => {
    saveSelectedFarmId('farm-2');

    expect(window.localStorage.getItem(SELECTED_FARM_STORAGE_KEY)).toBe('farm-2');
    expect(loadSelectedFarmId()).toBe('farm-2');
  });

  it('revine la prima fermă dacă valoarea salvată nu mai există', () => {
    const farms = [{ id: 'farm-1' }, { id: 'farm-2' }];

    expect(resolveInitialFarmId(farms, 'farm-2')).toBe('farm-2');
    expect(resolveInitialFarmId(farms, 'farm-3')).toBe('farm-1');
    expect(resolveInitialFarmId(farms, null)).toBe('farm-1');
    expect(resolveInitialFarmId([], 'farm-2')).toBeNull();
  });

  it('nu aruncă dacă localStorage este indisponibil', () => {
    vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
      throw new Error('blocked');
    });
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new Error('blocked');
    });

    expect(loadSelectedFarmId()).toBeNull();
    expect(() => saveSelectedFarmId('farm-1')).not.toThrow();
  });
});
