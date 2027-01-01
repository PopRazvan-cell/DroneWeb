import { describe, expect, it } from 'vitest';
import classesFixture from '@/mocks/fixtures/classes.json';
import timelineFixture from '@/mocks/fixtures/parcel-timeline.json';
import weatherFixture from '@/mocks/fixtures/weather.json';
import {
  hoursSinceLastRain,
  retreatCurveOptions,
  retreatCurvePoints,
  retreatCurveTable,
} from './retreatCurve';
import type { ParcelStatPoint, WeatherPoint } from './types';

interface TimelineJsonItem {
  flight: { id: string; flown_at: string; type: string };
  analysis: { water_pct: number | null; gap_pct: number | null } | null;
}

const timelineItems = timelineFixture[0]!.items as unknown as TimelineJsonItem[];
const fixtureStats: ParcelStatPoint[] = timelineItems.map((item) => ({
  flight_id: item.flight.id,
  recorded_at: item.flight.flown_at,
  flight_type: item.flight.type,
  water_pct: item.analysis?.water_pct ?? null,
  gap_pct: item.analysis?.gap_pct ?? null,
}));
const fixtureWeather = weatherFixture.items as WeatherPoint[];

describe('retreatCurve', () => {
  it('calculează în UTC orele de la ultima ploaie din fixtures (24/48/72 h)', () => {
    expect(hoursSinceLastRain('2026-05-18T09:00:00Z', fixtureWeather)).toBe(24);
    expect(hoursSinceLastRain('2026-05-22T09:00:00Z', fixtureWeather)).toBe(48);
    expect(hoursSinceLastRain('2026-05-23T09:00:00Z', fixtureWeather)).toBe(72);
    expect(hoursSinceLastRain('2026-05-10T08:00:00Z', fixtureWeather)).toBeNull();
  });

  it('ignoră ploile de după zbor și valorile nule', () => {
    const weather: WeatherPoint[] = [
      { recorded_at: '2026-05-17T09:00:00Z', rainfall_mm: 10 },
      { recorded_at: '2026-05-19T09:00:00Z', rainfall_mm: 25 },
      { recorded_at: '2026-05-17T12:00:00Z', rainfall_mm: null },
    ];

    expect(hoursSinceLastRain('2026-05-18T09:00:00Z', weather)).toBe(24);
  });

  it('păstrează doar zborurile post-ploaie, sortate după orele de la ploaie', () => {
    const withSynthetic48h: ParcelStatPoint[] = [
      ...fixtureStats,
      {
        flight_id: 'synthetic-48h',
        recorded_at: '2026-05-22T09:00:00Z',
        flight_type: 'post_rain',
        water_pct: 9.1,
        gap_pct: 0.9,
      },
    ];
    const points = retreatCurvePoints(withSynthetic48h, fixtureWeather);

    expect(points.map((point) => point.hoursSinceRain)).toEqual([24, 48, 72]);
    expect(points.map((point) => point.waterPct)).toEqual([10.5, 9.1, 8.4]);
    expect(points.every((point) => point.flightId !== timelineItems[0]?.flight.id)).toBe(true);
  });

  it('construiește opțiunile cu axa X în ore și culoarea apei din /meta/classes', () => {
    const option = retreatCurveOptions({
      stats: fixtureStats,
      weather: fixtureWeather,
      classes: classesFixture,
    });
    const series = option.series as Array<{
      id: string;
      type: string;
      connectNulls?: boolean;
      itemStyle?: { color?: string };
      data: number[][];
    }>;
    const waterSeries = series.find((entry) => entry.id === 'retreat_water_pct');
    const waterClass = classesFixture.find((entry) => entry.class_name === 'water');

    expect(option.xAxis).toMatchObject({ type: 'value', min: 0 });
    expect(waterSeries?.type).toBe('line');
    expect(waterSeries?.connectNulls).toBe(false);
    expect(waterSeries?.data).toEqual([
      [24, 10.5],
      [72, 8.4],
    ]);
    expect(waterSeries?.itemStyle?.color).toBe(waterClass?.color);
  });

  it('formatează tooltipul cu orele și valorile brute', () => {
    const option = retreatCurveOptions({
      stats: fixtureStats,
      weather: fixtureWeather,
      classes: classesFixture,
    });
    const tooltip = option.tooltip as { formatter: (params: unknown) => string };
    const html = tooltip.formatter([
      {
        seriesName: 'Apă (%)',
        value: [24, 10.4567],
        marker: '●',
      },
    ]);

    expect(html).toContain('24 h');
    expect(html).toContain('10,4567%');
  });

  it('construiește tabelul alternativ cu valorile din fixtures', () => {
    const table = retreatCurveTable({
      stats: fixtureStats,
      weather: fixtureWeather,
      classes: classesFixture,
    });

    expect(table.rows).toEqual([
      { hours: '24 h', water_pct: '10,5%' },
      { hours: '72 h', water_pct: '8,4%' },
    ]);
  });
});
