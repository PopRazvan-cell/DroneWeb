import {
  getClassColor,
  resolveChartTheme,
  type ChartClassColor,
  type ChartOption,
  type ChartTable,
  type ChartTheme,
} from '@/components/chart';
import { formatRawNumber, i18n } from '@/lib/i18n';
import { formatRawWithUnit, getTooltipEntries } from './utils';

export type ParcelComparisonMetric = 'water' | 'gap';

export interface ParcelComparisonItem {
  id: string;
  name: string;
  waterPct: number | null;
  gapPct: number | null;
}

export interface ParcelComparisonInput {
  items: readonly ParcelComparisonItem[];
  metric: ParcelComparisonMetric;
  classes: readonly ChartClassColor[];
  theme?: ChartTheme;
}

function metricValue(item: ParcelComparisonItem, metric: ParcelComparisonMetric): number | null {
  const value = metric === 'water' ? item.waterPct : item.gapPct;
  return value !== null && Number.isFinite(value) ? value : null;
}

function metricLabel(metric: ParcelComparisonMetric): string {
  return metric === 'water' ? i18n.charts.comparison.water : i18n.charts.comparison.gap;
}

function formatComparisonTooltip(params: unknown): string {
  return getTooltipEntries(params)
    .map((entry) => {
      const name = typeof entry.name === 'string' ? entry.name : '';
      const marker = typeof entry.marker === 'string' ? entry.marker : '';
      const value =
        typeof entry.value === 'number' && Number.isFinite(entry.value) ? entry.value : null;
      return `${marker}${name}: ${
        value === null ? i18n.charts.missing : formatRawWithUnit(value, '%')
      }`;
    })
    .join('<br/>');
}

export function parcelComparisonOptions({
  items,
  metric,
  classes,
  theme = resolveChartTheme(false),
}: ParcelComparisonInput): ChartOption {
  const color = getClassColor(classes, metric === 'water' ? 'water' : 'gap', theme.neutralColor);

  return {
    animation: false,
    color: [color],
    grid: { left: 16, right: 64, top: 16, bottom: 32, containLabel: true },
    tooltip: {
      trigger: 'axis',
      axisPointer: { type: 'shadow' },
      backgroundColor: theme.tooltipBackground,
      borderColor: theme.tooltipBorderColor,
      textStyle: { color: theme.tooltipTextColor },
      formatter: formatComparisonTooltip,
    },
    xAxis: {
      type: 'value',
      name: i18n.charts.comparison.kpiAxis,
      min: 0,
      axisLine: { lineStyle: { color: theme.axisColor } },
      axisLabel: {
        color: theme.mutedTextColor,
        formatter: (value: number) => `${formatRawNumber(value)}%`,
      },
      splitLine: { lineStyle: { color: theme.splitLineColor } },
    },
    yAxis: {
      type: 'category',
      inverse: true,
      data: items.map((item) => item.name),
      axisLine: { lineStyle: { color: theme.axisColor } },
      axisTick: { show: false },
      axisLabel: { color: theme.textColor, width: 180, overflow: 'truncate' },
    },
    series: [
      {
        id: `comparison_${metric}`,
        name: metricLabel(metric),
        type: 'bar',
        barMaxWidth: 26,
        itemStyle: { color },
        label: {
          show: true,
          position: 'right',
          color: theme.textColor,
          formatter: (params: { value?: unknown }) =>
            typeof params.value === 'number' && Number.isFinite(params.value)
              ? formatRawWithUnit(params.value, '%')
              : i18n.charts.missing,
        },
        data: items.map((item) => metricValue(item, metric)),
      },
    ],
  };
}

export function parcelComparisonTable({
  items,
  metric,
}: Pick<ParcelComparisonInput, 'items' | 'metric'>): ChartTable {
  return {
    caption: i18n.charts.comparison.tableCaption,
    columns: [
      { key: 'parcel', label: i18n.charts.comparison.parcelColumn },
      { key: 'value', label: metricLabel(metric) },
    ],
    rows: items.map((item) => {
      const value = metricValue(item, metric);
      return {
        parcel: item.name,
        value: value === null ? i18n.charts.missing : `${formatRawNumber(value)}%`,
      };
    }),
  };
}
