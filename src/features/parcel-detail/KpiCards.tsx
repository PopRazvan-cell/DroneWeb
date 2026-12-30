import { Box, Paper, SimpleGrid, Text, Title } from '@mantine/core';
import {
  formatInteger,
  formatM2,
  formatPct,
  formatSignedNumber,
  formatSignedPctPoints,
  i18n,
} from '@/lib/i18n';
import type { AnalysisStatus, AnalysisSummary, KpiKey } from './types';

type KpiKind = 'pct' | 'm2' | 'count';

const KPI_DEFINITIONS: ReadonlyArray<{ key: KpiKey; kind: KpiKind }> = [
  { key: 'water_pct', kind: 'pct' },
  { key: 'water_area_m2', kind: 'm2' },
  { key: 'water_zones', kind: 'count' },
  { key: 'gap_pct', kind: 'pct' },
  { key: 'veg_cover_pct', kind: 'pct' },
  { key: 'weed_pct', kind: 'pct' },
];

function formatValue(value: number, kind: KpiKind): string {
  if (kind === 'pct') {
    return formatPct(value, 1);
  }
  if (kind === 'm2') {
    return formatM2(value, 1);
  }
  return formatInteger(value);
}

function formatDelta(delta: number, kind: KpiKind): string {
  if (kind === 'pct') {
    return formatSignedPctPoints(delta, 1);
  }
  if (kind === 'm2') {
    return `${formatSignedNumber(delta, 1)} m²`;
  }
  return formatSignedNumber(delta, 0);
}

export interface KpiCardsProps {
  analysis: AnalysisSummary | null;
  previousAnalysis: AnalysisSummary | null;
  status?: AnalysisStatus;
}

export function KpiCards({ analysis, previousAnalysis, status = 'succeeded' }: KpiCardsProps) {
  if (!analysis) {
    const isProcessing = status === 'pending' || status === 'processing';
    const isFailed = status === 'failed';
    const title = isProcessing
      ? i18n.parcelDetail.kpi.processingTitle
      : isFailed
        ? i18n.parcelDetail.kpi.failedTitle
        : i18n.parcelDetail.kpi.emptyTitle;
    const description = isProcessing
      ? i18n.parcelDetail.kpi.processingDescription
      : isFailed
        ? i18n.parcelDetail.kpi.failedDescription
        : i18n.parcelDetail.kpi.emptyDescription;

    return (
      <Paper
        component="section"
        aria-label={i18n.parcelDetail.kpi.title}
        p="md"
        withBorder
        radius="md"
        data-testid="kpi-empty"
      >
        <Title order={2} size="h4">
          {title}
        </Title>
        <Text size="sm" c="dimmed" mt={4}>
          {description}
        </Text>
      </Paper>
    );
  }

  return (
    <Box component="section" aria-label={i18n.parcelDetail.kpi.title}>
      <Title order={2} size="h4" mb="sm">
        {i18n.parcelDetail.kpi.title}
      </Title>
      <SimpleGrid cols={{ base: 1, xs: 2, md: 3 }} spacing="sm">
        {KPI_DEFINITIONS.flatMap(({ key, kind }) => {
          const value = analysis[key];
          if (value === null || !Number.isFinite(value)) {
            return [];
          }

          const previousValue = previousAnalysis?.[key] ?? null;
          const delta =
            previousValue !== null && Number.isFinite(previousValue) ? value - previousValue : null;

          return [
            <Paper key={key} p="sm" withBorder radius="md" data-testid={`kpi-card-${key}`}>
              <Text size="xs" c="dimmed" fw={600} tt="uppercase">
                {i18n.parcelDetail.kpi.values[key]}
              </Text>
              <Text size="xl" fw={700} mt={4}>
                {formatValue(value, kind)}
              </Text>
              <Text size="xs" c="dimmed" mt={4} data-testid={`kpi-delta-${key}`}>
                {delta === null
                  ? i18n.parcelDetail.kpi.noPrevious
                  : `${formatDelta(delta, kind)} ${i18n.parcelDetail.kpi.previous}`}
              </Text>
            </Paper>,
          ];
        })}
      </SimpleGrid>
    </Box>
  );
}
