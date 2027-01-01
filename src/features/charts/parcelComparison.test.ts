import { describe, expect, it } from 'vitest';
import classesFixture from '@/mocks/fixtures/classes.json';
import { parcelComparisonOptions, parcelComparisonTable } from './parcelComparison';

const items = [
  { id: 'p1', name: 'Parcela Est', waterPct: 8.4, gapPct: 1.2 },
  { id: 'p2', name: 'Parcela Nord', waterPct: 3.2, gapPct: 7.5 },
  { id: 'p3', name: 'Parcela Sud', waterPct: null, gapPct: 13.2 },
];

describe('parcelComparison', () => {
  it('construiește bare orizontale pentru toate parcelele, colorate din /meta/classes', () => {
    const option = parcelComparisonOptions({
      items,
      metric: 'water',
      classes: classesFixture,
    });
    const series = option.series as Array<{
      type: string;
      data: Array<number | null>;
      itemStyle: { color: string };
    }>;
    const yAxis = option.yAxis as { type: string; data: string[]; inverse: boolean };

    expect(yAxis.type).toBe('category');
    expect(yAxis.inverse).toBe(true);
    expect(yAxis.data).toEqual(['Parcela Est', 'Parcela Nord', 'Parcela Sud']);
    expect(series[0]?.type).toBe('bar');
    expect(series[0]?.data).toEqual([8.4, 3.2, null]);
    expect(series[0]?.itemStyle.color).toBe(
      classesFixture.find((entry) => entry.class_name === 'water')?.color,
    );
  });

  it('schimbă culoarea și valorile pentru indicatorul goluri', () => {
    const option = parcelComparisonOptions({
      items,
      metric: 'gap',
      classes: classesFixture,
    });
    const series = option.series as Array<{
      data: Array<number | null>;
      itemStyle: { color: string };
    }>;

    expect(series[0]?.data).toEqual([1.2, 7.5, 13.2]);
    expect(series[0]?.itemStyle.color).toBe(
      classesFixture.find((entry) => entry.class_name === 'gap')?.color,
    );
  });

  it('formatează tooltipul și tabelul cu valorile brute din API', () => {
    const option = parcelComparisonOptions({
      items: [{ id: 'p1', name: 'Parcela Est', waterPct: 8.4321, gapPct: 1.2 }],
      metric: 'water',
      classes: classesFixture,
    });
    const tooltip = option.tooltip as { formatter: (params: unknown) => string };
    const html = tooltip.formatter([{ name: 'Parcela Est', value: 8.4321, marker: '■' }]);
    expect(html).toContain('Parcela Est');
    expect(html).toContain('8,4321%');

    const table = parcelComparisonTable({ items, metric: 'water' });
    expect(table.columns.map((column) => column.label)).toEqual(['Parcela', 'Apă (%)']);
    expect(table.rows).toEqual([
      { parcel: 'Parcela Est', value: '8,4%' },
      { parcel: 'Parcela Nord', value: '3,2%' },
      { parcel: 'Parcela Sud', value: '—' },
    ]);
  });
});
