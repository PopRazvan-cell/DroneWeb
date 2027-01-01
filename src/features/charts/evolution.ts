import {
  getClassColor,
  resolveChartTheme,
  type ChartClassColor,
  type ChartOption,
  type ChartTable,
  type ChartTheme,
} from '@/components/chart';
import { formatDate, formatDateTime, formatRawNumber, i18n } from '@/lib/i18n';
import type { ParcelStatPoint, WeatherPoint } from './types';
import { formatRawWithUnit, formatTimeSeriesTooltip, sortByRecordedAt } from './utils';

export interface EvolutionOptionsInput {
  stats: readonly ParcelStatPoint[];
  weather: readonly WeatherPoint[];
  classes: readonly ChartClassColor[];
  theme?: ChartTheme;
}

function formatAxisDate(value: number | string): string {
  const millis = typeof value === 'number' ? value : Number(value);
  return Number.isFinite(millis) ? formatDate(new Date(millis)) : String(value);
}

export function evolutionOptions({
  stats,
  weather,
  classes,
  theme = resolveChartTheme(false),
}: EvolutionOptionsInput): ChartOption {
  const sortedStats = sortByRecordedAt(stats);
  const sortedWeather = sortByRecordedAt(weather);
  const waterColor = getClassColor(classes, 'water', theme.neutralColor);
  const gapColor = getClassColor(classes, 'gap', theme.neutralColor);
  const waterName = i18n.charts.evolution.waterPct;
  const gapName = i18n.charts.evolution.gapPct;
  const rainfallName = i18n.charts.evolution.rainfall;
  const units: Record<string, string> = {
    [waterName]: '%',
    [gapName]: '%',
    [rainfallName]: ' mm',
  };

  return {
    animation: false,
    color: [waterColor, gapColor],
    grid: { left: 56, right: 64, top: 48, bottom: 36, containLabel: true },
    legend: {
      top: 0,
      left: 0,
      itemWidth: 14,
      itemHeight: 8,
      textStyle: { color: theme.textColor },
    },
    tooltip: {
      trigger: 'axis',
      axisPointer: { type: 'line' },
      backgroundColor: theme.tooltipBackground,
      borderColor: theme.tooltipBorderColor,
      textStyle: { color: theme.tooltipTextColor },
      formatter: (params: unknown) => formatTimeSeriesTooltip(params, units),
    },
    xAxis: {
      type: 'time',
      axisLine: { lineStyle: { color: theme.axisColor } },
      axisTick: { lineStyle: { color: theme.axisColor } },
      axisLabel: { color: theme.mutedTextColor, formatter: formatAxisDate },
      splitLine: { show: false },
    },
    yAxis: [
      {
        type: 'value',
        name: i18n.charts.evolution.kpiAxis,
        min: 0,
        axisLine: { lineStyle: { color: theme.axisColor } },
        axisLabel: {
          color: theme.mutedTextColor,
          formatter: (value: number) => `${formatRawNumber(value)}%`,
        },
        splitLine: { lineStyle: { color: theme.splitLineColor } },
      },
      {
        type: 'value',
        name: i18n.charts.evolution.rainfallAxis,
        position: 'right',
        min: 0,
        axisLine: { lineStyle: { color: theme.axisColor } },
        axisLabel: {
          color: theme.mutedTextColor,
          formatter: (value: number) => `${formatRawNumber(value)} mm`,
        },
        splitLine: { show: false },
      },
    ],
    series: [
      {
        id: 'water_pct',
        name: waterName,
        type: 'line',
        yAxisIndex: 0,
        connectNulls: false,
        showSymbol: true,
        symbol: 'circle',
        symbolSize: 7,
        lineStyle: { color: waterColor, width: 2 },
        itemStyle: { color: waterColor },
        data: sortedStats.map(({ time, point }) => [time, point.water_pct ?? null]),
      },
      {
        id: 'gap_pct',
        name: gapName,
        type: 'line',
        yAxisIndex: 0,
        connectNulls: false,
        showSymbol: true,
        symbol: 'circle',
        symbolSize: 7,
        lineStyle: { color: gapColor, width: 2 },
        itemStyle: { color: gapColor },
        data: sortedStats.map(({ time, point }) => [time, point.gap_pct ?? null]),
      },
      {
        id: 'rainfall_mm',
        name: rainfallName,
        type: 'bar',
        yAxisIndex: 1,
        barMaxWidth: 18,
        itemStyle: { color: theme.rainfallColor },
        data: sortedWeather.map(({ time, point }) => [time, point.rainfall_mm ?? null]),
      },
    ],
  };
}

interface EvolutionSlot {
  time: number;
  hasStats: boolean;
  hasWeather: boolean;
  waterPct: number | null;
  gapPct: number | null;
  rainfallMm: number | null;
}

export function evolutionTable({
  stats,
  weather,
}: Pick<EvolutionOptionsInput, 'stats' | 'weather'>): ChartTable {
  const slots = new Map<number, EvolutionSlot>();

  for (const { time, point } of sortByRecordedAt(stats)) {
    const slot = slots.get(time) ?? {
      time,
      hasStats: false,
      hasWeather: false,
      waterPct: null,
      gapPct: null,
      rainfallMm: null,
    };
    slot.hasStats = true;
    slot.waterPct = point.water_pct;
    slot.gapPct = point.gap_pct;
    slots.set(time, slot);
  }

  for (const { time, point } of sortByRecordedAt(weather)) {
    const slot = slots.get(time) ?? {
      time,
      hasStats: false,
      hasWeather: false,
      waterPct: null,
      gapPct: null,
      rainfallMm: null,
    };
    slot.hasWeather = true;
    slot.rainfallMm = point.rainfall_mm;
    slots.set(time, slot);
  }

  const rows = [...slots.values()]
    .sort((a, b) => a.time - b.time)
    .map((slot) => ({
      time: formatDateTime(new Date(slot.time)),
      water_pct:
        slot.hasStats && slot.waterPct !== null
          ? formatRawWithUnit(slot.waterPct, '%')
          : i18n.charts.missing,
      gap_pct:
        slot.hasStats && slot.gapPct !== null
          ? formatRawWithUnit(slot.gapPct, '%')
          : i18n.charts.missing,
      rainfall_mm:
        slot.hasWeather && slot.rainfallMm !== null
          ? formatRawWithUnit(slot.rainfallMm, ' mm')
          : i18n.charts.missing,
    }));

  return {
    caption: i18n.charts.evolution.tableCaption,
    columns: [
      { key: 'time', label: i18n.charts.evolution.timeColumn },
      { key: 'water_pct', label: i18n.charts.evolution.waterColumn },
      { key: 'gap_pct', label: i18n.charts.evolution.gapColumn },
      { key: 'rainfall_mm', label: i18n.charts.evolution.rainfallColumn },
    ],
    rows,
  };
}
