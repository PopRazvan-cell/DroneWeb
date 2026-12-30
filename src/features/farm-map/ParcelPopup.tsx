import { Button, CloseButton, Group, Paper, Stack, Text, Title } from '@mantine/core';
import { Link } from 'react-router-dom';
import { formatDate, formatHa, formatPct, i18n } from '@/lib/i18n';
import type { FarmKpiMetric, FarmMapItem } from './types';
import { latestCropName, useParcelCrops } from './useFarmMapData';

interface ParcelPopupProps {
  item: FarmMapItem;
  metric: FarmKpiMetric;
  onClose: () => void;
}

export function ParcelPopup({ item, metric, onClose }: ParcelPopupProps) {
  const cropsQuery = useParcelCrops(item.id);
  const cropName = cropsQuery.data ? latestCropName(cropsQuery.data) : null;
  const metricValue = metric === 'water' ? item.waterPct : item.gapPct;
  const metricLabel = i18n.farmMap.metrics[metric];

  return (
    <Paper
      role="dialog"
      aria-label={i18n.farmMap.popupLabel}
      p="md"
      shadow="md"
      withBorder
      radius="md"
      style={{
        position: 'absolute',
        top: 12,
        left: 12,
        zIndex: 3,
        width: 'min(300px, calc(100% - 24px))',
      }}
    >
      <Group justify="space-between" align="flex-start" wrap="nowrap" gap="xs">
        <Title order={3} size="h5">
          {item.name}
        </Title>
        <CloseButton aria-label={i18n.common.close} onClick={onClose} />
      </Group>

      <Stack gap={4} mt="sm">
        <Text size="sm">
          <strong>{i18n.farmMap.popup.crop}:</strong>{' '}
          {cropsQuery.isPending ? i18n.common.loading : (cropName ?? i18n.farmMap.noValue)}
        </Text>
        <Text size="sm">
          <strong>{i18n.farmMap.popup.area}:</strong> {formatHa(item.areaHa)}
        </Text>
        <Text size="sm">
          <strong>{metricLabel}:</strong>{' '}
          {metricValue === null ? i18n.farmMap.noValue : formatPct(metricValue)}
        </Text>
        <Text size="sm">
          <strong>{i18n.farmMap.popup.lastFlight}:</strong>{' '}
          {item.lastFlightAt ? formatDate(item.lastFlightAt) : i18n.farmMap.noValue}
        </Text>
      </Stack>

      <Button component={Link} to={`/parcels/${item.id}`} fullWidth mt="md" size="sm">
        {i18n.farmMap.openParcel}
      </Button>
    </Paper>
  );
}
