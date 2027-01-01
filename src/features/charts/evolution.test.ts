import { describe, expect, it } from 'vitest';
import classesFixture from '@/mocks/fixtures/classes.json';
import timelineFixture from '@/mocks/fixtures/parcel-timeline.json';
import weatherFixture from '@/mocks/fixtures/weather.json';
import { evolutionOptions, evolutionTable } from './evolution';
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

function optionSeries(option: ReturnType<typeof evolutionOptions>) {
  return option.series as Array<{
    id: string;
    type: string;
    yAxisIndex: number;
    connectNulls?: boolean;
    data: unknown[];
    lineStyle?: { color?: string };
    itemStyle?: { color?: string };
  }>;
}

describe('evolutionOptions', () => {
  it('sortează seriile după timp și păstrează valorile exacte din fixtures', () => {
    const option = evolutionOptions({
      stats: [...fixtureStats].reverse(),
      weather: [...fixtureWeather].reverse(),
      classes: classesFixture,
    });
    const series = optionSeries(option);
    const water = series.find((entry) => entry.id === 'water_pct');
    const gap = series.find((entry) => entry.id === 'gap_pct');
    const rain = series.find((entry) => entry.id === 'rainfall_mm');

    expect(option.xAxis).toMatchObject({ type: 'time' });
    expect(water?.type).toBe('line');
    expect(gap?.type).toBe('line');
    expect(water?.data).toEqual([
      [Date.parse('2026-05-10T08:00:00Z'), 4.2],
      [Date.parse('2026-05-18T09:00:00Z'), 10.5],
      [Date.parse('2026-05-23T09:00:00Z'), 8.4],
    ]);
    expect(gap?.data).toEqual([
      [Date.parse('2026-05-10T08:00:00Z'), 2.6],
      [Date.parse('2026-05-18T09:00:00Z'), 0.8],
      [Date.parse('2026-05-23T09:00:00Z'), 1.2],
    ]);
    expect(rain?.data).toEqual([
      [Date.parse('2026-05-12T09:00:00Z'), 3.4],
      [Date.parse('2026-05-17T09:00:00Z'), 22.8],
      [Date.parse('2026-05-20T09:00:00Z'), 14.6],
    ]);
  });

  it('pune precipitațiile pe axa secundară și folosește culorile claselor', () => {
    const option = evolutionOptions({
      stats: fixtureStats,
      weather: fixtureWeather,
      classes: classesFixture,
    });
    const series = optionSeries(option);
    const yAxes = option.yAxis as Array<{ position?: string }>;
    const water = series.find((entry) => entry.id === 'water_pct');
    const gap = series.find((entry) => entry.id === 'gap_pct');
    const rain = series.find((entry) => entry.id === 'rainfall_mm');
    const waterClass = classesFixture.find((entry) => entry.class_name === 'water');
    const gapClass = classesFixture.find((entry) => entry.class_name === 'gap');

    expect(yAxes).toHaveLength(2);
    expect(yAxes[1]?.position).toBe('right');
    expect(water?.yAxisIndex).toBe(0);
    expect(gap?.yAxisIndex).toBe(0);
    expect(rain?.type).toBe('bar');
    expect(rain?.yAxisIndex).toBe(1);
    expect(water?.lineStyle?.color).toBe(waterClass?.color);
    expect(gap?.lineStyle?.color).toBe(gapClass?.color);
  });

  it('nu unește punctele lipsă cu linie', () => {
    const stats: ParcelStatPoint[] = [
      {
        flight_id: 'f1',
        recorded_at: '2026-05-10T08:00:00Z',
        flight_type: 'reference_dry',
        water_pct: 4.2,
        gap_pct: 2.6,
      },
      {
        flight_id: 'f2',
        recorded_at: '2026-05-18T09:00:00Z',
        flight_type: 'post_rain',
        water_pct: null,
        gap_pct: null,
      },
      {
        flight_id: 'f3',
        recorded_at: '2026-05-23T09:00:00Z',
        flight_type: 'post_rain',
        water_pct: 8.4,
        gap_pct: 1.2,
      },
    ];
    const option = evolutionOptions({ stats, weather: [], classes: classesFixture });
    const series = optionSeries(option);
    const water = series.find((entry) => entry.id === 'water_pct');
    const gap = series.find((entry) => entry.id === 'gap_pct');

    expect(water?.connectNulls).toBe(false);
    expect(gap?.connectNulls).toBe(false);
    expect(water?.data[1]).toEqual([Date.parse('2026-05-18T09:00:00Z'), null]);
    expect(gap?.data[1]).toEqual([Date.parse('2026-05-18T09:00:00Z'), null]);
  });

  it('formatează tooltipul cu valorile brute din API, fără rotunjire ascunsă', () => {
    const option = evolutionOptions({
      stats: fixtureStats,
      weather: fixtureWeather,
      classes: classesFixture,
    });
    const tooltip = option.tooltip as { formatter: (params: unknown) => string };
    const time = Date.parse('2026-05-23T09:00:00Z');
    const html = tooltip.formatter([
      {
        seriesName: 'Apă (%)',
        value: [time, 8.4321],
        marker: '●',
      },
      {
        seriesName: 'Goluri (%)',
        value: [time, 1.23456],
        marker: '●',
      },
      {
        seriesName: 'Precipitații (mm)',
        value: [time, 14.6],
        marker: '●',
      },
    ]);

    expect(html).toContain('23.05.2026');
    expect(html).toContain('12:00');
    expect(html).toContain('8,4321%');
    expect(html).toContain('1,23456%');
    expect(html).toContain('14,6 mm');
    expect(html).not.toContain('8,4%');
  });

  it('construiește tabelul alternativ sortat, cu valorile din fixtures', () => {
    const table = evolutionTable({ stats: fixtureStats, weather: fixtureWeather });

    expect(table.caption).toBeTruthy();
    expect(table.rows).toHaveLength(3 + fixtureWeather.length);
    expect(table.rows.map((row) => row.rainfall_mm)).toContain('22,8 mm');
    expect(table.rows.map((row) => row.water_pct)).toContain('8,4%');
    expect(table.rows.map((row) => row.water_pct)).toContain('10,5%');
    expect(table.rows[0]?.time).toContain('10.05.2026');
  });
});
