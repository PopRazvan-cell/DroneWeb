import { screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { resolveChartTheme } from '@/components/chart';
import classesFixture from '@/mocks/fixtures/classes.json';
import timelineFixture from '@/mocks/fixtures/parcel-timeline.json';
import weatherFixture from '@/mocks/fixtures/weather.json';
import { renderWithMantine } from '@/test/render';
import { ParcelCharts } from './ParcelCharts';
import { ParcelComparisonChart } from './ParcelComparisonChart';
import type { ParcelStatPoint, WeatherPoint } from './types';

vi.mock('@/components/chart', async (importOriginal) => {
  const actual = await importOriginal<typeof import('@/components/chart')>();
  return {
    ...actual,
    Chart: ({
      testId,
      title,
      table,
    }: {
      testId?: string;
      title: string;
      table: { rows: Array<Record<string, string>> };
    }) => (
      <div data-testid={testId}>
        <span>{title}</span>
        <output data-testid={`${testId}-rows`}>{JSON.stringify(table.rows)}</output>
      </div>
    ),
  };
});

interface TimelineJsonItem {
  flight: { id: string; flown_at: string; type: string };
  analysis: { water_pct: number | null; gap_pct: number | null } | null;
}

const stats: ParcelStatPoint[] = (timelineFixture[0]!.items as unknown as TimelineJsonItem[]).map(
  (item) => ({
    flight_id: item.flight.id,
    recorded_at: item.flight.flown_at,
    flight_type: item.flight.type,
    water_pct: item.analysis?.water_pct ?? null,
    gap_pct: item.analysis?.gap_pct ?? null,
  }),
);
const weather = weatherFixture.items as WeatherPoint[];
const theme = resolveChartTheme(false);

describe('componentele de grafice', () => {
  it('ParcelCharts randează evoluția și curba de retragere cu tabele alternative', () => {
    renderWithMantine(
      <ParcelCharts stats={stats} weather={weather} classes={classesFixture} theme={theme} />,
    );

    expect(screen.getByTestId('chart-parcel-evolution')).toBeInTheDocument();
    expect(screen.getByTestId('chart-parcel-retreat')).toBeInTheDocument();
    expect(screen.getByText('Evoluție în timp')).toBeInTheDocument();
    expect(screen.getByText('Curba de retragere după ploaie')).toBeInTheDocument();
    expect(screen.getByTestId('chart-parcel-evolution-rows')).toHaveTextContent('8,4%');
    expect(screen.getByTestId('chart-parcel-evolution-rows')).toHaveTextContent('22,8 mm');
    expect(screen.getByTestId('chart-parcel-retreat-rows')).toHaveTextContent('24 h');
    expect(screen.getByTestId('chart-parcel-retreat-rows')).toHaveTextContent('72 h');
  });

  it('ParcelComparisonChart transmite parcela selectată și indicatorul activ', () => {
    renderWithMantine(
      <ParcelComparisonChart
        items={[
          { id: 'p1', name: 'Parcela Est (apă)', waterPct: 8.4, gapPct: 1.2 },
          { id: 'p2', name: 'Parcela Nord (porumb)', waterPct: 3.2, gapPct: 7.5 },
        ]}
        metric="gap"
        classes={classesFixture}
        theme={theme}
      />,
    );

    expect(screen.getByTestId('chart-farm-parcel-comparison')).toBeInTheDocument();
    expect(screen.getByText('Comparație parcele')).toBeInTheDocument();
    expect(screen.getByTestId('chart-farm-parcel-comparison-rows')).toHaveTextContent('7,5%');
    expect(screen.getByTestId('chart-farm-parcel-comparison-rows')).toHaveTextContent('1,2%');
  });
});
