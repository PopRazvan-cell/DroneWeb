import { describe, expect, it } from 'vitest';
import classesFixture from '@/mocks/fixtures/classes.json';
import detectionsFixture from '@/mocks/fixtures/detections.json';
import type { DetectionCollection } from '@/features/parcel-detail/types';
import { zonesFromDetections, zoneHistogramOptions, zoneHistogramTable } from './zoneHistogram';

const latestAnalysisId = '66666666-6666-4666-8666-666666666663';
const detectionCollections = detectionsFixture as unknown as Record<string, DetectionCollection>;

describe('zoneHistogram', () => {
  it('extrage suprafețele din GeoJSON fără să le calculeze', () => {
    const zones = zonesFromDetections(detectionCollections[latestAnalysisId]!);

    expect(zones).toHaveLength(7);
    expect(zones.map((zone) => zone.area_m2)).toEqual([1180.4, 924.8, 860, 640.5, 230, 190, 95]);
  });

  it('construiește histograma pe clase, cu culorile din /meta/classes', () => {
    const zones = zonesFromDetections(detectionCollections[latestAnalysisId]!);
    const option = zoneHistogramOptions({ zones, classes: classesFixture });
    const series = option.series as Array<{
      name: string;
      type: string;
      stack: string;
      itemStyle: { color: string };
      data: number[];
    }>;

    expect(option.xAxis).toMatchObject({ type: 'category' });
    expect(series.map((entry) => entry.name)).toEqual(['water', 'wet_soil', 'weed', 'gap']);
    expect(series.every((entry) => entry.type === 'bar' && entry.stack === 'zones')).toBe(true);
    expect(series.find((entry) => entry.name === 'water')?.itemStyle.color).toBe(
      classesFixture.find((entry) => entry.class_name === 'water')?.color,
    );
    expect(series.find((entry) => entry.name === 'water')?.data.reduce((a, b) => a + b, 0)).toBe(3);
  });

  it('generează tabelul alternativ cu numărătorile pe intervale', () => {
    const zones = zonesFromDetections(detectionCollections[latestAnalysisId]!);
    const table = zoneHistogramTable({ zones, classes: classesFixture });

    expect(table.columns.map((column) => column.label)).toEqual([
      'Interval',
      'water',
      'wet_soil',
      'weed',
      'gap',
    ]);
    expect(table.rows.length).toBeGreaterThan(0);
    expect(table.rows.some((row) => row.class_3 === '1')).toBe(true);
  });
});
