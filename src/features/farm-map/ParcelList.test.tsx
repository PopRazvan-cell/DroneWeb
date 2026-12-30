import { fireEvent, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { i18n } from '@/lib/i18n';
import { renderWithMantine } from '@/test/render';
import { ParcelList } from './ParcelList';
import type { ParcelListItem } from './types';

const items: ParcelListItem[] = [
  {
    id: 'parcel-est',
    name: 'Parcela Est (apă)',
    areaHa: 3.53,
    waterPct: 8.4,
    gapPct: 1.2,
    lastFlightAt: '2026-05-23T09:00:00Z',
    bounds: [
      [27.101, 44.55],
      [27.103, 44.552],
    ],
  },
  {
    id: 'parcel-nord',
    name: 'Parcela Nord (porumb)',
    areaHa: 2.65,
    waterPct: 3.2,
    gapPct: 7.5,
    lastFlightAt: '2026-05-18T09:00:00Z',
    bounds: [
      [27.0995, 44.5525],
      [27.101, 44.5545],
    ],
  },
  {
    id: 'parcel-sud',
    name: 'Parcela Sud (grâu)',
    areaHa: 2.98,
    waterPct: 0.8,
    gapPct: 13.2,
    lastFlightAt: null,
    bounds: [
      [27.0995, 44.5475],
      [27.102, 44.549],
    ],
  },
];

function rowIds(): string[] {
  return screen.getAllByTestId(/^parcel-row-/).map((row) => row.getAttribute('data-testid') ?? '');
}

function clickHeader(label: string): void {
  fireEvent.click(screen.getByRole('button', { name: label }));
}

describe('ParcelList', () => {
  it('sortează după fiecare coloană, cu valorile lipsă la final', () => {
    renderWithMantine(<ParcelList items={items} metric="water" onZoom={vi.fn()} />);

    expect(rowIds()).toEqual([
      'parcel-row-parcel-est',
      'parcel-row-parcel-nord',
      'parcel-row-parcel-sud',
    ]);

    clickHeader(i18n.farmMap.columns.name);
    expect(rowIds()).toEqual([
      'parcel-row-parcel-sud',
      'parcel-row-parcel-nord',
      'parcel-row-parcel-est',
    ]);

    clickHeader(i18n.farmMap.columns.area);
    expect(rowIds()).toEqual([
      'parcel-row-parcel-nord',
      'parcel-row-parcel-sud',
      'parcel-row-parcel-est',
    ]);
    clickHeader(i18n.farmMap.columns.area);
    expect(rowIds()).toEqual([
      'parcel-row-parcel-est',
      'parcel-row-parcel-sud',
      'parcel-row-parcel-nord',
    ]);

    clickHeader(i18n.farmMap.columns.kpi);
    expect(rowIds()).toEqual([
      'parcel-row-parcel-sud',
      'parcel-row-parcel-nord',
      'parcel-row-parcel-est',
    ]);
    clickHeader(i18n.farmMap.columns.kpi);
    expect(rowIds()).toEqual([
      'parcel-row-parcel-est',
      'parcel-row-parcel-nord',
      'parcel-row-parcel-sud',
    ]);

    clickHeader(i18n.farmMap.columns.lastFlight);
    expect(rowIds()).toEqual([
      'parcel-row-parcel-nord',
      'parcel-row-parcel-est',
      'parcel-row-parcel-sud',
    ]);
    clickHeader(i18n.farmMap.columns.lastFlight);
    expect(rowIds()).toEqual([
      'parcel-row-parcel-est',
      'parcel-row-parcel-nord',
      'parcel-row-parcel-sud',
    ]);
  });

  it('sortează KPI după indicatorul activ', () => {
    renderWithMantine(<ParcelList items={items} metric="gap" onZoom={vi.fn()} />);

    clickHeader(i18n.farmMap.columns.kpi);
    expect(rowIds()).toEqual([
      'parcel-row-parcel-est',
      'parcel-row-parcel-nord',
      'parcel-row-parcel-sud',
    ]);
  });

  it('apelează callback-ul de zoom cu bounding box-ul parcelei', () => {
    const onZoom = vi.fn();
    renderWithMantine(<ParcelList items={items} metric="water" onZoom={onZoom} />);

    fireEvent.click(screen.getByTestId('parcel-row-parcel-est'));

    expect(onZoom).toHaveBeenCalledWith('parcel-est', [
      [27.101, 44.55],
      [27.103, 44.552],
    ]);
  });

  it('afișează valorile din fixture-uri cu formatare românească', () => {
    renderWithMantine(<ParcelList items={items} metric="water" onZoom={vi.fn()} />);

    const estRow = screen.getByTestId('parcel-row-parcel-est');
    expect(estRow).toHaveTextContent('3,53 ha');
    expect(estRow).toHaveTextContent('8,4%');
    expect(estRow).toHaveTextContent('23.05.2026');

    const sudRow = screen.getByTestId('parcel-row-parcel-sud');
    expect(sudRow).toHaveTextContent('—');
  });
});
