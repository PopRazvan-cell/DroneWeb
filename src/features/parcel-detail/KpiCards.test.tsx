import { screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { i18n } from '@/lib/i18n';
import { renderWithMantine } from '@/test/render';
import { KpiCards } from './KpiCards';
import type { AnalysisSummary } from './types';

const previous: AnalysisSummary = {
  id: 'analysis-2',
  status: 'succeeded',
  water_pct: 10.5,
  water_area_m2: 3706.5,
  water_zones: 7,
  gap_pct: 0.8,
  veg_cover_pct: 61.2,
  weed_pct: 1.9,
};

const latest: AnalysisSummary = {
  id: 'analysis-3',
  status: 'succeeded',
  water_pct: 8.4,
  water_area_m2: 2965.2,
  water_zones: 5,
  gap_pct: 1.2,
  veg_cover_pct: 72.3,
  weed_pct: 1.5,
};

describe('KpiCards', () => {
  it('formatează valorile în românește și diferențele față de zborul anterior', () => {
    renderWithMantine(<KpiCards analysis={latest} previousAnalysis={previous} />);

    expect(screen.getByTestId('kpi-card-water_pct')).toHaveTextContent('8,4%');
    expect(screen.getByTestId('kpi-delta-water_pct')).toHaveTextContent('-2,1 pp');
    expect(screen.getByTestId('kpi-card-water_area_m2')).toHaveTextContent('2.965,2 m²');
    expect(screen.getByTestId('kpi-delta-water_area_m2')).toHaveTextContent('-741,3 m²');
    expect(screen.getByTestId('kpi-card-water_zones')).toHaveTextContent('5');
    expect(screen.getByTestId('kpi-delta-water_zones')).toHaveTextContent('-2');
    expect(screen.getByTestId('kpi-card-gap_pct')).toHaveTextContent('1,2%');
    expect(screen.getByTestId('kpi-delta-gap_pct')).toHaveTextContent('+0,4 pp');
    expect(screen.getByTestId('kpi-card-veg_cover_pct')).toHaveTextContent('72,3%');
    expect(screen.getByTestId('kpi-delta-veg_cover_pct')).toHaveTextContent('+11,1 pp');
    expect(screen.getByTestId('kpi-card-weed_pct')).toHaveTextContent('1,5%');
    expect(screen.getByTestId('kpi-delta-weed_pct')).toHaveTextContent('-0,4 pp');
  });

  it('randează numai cardurile pentru valorile existente', () => {
    renderWithMantine(
      <KpiCards
        analysis={{ ...latest, weed_pct: null, water_zones: null }}
        previousAnalysis={previous}
      />,
    );

    expect(screen.queryByTestId('kpi-card-weed_pct')).not.toBeInTheDocument();
    expect(screen.queryByTestId('kpi-card-water_zones')).not.toBeInTheDocument();
    expect(screen.getByTestId('kpi-card-water_pct')).toBeInTheDocument();
  });

  it('marchează lipsa zborului anterior fără să inventeze o diferență', () => {
    renderWithMantine(<KpiCards analysis={latest} previousAnalysis={null} />);

    expect(screen.getByTestId('kpi-delta-water_pct')).toHaveTextContent(
      i18n.parcelDetail.kpi.noPrevious,
    );
    expect(screen.getByTestId('kpi-delta-water_pct')).not.toHaveTextContent('+');
  });

  it('afișează stare goală fără analiză', () => {
    renderWithMantine(<KpiCards analysis={null} previousAnalysis={previous} status="succeeded" />);

    const empty = screen.getByTestId('kpi-empty');
    expect(empty).toHaveTextContent(i18n.parcelDetail.kpi.emptyTitle);
    expect(empty).toHaveTextContent(i18n.parcelDetail.kpi.emptyDescription);
    expect(screen.queryByTestId(/^kpi-card-/)).not.toBeInTheDocument();
  });

  it('explică starea de procesare când zborul are ortomozaic, dar încă nu are analiză', () => {
    renderWithMantine(<KpiCards analysis={null} previousAnalysis={previous} status="processing" />);

    const empty = screen.getByTestId('kpi-empty');
    expect(empty).toHaveTextContent(i18n.parcelDetail.kpi.processingTitle);
    expect(empty).toHaveTextContent(i18n.parcelDetail.kpi.processingDescription);
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
  });
});
