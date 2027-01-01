import { useMemo } from 'react';
import { Chart, type ChartClassColor, type ChartTheme } from '@/components/chart';
import { i18n } from '@/lib/i18n';
import {
  parcelComparisonOptions,
  parcelComparisonTable,
  type ParcelComparisonInput,
  type ParcelComparisonItem,
  type ParcelComparisonMetric,
} from './parcelComparison';

interface ParcelComparisonChartProps {
  items: readonly ParcelComparisonItem[];
  metric: ParcelComparisonMetric;
  classes: readonly ChartClassColor[];
  theme: ChartTheme;
}

export function ParcelComparisonChart({
  items,
  metric,
  classes,
  theme,
}: ParcelComparisonChartProps) {
  const option = useMemo(
    () =>
      parcelComparisonOptions({
        items,
        metric,
        classes,
        theme,
      } satisfies ParcelComparisonInput),
    [items, metric, classes, theme],
  );
  const table = useMemo(() => parcelComparisonTable({ items, metric }), [items, metric]);
  const height = Math.max(240, items.length * 46 + 80);

  return (
    <Chart
      testId="chart-farm-parcel-comparison"
      title={i18n.charts.comparison.title}
      description={i18n.charts.comparison.description}
      option={option}
      table={table}
      classes={classes}
      height={height}
    />
  );
}
