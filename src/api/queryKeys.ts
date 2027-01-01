export const queryKeys = {
  meta: {
    all: ['meta'] as const,
    classes: () => ['meta', 'classes'] as const,
  },
  farms: {
    all: ['farms'] as const,
    list: () => ['farms', 'list'] as const,
    weather: (farmId: string) => ['farms', 'weather', farmId] as const,
  },
  parcels: {
    all: ['parcels'] as const,
    list: (farmId?: string) => ['parcels', 'list', farmId ?? 'all'] as const,
    detail: (parcelId: string) => ['parcels', 'detail', parcelId] as const,
    crops: (parcelId: string) => ['parcels', 'crops', parcelId] as const,
    timeline: (parcelId: string) => ['parcels', 'timeline', parcelId] as const,
    stats: (parcelId: string) => ['parcels', 'stats', parcelId] as const,
  },
  flights: {
    all: ['flights'] as const,
    list: () => ['flights', 'list'] as const,
  },
  analyses: {
    all: ['analyses'] as const,
    detections: (analysisId: string) => ['analyses', 'detections', analysisId] as const,
  },
  map: {
    tileJson: (url: string) => ['map', 'tilejson', url] as const,
  },
} as const;
