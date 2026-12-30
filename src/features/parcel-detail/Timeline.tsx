import { Box, Group, Paper, Text, Title, UnstyledButton } from '@mantine/core';
import { formatDate, formatPct, i18n } from '@/lib/i18n';
import type { ParcelTimelineItem } from './types';

interface TimelineProps {
  items: readonly ParcelTimelineItem[];
  selectedFlightId: string | null;
  onSelect: (flightId: string) => void;
}

function flightTypeLabel(type: string): string {
  const labels = i18n.parcelDetail.timeline.flightTypes as Record<string, string>;
  return labels[type] ?? type;
}

export function Timeline({ items, selectedFlightId, onSelect }: TimelineProps) {
  return (
    <Paper
      component="section"
      aria-label={i18n.parcelDetail.timeline.label}
      p="md"
      withBorder
      radius="md"
    >
      <Group justify="space-between" align="baseline" mb="sm">
        <Title order={2} size="h4">
          {i18n.parcelDetail.timeline.title}
        </Title>
        <Text size="sm" c="dimmed">
          {items.length} {i18n.parcelDetail.timeline.count}
        </Text>
      </Group>

      <Box style={{ position: 'relative', overflowX: 'auto', paddingBottom: 4 }}>
        <Box
          aria-hidden
          style={{
            position: 'absolute',
            top: 46,
            left: 12,
            right: 12,
            height: 2,
            backgroundColor: 'var(--mantine-color-gray-3)',
          }}
        />
        <Group gap="sm" wrap="nowrap" align="stretch" style={{ position: 'relative' }}>
          {items.map((item) => {
            const selected = item.flight.id === selectedFlightId;
            const waterPct = item.analysis?.water_pct ?? null;

            return (
              <UnstyledButton
                key={item.flight.id}
                data-testid={`timeline-flight-${item.flight.id}`}
                onClick={() => onSelect(item.flight.id)}
                aria-pressed={selected}
                aria-label={`${i18n.parcelDetail.timeline.selectLabel}: ${formatDate(item.flight.flown_at)}`}
                style={{
                  flex: '1 0 150px',
                  minWidth: 150,
                  padding: 10,
                  borderRadius: 'var(--mantine-radius-sm)',
                  textAlign: 'left',
                  border: selected
                    ? '1px solid var(--mantine-color-blue-4)'
                    : '1px solid transparent',
                  backgroundColor: selected ? 'var(--mantine-color-blue-0)' : undefined,
                }}
              >
                <Text size="sm" fw={selected ? 600 : 500}>
                  {formatDate(item.flight.flown_at)}
                </Text>
                <Text size="xs" c="dimmed">
                  {flightTypeLabel(item.flight.type)}
                </Text>
                <Group gap={6} mt="sm" wrap="nowrap">
                  <Box
                    w={10}
                    h={10}
                    style={{
                      flexShrink: 0,
                      borderRadius: '50%',
                      backgroundColor: selected
                        ? 'var(--mantine-color-blue-6)'
                        : 'var(--mantine-color-gray-5)',
                    }}
                  />
                  <Text size="xs" c="dimmed">
                    {waterPct === null
                      ? i18n.parcelDetail.timeline.noAnalysis
                      : `${i18n.farmMap.metrics.water}: ${formatPct(waterPct)}`}
                  </Text>
                </Group>
              </UnstyledButton>
            );
          })}
        </Group>
      </Box>
    </Paper>
  );
}
