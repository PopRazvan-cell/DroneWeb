import {
  getClassColor,
  resolveChartTheme,
  type ChartClassColor,
  type ChartOption,
  type ChartTable,
  type ChartTheme,
} from '@/components/chart';
import { formatRawNumber, i18n } from '@/lib/i18n';
import type { ParcelStatPoint, WeatherPoint } from './types';
import { formatRawWithUnit, formatValueSeriesTooltip, MS_PER_HOUR, parseUtcMillis } from './utils';

export interface RetreatCurveInput {
  stats: readonly ParcelStatPoint[];
  weather: readonly WeatherPoint[];
  classes: readonly ChartClassColor[];
  theme?: ChartTheme;
}

export interface RetreatPoint {
  flightId: string;
  recordedAt: string;
  hoursSinceRain: number;
  waterPct: number;
}

export function hoursSinceLastRain(
  flightAt: string,
  weather: readonly WeatherPoint[],
): number | null {
  const flightMillis = parseUtcMillis(flightAt);
  if (flightMillis === null) {
    return null;
  }

  let lastRainMillis: number | null = null;
  for (const point of weather) {
    if (point.rainfall_mm === null || point.rainfall_mm <= 0) {
      continue;
    }
    const rainMillis = parseUtcMillis(point.recorded_at);
    if (rainMillis === null || rainMillis > flightMillis) {
      continue;
    }
    if (lastRainMillis === null || rainMillis > lastRainMillis) {
      lastRainMillis = rainMillis;
    }
  }

  if (lastRainMillis === null) {
    return null;
  }
  return (flightMillis - lastRainMillis) / MS_PER_HOUR;
}

export function retreatCurvePoints(
  stats: readonly ParcelStatPoint[],
  weather: readonly WeatherPoint[],
): RetreatPoint[] {
  return stats
    .filter((point) => point.flight_type === 'post_rain' && point.water_pct !== null)
    .flatMap((point) => {
      const hoursSinceRain = hoursSinceLastRain(point.recorded_at, weather);
      if (
        hoursSinceRain === null ||
        point.water_pct === null ||
        !Number.isFinite(hoursSinceRain) ||
        !Number.isFinite(point.water_pct)
      ) {
        return [];
      }
      return [
        {
          flightId: point.flight_id,
          recordedAt: point.recorded_at,
          hoursSinceRain,
          waterPct: point.water_pct,
        },
      ];
    })
    .sort(
      (a, b) =>
        a.hoursSinceRain - b.hoursSinceRain ||
        (parseUtcMillis(a.recordedAt) ?? 0) - (parseUtcMillis(b.recordedAt) ?? 0),
    );
}

function formatHours(value: unknown): string {
  return typeof value === 'number' && Number.isFinite(value)
    ? `${formatRawNumber(value)} ${i18n.charts.retreat.hoursUnit}`
    : '';
}

export function retreatCurveOptions({
  stats,
  weather,
  classes,
  theme = resolveChartTheme(false),
}: RetreatCurveInput): ChartOption {
  const points = retreatCurvePoints(stats, weather);
  const waterColor = getClassColor(classes, 'water', theme.neutralColor);
  const waterName = i18n.charts.retreat.waterPct;
  const units: Record<string, string> = { [waterName]: '%' };

  return {
    animation: false,
    color: [waterColor],
    grid: { left: 56, right: 24, top: 32, bottom: 48, containLabel: true },
    tooltip: {
      trigger: 'axis',
      axisPointer: { type: 'line' },
      backgroundColor: theme.tooltipBackground,
      borderColor: theme.tooltipBorderColor,
      textStyle: { color: theme.tooltipTextColor },
      formatter: (params: unknown) => formatValueSeriesTooltip(params, units, formatHours),
    },
    xAxis: {
      type: 'value',
      name: i18n.charts.retreat.hoursAxis,
      nameLocation: 'middle',
      nameGap: 30,
      min: 0,
      axisLine: { lineStyle: { color: theme.axisColor } },
      axisTick: { lineStyle: { color: theme.axisColor } },
      axisLabel: {
        color: theme.mutedTextColor,
        formatter: (value: number) => `${formatRawNumber(value)} ${i18n.charts.retreat.hoursUnit}`,
      },
      splitLine: { lineStyle: { color: theme.splitLineColor } },
    },
    yAxis: {
      type: 'value',
      name: i18n.charts.retreat.waterPct,
      min: 0,
      axisLine: { lineStyle: { color: theme.axisColor } },
      axisLabel: {
        color: theme.mutedTextColor,
        formatter: (value: number) => `${formatRawNumber(value)}%`,
      },
      splitLine: { lineStyle: { color: theme.splitLineColor } },
    },
    series: [
      {
        id: 'retreat_water_pct',
        name: waterName,
        type: 'line',
        connectNulls: false,
        showSymbol: true,
        symbol: 'circle',
        symbolSize: 8,
        lineStyle: { color: waterColor, width: 2 },
        itemStyle: { color: waterColor },
        data: points.map((point) => [point.hoursSinceRain, point.waterPct]),
      },
    ],
  };
}

export function retreatCurveTable(input: RetreatCurveInput): ChartTable {
  const points = retreatCurvePoints(input.stats, input.weather);
  return {
    caption: i18n.charts.retreat.tableCaption,
    columns: [
      { key: 'hours', label: i18n.charts.retreat.hoursColumn },
      { key: 'water_pct', label: i18n.charts.retreat.waterColumn },
    ],
    rows: points.map((point) => ({
      hours: `${formatRawNumber(point.hoursSinceRain)} ${i18n.charts.retreat.hoursUnit}`,
      water_pct: formatRawWithUnit(point.waterPct, '%'),
    })),
  };
}
