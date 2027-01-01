import { formatDateTime, formatRawNumber, i18n } from '@/lib/i18n';
import type { TimedPoint } from './types';

export const MS_PER_HOUR = 3_600_000;

export function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

export function parseUtcMillis(value: string): number | null {
  const millis = Date.parse(value);
  return Number.isFinite(millis) ? millis : null;
}

export function sortByRecordedAt<T extends { recorded_at: string }>(
  points: readonly T[],
): Array<TimedPoint<T>> {
  return points
    .map((point) => ({ point, time: parseUtcMillis(point.recorded_at) }))
    .filter((entry): entry is TimedPoint<T> => entry.time !== null)
    .sort((a, b) => a.time - b.time);
}

export function formatRawWithUnit(value: number, unit: string): string {
  return `${formatRawNumber(value)}${unit}`;
}

export function getTooltipEntries(params: unknown): Array<Record<string, unknown>> {
  const entries = Array.isArray(params) ? params : [params];
  return entries.filter(isRecord);
}

function tooltipPair(value: unknown): [unknown, unknown] | null {
  return Array.isArray(value) && value.length >= 2 ? [value[0], value[1]] : null;
}

function tooltipSeriesLine(entry: Record<string, unknown>, units: Record<string, string>): string {
  const name = typeof entry.seriesName === 'string' ? entry.seriesName : '';
  const marker = typeof entry.marker === 'string' ? entry.marker : '';
  const pair = tooltipPair(entry.value);
  const raw = pair ? pair[1] : entry.value;
  if (typeof raw !== 'number' || !Number.isFinite(raw)) {
    return `${marker}${name}: ${i18n.charts.missing}`;
  }
  return `${marker}${name}: ${formatRawWithUnit(raw, units[name] ?? '')}`;
}

export function formatTimeSeriesTooltip(params: unknown, units: Record<string, string>): string {
  const entries = getTooltipEntries(params);
  const first = entries[0];
  if (!first) {
    return '';
  }

  const pair = tooltipPair(first.value);
  const rawTime = pair ? pair[0] : first.axisValue;
  const time =
    typeof rawTime === 'number'
      ? rawTime
      : typeof rawTime === 'string'
        ? parseUtcMillis(rawTime)
        : null;
  const header = time !== null ? formatDateTime(new Date(time)) : '';
  const lines = entries.map((entry) => tooltipSeriesLine(entry, units));

  return [header, ...lines].filter(Boolean).join('<br/>');
}

export function formatValueSeriesTooltip(
  params: unknown,
  units: Record<string, string>,
  formatX: (value: unknown) => string,
): string {
  const entries = getTooltipEntries(params);
  const first = entries[0];
  if (!first) {
    return '';
  }

  const pair = tooltipPair(first.value);
  const rawX = pair ? pair[0] : first.axisValue;
  const header = formatX(rawX);
  const lines = entries.map((entry) => tooltipSeriesLine(entry, units));

  return [header, ...lines].filter(Boolean).join('<br/>');
}
