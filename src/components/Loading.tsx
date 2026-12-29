import { Center, Loader, Stack, Text } from '@mantine/core';
import { i18n } from '@/lib/i18n';

export function Loading({ label = i18n.common.loading }: { label?: string }) {
  return (
    <Center role="status" aria-live="polite" py="xl">
      <Stack align="center" gap="xs">
        <Loader size="md" />
        <Text size="sm" c="dimmed">
          {label}
        </Text>
      </Stack>
    </Center>
  );
}
