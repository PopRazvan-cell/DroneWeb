import { fireEvent, screen, waitFor } from '@testing-library/react';
import { MemoryRouter, useLocation } from 'react-router-dom';
import { describe, expect, it } from 'vitest';
import { renderWithMantine } from '@/test/render';
import { Timeline } from './Timeline';
import type { ParcelTimelineItem } from './types';
import { useParcelViewState } from './useParcelUrlState';

function flightItem(index: number, flownAt: string, waterPct: number): ParcelTimelineItem {
  const parcelId = '22222222-2222-4222-8222-222222222221';
  return {
    flight: {
      id: `flight-${index}`,
      parcel_id: parcelId,
      flown_at: flownAt,
      type: index === 1 ? 'reference_dry' : 'post_rain',
      altitude_m: 80,
      status: 'succeeded',
      notes: null,
      created_at: flownAt,
    },
    orthomosaic_id: `ortho-${index}`,
    analysis_status: 'succeeded',
    analysis: {
      id: `analysis-${index}`,
      status: 'succeeded',
      water_pct: waterPct,
      water_area_m2: 1000 + index,
      water_zones: index,
      gap_pct: 1,
      veg_cover_pct: 70,
      weed_pct: 2,
    },
  };
}

const items = [
  flightItem(1, '2026-05-10T08:00:00Z', 4.2),
  flightItem(2, '2026-05-18T09:00:00Z', 10.5),
  flightItem(3, '2026-05-23T09:00:00Z', 8.4),
];

function LocationProbe() {
  const location = useLocation();
  return <output data-testid="location">{`${location.pathname}${location.search}`}</output>;
}

function Harness() {
  const state = useParcelViewState(items);

  return (
    <>
      <LocationProbe />
      <output data-testid="selected-flight">{state.selectedFlightId ?? ''}</output>
      <output data-testid="selected-ortho">{state.selectedItem?.orthomosaic_id ?? ''}</output>
      <output data-testid="selected-analysis">{state.selectedItem?.analysis?.id ?? ''}</output>
      <output data-testid="visible-layers">{state.visibleLayers.join(',')}</output>
      <Timeline
        items={items}
        selectedFlightId={state.selectedFlightId}
        onSelect={state.selectFlight}
      />
    </>
  );
}

describe('Timeline', () => {
  it('pornește pe ultimul zbor și scrie zborul + straturile în URL', async () => {
    renderWithMantine(
      <MemoryRouter initialEntries={['/parcels/parcel-1']}>
        <Harness />
      </MemoryRouter>,
    );

    await waitFor(() =>
      expect(screen.getByTestId('selected-flight')).toHaveTextContent('flight-3'),
    );
    const location = screen.getByTestId('location').textContent ?? '';
    expect(location).toContain('/parcels/parcel-1?');
    expect(location).toContain('flight=flight-3');
    expect(location).toContain('layers=water%2Coutline');
    expect(screen.getByTestId('selected-ortho')).toHaveTextContent('ortho-3');
    expect(screen.getByTestId('selected-analysis')).toHaveTextContent('analysis-3');
    expect(screen.getByTestId('timeline-flight-flight-3')).toHaveAttribute('aria-pressed', 'true');
  });

  it('selectarea unui zbor actualizează URL-ul și comută sursele/straturile pe analiza lui', async () => {
    renderWithMantine(
      <MemoryRouter initialEntries={['/parcels/parcel-1']}>
        <Harness />
      </MemoryRouter>,
    );

    await waitFor(() =>
      expect(screen.getByTestId('selected-flight')).toHaveTextContent('flight-3'),
    );

    fireEvent.click(screen.getByTestId('timeline-flight-flight-2'));

    await waitFor(() =>
      expect(screen.getByTestId('selected-flight')).toHaveTextContent('flight-2'),
    );
    expect(screen.getByTestId('location')).toHaveTextContent('flight=flight-2');
    expect(screen.getByTestId('location')).toHaveTextContent('layers=water%2Coutline');
    expect(screen.getByTestId('selected-ortho')).toHaveTextContent('ortho-2');
    expect(screen.getByTestId('selected-analysis')).toHaveTextContent('analysis-2');
    expect(screen.getByTestId('timeline-flight-flight-2')).toHaveAttribute('aria-pressed', 'true');
    expect(screen.getByTestId('timeline-flight-flight-3')).toHaveAttribute('aria-pressed', 'false');
  });

  it('un link direct cu flight și layers deschide exact aceeași vedere', async () => {
    renderWithMantine(
      <MemoryRouter initialEntries={['/parcels/parcel-1?flight=flight-1&layers=gap']}>
        <Harness />
      </MemoryRouter>,
    );

    await waitFor(() =>
      expect(screen.getByTestId('selected-flight')).toHaveTextContent('flight-1'),
    );
    expect(screen.getByTestId('selected-ortho')).toHaveTextContent('ortho-1');
    expect(screen.getByTestId('selected-analysis')).toHaveTextContent('analysis-1');
    expect(screen.getByTestId('visible-layers')).toHaveTextContent('gap');
    expect(screen.getByTestId('location')).toHaveTextContent('flight=flight-1');
    expect(screen.getByTestId('location')).toHaveTextContent('layers=gap');

    fireEvent.click(screen.getByTestId('timeline-flight-flight-3'));

    await waitFor(() =>
      expect(screen.getByTestId('selected-flight')).toHaveTextContent('flight-3'),
    );
    expect(screen.getByTestId('selected-analysis')).toHaveTextContent('analysis-3');
    expect(screen.getByTestId('visible-layers')).toHaveTextContent('gap');
  });
});
