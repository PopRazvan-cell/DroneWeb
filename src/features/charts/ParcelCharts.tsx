import { Stack } from '@mantine/core';
import { useMemo } from 'react';
import { Chart, type ChartClassColor, type ChartTheme } from '@/components/chart';
import { i18n } from '@/lib/i18n';
import { evolutionOptions, evolutionTable } from './evolution';
import { retreatCurveOptions, retreatCurveTable } from './retreatCurve';
import type { ParcelStatPoint, WeatherPoint } from './types';

interface ParcelChartsProps {
  stats: readonly ParcelStatPoint[];
  weather: readonly WeatherPoint[];
  classes: readonly ChartClassColor[];
  theme: ChartTheme;
}

export function ParcelCharts({ stats, weather, classes, theme }: ParcelChartsProps) {
  const evolution = useMemo(() => {
    const input = { stats, weather, classes, theme };
    return {
      option: evolutionOptions(input),
      table: evolutionTable(input),
    };
  }, [stats, weather, classes, theme]);

  const retreat = useMemo(() => {
    const input = { stats, weather, classes, theme };
    return {
      option: retreatCurveOptions(input),
      table: retreatCurveTable(input),
    };
  }, [stats, weather, classes, theme]);

  return (
    <Stack gap="md" data-testid="parcel-charts">
      <Chart
        testId="chart-parcel-evolution"
        title={i18n.charts.evolution.title}
        description={i18n.charts.evolution.description}
        option={evolution.option}
        table={evolution.table}
        classes={classes}
      />
      <Chart
        testId="chart-parcel-retreat"
        title={i18n.charts.retreat.title}
        description={i18n.charts.retreat.description}
        option={retreat.option}
        table={retreat.table}
        classes={classes}
      />
    </Stack>
  );
}
