import { Box, Group, Paper, Stack, Text } from '@mantine/core';
import { i18n } from '@/lib/i18n';
import { KPI_COLOR_BUCKETS, NO_ANALYSIS_COLOR } from './colorScale';

export function KpiLegend() {
  return (
    <Paper
      component="section"
      aria-label={i18n.farmMap.legendLabel}
      p="xs"
      withBorder
      radius="sm"
      shadow="sm"
    >
      <Stack gap={4}>
        {KPI_COLOR_BUCKETS.map((bucket) => (
          <Group key={bucket.key} gap={6} wrap="nowrap">
            <Box
              w={12}
              h={12}
              style={{ flexShrink: 0, borderRadius: 2, backgroundColor: bucket.color }}
            />
            <Text size="xs">{i18n.farmMap.buckets[bucket.key]}</Text>
          </Group>
        ))}
        <Group gap={6} wrap="nowrap">
          <Box
            w={12}
            h={12}
            style={{ flexShrink: 0, borderRadius: 2, backgroundColor: NO_ANALYSIS_COLOR }}
          />
          <Text size="xs">{i18n.farmMap.buckets.noAnalysis}</Text>
        </Group>
      </Stack>
    </Paper>
  );
}
