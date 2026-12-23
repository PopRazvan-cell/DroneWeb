export const queryKeys = {
  meta: {
    all: ['meta'] as const,
    classes: () => ['meta', 'classes'] as const,
  },
} as const;
