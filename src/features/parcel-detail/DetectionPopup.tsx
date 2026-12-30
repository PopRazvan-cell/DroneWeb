import { CloseButton, Group, Paper, Stack, Text, Title } from '@mantine/core';
import { formatM2, formatPct, i18n } from '@/lib/i18n';
import type { SelectedDetection } from './types';

interface DetectionPopupProps {
  detection: SelectedDetection;
  className: string;
  onClose: () => void;
}

export function DetectionPopup({ detection, className, onClose }: DetectionPopupProps) {
  return (
    <Paper
      role="dialog"
      aria-label={i18n.parcelDetail.popup.label}
      p="md"
      shadow="md"
      withBorder
      radius="md"
      style={{
        position: 'absolute',
        top: 12,
        left: 12,
        zIndex: 4,
        width: 'min(280px, calc(100% - 24px))',
      }}
    >
      <Group justify="space-between" align="flex-start" wrap="nowrap" gap="xs">
        <Title order={3} size="h5">
          {i18n.parcelDetail.popup.label}
        </Title>
        <CloseButton aria-label={i18n.common.close} onClick={onClose} />
      </Group>

      <Stack gap={4} mt="sm">
        <Text size="sm">
          <strong>{i18n.parcelDetail.popup.className}:</strong> {className}
        </Text>
        <Text size="sm">
          <strong>{i18n.parcelDetail.popup.area}:</strong> {formatM2(detection.areaM2, 1)}
        </Text>
        <Text size="sm">
          <strong>{i18n.parcelDetail.popup.confidence}:</strong>{' '}
          {formatPct(detection.confidence * 100, 0)}
        </Text>
      </Stack>
    </Paper>
  );
}
