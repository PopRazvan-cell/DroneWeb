export const PARCEL_LAYER_IDS = ['water', 'wet_soil', 'gap', 'weed', 'dsm', 'outline'] as const;

export type ParcelLayerId = (typeof PARCEL_LAYER_IDS)[number];

export const DEFAULT_VISIBLE_LAYERS: readonly ParcelLayerId[] = ['water', 'outline'];

export const DEFAULT_LAYER_OPACITIES: Record<ParcelLayerId, number> = {
  water: 0.65,
  wet_soil: 0.55,
  gap: 0.65,
  weed: 0.65,
  dsm: 0.7,
  outline: 1,
};

export function parseVisibleLayers(value: string | null): ParcelLayerId[] {
  if (value === null) {
    return [...DEFAULT_VISIBLE_LAYERS];
  }

  const requested = new Set(
    value
      .split(',')
      .map((entry) => entry.trim())
      .filter(Boolean),
  );

  return PARCEL_LAYER_IDS.filter((layerId) => requested.has(layerId));
}

export function serializeVisibleLayers(layers: readonly ParcelLayerId[]): string {
  const visible = new Set(layers);
  return PARCEL_LAYER_IDS.filter((layerId) => visible.has(layerId)).join(',');
}
