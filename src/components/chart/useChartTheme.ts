import { useComputedColorScheme } from '@mantine/core';
import { useMemo } from 'react';
import { resolveChartTheme, type ChartTheme } from './chartTheme';

export function useChartTheme(): ChartTheme {
  const colorScheme = useComputedColorScheme('light');
  return useMemo(() => resolveChartTheme(colorScheme === 'dark'), [colorScheme]);
}
