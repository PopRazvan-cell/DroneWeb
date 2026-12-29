export const queryKeys = {
  meta: {
    all: ['meta'] as const,
    classes: () => ['meta', 'classes'] as const,
  },
  farms: {
    all: ['farms'] as const,
    list: () => ['farms', 'list'] as const,
  },
} as const;
