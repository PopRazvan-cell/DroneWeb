export const queryKeys = {
  meta: {
    all: ['meta'] as const,
    classes: () => ['meta', 'classes'] as const,
  },
  farms: {
    all: ['farms'] as const,
    list: () => ['farms', 'list'] as const,
  },
  map: {
    tileJson: (url: string) => ['map', 'tilejson', url] as const,
  },
} as const;
