export const SELECTED_FARM_STORAGE_KEY = 'agridrone.selectedFarmId';

export function loadSelectedFarmId(): string | null {
  try {
    const value = window.localStorage.getItem(SELECTED_FARM_STORAGE_KEY);
    return value && value.trim() ? value : null;
  } catch {
    return null;
  }
}

export function saveSelectedFarmId(farmId: string): void {
  try {
    window.localStorage.setItem(SELECTED_FARM_STORAGE_KEY, farmId);
  } catch {
    // localStorage poate fi indisponibil (mod privat / politici de browser).
  }
}

export function resolveInitialFarmId(
  farms: readonly { id: string }[],
  savedFarmId: string | null,
): string | null {
  if (savedFarmId && farms.some((farm) => farm.id === savedFarmId)) {
    return savedFarmId;
  }

  return farms[0]?.id ?? null;
}
