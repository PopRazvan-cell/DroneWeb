import { Box, Group, Paper, Stack, Text } from '@mantine/core';
import { ErrorState } from '@/components/ErrorState';
import { Loading } from '@/components/Loading';
import { i18n } from '@/lib/i18n';
import { useClasses } from '@/lib/useClasses';

interface ClassLegendProps {
  visibleCodes?: readonly number[];
}

export function ClassLegend({ visibleCodes }: ClassLegendProps) {
  const classesQuery = useClasses();

  if (classesQuery.isPending) {
    return <Loading label={i18n.map.legendLoading} />;
  }

  if (classesQuery.isError) {
    return <ErrorState error={classesQuery.error} />;
  }

  const classes = classesQuery.data.filter((classInfo) =>
    visibleCodes
      ? visibleCodes.includes(classInfo.code)
      : classInfo.color !== null && classInfo.color !== 'transparent',
  );

  if (classes.length === 0) {
    return <Text size="sm">{i18n.map.legendEmpty}</Text>;
  }

  return (
    <Paper
      component="section"
      aria-label={i18n.map.legendLabel}
      p="sm"
      withBorder
      radius="sm"
      shadow="sm"
    >
      <Stack gap={6}>
        {classes.map((classInfo) => (
          <Group key={classInfo.code} gap="xs" wrap="nowrap">
            <Box
              data-testid={`class-swatch-${classInfo.code}`}
              w={14}
              h={14}
              style={{
                flexShrink: 0,
                borderRadius: 3,
                border: '1px solid var(--mantine-color-gray-4)',
                backgroundColor: classInfo.color ?? 'transparent',
              }}
            />
            <Text size="sm">{classInfo.class_name}</Text>
          </Group>
        ))}
      </Stack>
    </Paper>
  );
}
