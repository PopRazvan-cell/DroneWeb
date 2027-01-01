import {
  resolveChartTheme,
  type ChartClassColor,
  type ChartOption,
  type ChartTable,
  type ChartTheme,
} from '@/components/chart';
import { formatInteger, formatRawNumber, i18n } from '@/lib/i18n';

export const DEFAULT_ZONE_AREA_BINS = [0, 250, 500, 1000, 2500, 5000] as const;

export interface ZoneAreaPoint {
  class_code: number;
  area_m2: number;
}

interface DetectionLike {
  features?: ReadonlyArray<{
    properties?: {
      class_code?: unknown;
      area_m2?: unknown;
    } | null;
  }>;
}

export interface ZoneHistogramInput {
  zones: readonly ZoneAreaPoint[];
  classes: readonly ChartClassColor[];
  bins?: readonly number[];
  theme?: ChartTheme;
}

export function zonesFromDetections(collection: DetectionLike): ZoneAreaPoint[] {
  return (collection.features ?? []).flatMap((feature) => {
    const classCode = feature.properties?.class_code;
    const areaM2 = feature.properties?.area_m2;
    if (
      typeof classCode !== 'number' ||
      !Number.isFinite(classCode) ||
      typeof areaM2 !== 'number' ||
      !Number.isFinite(areaM2) ||
      areaM2 < 0
    ) {
      return [];
    }
    return [{ class_code: classCode, area_m2: areaM2 }];
  });
}

function normalizeBins(bins: readonly number[]): number[] {
  const sorted = [...bins].filter((value) => Number.isFinite(value)).sort((a, b) => a - b);
  return sorted.length >= 2 ? sorted : [...DEFAULT_ZONE_AREA_BINS];
}

function binIndex(areaM2: number, bins: readonly number[]): number {
  for (let index = 0; index < bins.length - 1; index += 1) {
    const next = bins[index + 1];
    if (next !== undefined && areaM2 < next) {
      return index;
    }
  }
  return bins.length - 2;
}

function binLabels(bins: readonly number[]): string[] {
  const unit = i18n.charts.zoneHistogram.areaUnit;
  return bins.slice(0, -1).map((from, index) => {
    const to = bins[index + 1] ?? from;
    return index === bins.length - 2
      ? `${formatRawNumber(from)}+ ${unit}`
      : `${formatRawNumber(from)}–${formatRawNumber(to)} ${unit}`;
  });
}

function buildHistogram({ zones, classes, bins: rawBins }: ZoneHistogramInput) {
  const bins = normalizeBins(rawBins ?? DEFAULT_ZONE_AREA_BINS);
  const labels = binLabels(bins);
  const validZones = zones.filter((zone) => Number.isFinite(zone.area_m2) && zone.area_m2 >= 0);
  const codes = [...new Set(validZones.map((zone) => zone.class_code))].sort((a, b) => a - b);
  const classByCode = new Map(classes.map((classInfo) => [classInfo.code, classInfo]));
  const series = codes.map((code) => {
    const classInfo = classByCode.get(code);
    const counts = binLabels(bins).map(() => 0);
    for (const zone of validZones) {
      if (zone.class_code === code) {
        const index = binIndex(zone.area_m2, bins);
        counts[index] = (counts[index] ?? 0) + 1;
      }
    }
    return {
      code,
      name: classInfo?.class_name ?? `${i18n.charts.zoneHistogram.unknownClass} ${code}`,
      color: classInfo?.color ?? null,
      counts,
    };
  });

  return { bins, labels, series };
}

export function zoneHistogramOptions({
  zones,
  classes,
  bins,
  theme = resolveChartTheme(false),
}: ZoneHistogramInput): ChartOption {
  const histogram = buildHistogram({ zones, classes, bins });

  return {
    animation: false,
    grid: { left: 48, right: 24, top: 48, bottom: 56, containLabel: true },
    legend: {
      top: 0,
      left: 0,
      textStyle: { color: theme.textColor },
    },
    tooltip: {
      trigger: 'axis',
      axisPointer: { type: 'shadow' },
      backgroundColor: theme.tooltipBackground,
      borderColor: theme.tooltipBorderColor,
      textStyle: { color: theme.tooltipTextColor },
    },
    xAxis: {
      type: 'category',
      name: i18n.charts.zoneHistogram.areaAxis,
      nameLocation: 'middle',
      nameGap: 34,
      data: histogram.labels,
      axisLine: { lineStyle: { color: theme.axisColor } },
      axisTick: { lineStyle: { color: theme.axisColor } },
      axisLabel: { color: theme.mutedTextColor, interval: 0, hideOverlap: true },
    },
    yAxis: {
      type: 'value',
      name: i18n.charts.zoneHistogram.countAxis,
      minInterval: 1,
      axisLine: { lineStyle: { color: theme.axisColor } },
      axisLabel: {
        color: theme.mutedTextColor,
        formatter: (value: number) => formatInteger(value),
      },
      splitLine: { lineStyle: { color: theme.splitLineColor } },
    },
    series: histogram.series.map((entry) => ({
      id: `zone_class_${entry.code}`,
      name: entry.name,
      type: 'bar',
      stack: 'zones',
      barMaxWidth: 36,
      itemStyle: { color: entry.color ?? theme.neutralColor },
      emphasis: { focus: 'series' },
      data: entry.counts,
    })),
  };
}

export function zoneHistogramTable(input: ZoneHistogramInput): ChartTable {
  const histogram = buildHistogram(input);
  return {
    caption: i18n.charts.zoneHistogram.tableCaption,
    columns: [
      { key: 'interval', label: i18n.charts.zoneHistogram.intervalColumn },
      ...histogram.series.map((entry) => ({ key: `class_${entry.code}`, label: entry.name })),
    ],
    rows: histogram.labels.map((label, index) => ({
      interval: label,
      ...Object.fromEntries(
        histogram.series.map((entry) => [
          `class_${entry.code}`,
          formatInteger(entry.counts[index] ?? 0),
        ]),
      ),
    })),
  };
}
