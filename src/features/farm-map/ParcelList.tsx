import { Box, Group, Paper, Table, Text, UnstyledButton } from '@mantine/core';
import { useMemo, useState } from 'react';
import type { MapBounds } from '@/components/map';
import { formatDate, formatHa, formatPct, i18n, LOCALE } from '@/lib/i18n';
import { kpiColor } from './colorScale';
import type { FarmKpiMetric, ParcelListItem } from './types';

type SortKey = 'name' | 'area' | 'kpi' | 'flight';
type SortDirection = 'asc' | 'desc';

interface ParcelListProps {
  items: readonly ParcelListItem[];
  metric: FarmKpiMetric;
  selectedParcelId?: string | null;
  onZoom: (parcelId: string, bounds: MapBounds | null) => void;
}

function metricValue(item: ParcelListItem, metric: FarmKpiMetric): number | null {
  return metric === 'water' ? item.waterPct : item.gapPct;
}

function compareNullable<T>(
  a: T | null,
  b: T | null,
  compare: (left: T, right: T) => number,
  direction: SortDirection,
): number {
  if (a === null && b === null) {
    return 0;
  }
  if (a === null) {
    return 1;
  }
  if (b === null) {
    return -1;
  }
  const result = compare(a, b);
  return direction === 'asc' ? result : -result;
}

export function sortParcelItems(
  items: readonly ParcelListItem[],
  metric: FarmKpiMetric,
  sortKey: SortKey,
  direction: SortDirection,
): ParcelListItem[] {
  return [...items].sort((a, b) => {
    if (sortKey === 'name') {
      const result = a.name.localeCompare(b.name, LOCALE, { sensitivity: 'base' });
      return direction === 'asc' ? result : -result;
    }
    if (sortKey === 'area') {
      const result = a.areaHa - b.areaHa;
      return direction === 'asc' ? result : -result;
    }
    if (sortKey === 'kpi') {
      return compareNullable(
        metricValue(a, metric),
        metricValue(b, metric),
        (left, right) => left - right,
        direction,
      );
    }
    return compareNullable(
      a.lastFlightAt ? new Date(a.lastFlightAt).getTime() : null,
      b.lastFlightAt ? new Date(b.lastFlightAt).getTime() : null,
      (left, right) => left - right,
      direction,
    );
  });
}

export function ParcelList({ items, metric, selectedParcelId, onZoom }: ParcelListProps) {
  const [sort, setSort] = useState<{ key: SortKey; direction: SortDirection }>({
    key: 'name',
    direction: 'asc',
  });

  const sortedItems = useMemo(
    () => sortParcelItems(items, metric, sort.key, sort.direction),
    [items, metric, sort],
  );

  const toggleSort = (key: SortKey): void => {
    setSort((previous) =>
      previous.key === key
        ? { key, direction: previous.direction === 'asc' ? 'desc' : 'asc' }
        : { key, direction: 'asc' },
    );
  };

  const columns: Array<{ key: SortKey; label: string }> = [
    { key: 'name', label: i18n.farmMap.columns.name },
    { key: 'area', label: i18n.farmMap.columns.area },
    { key: 'kpi', label: i18n.farmMap.columns.kpi },
    { key: 'flight', label: i18n.farmMap.columns.lastFlight },
  ];

  return (
    <Paper withBorder radius="md" style={{ overflow: 'hidden' }}>
      <Table.ScrollContainer minWidth={480}>
        <Table striped highlightOnHover withRowBorders>
          <Table.Thead>
            <Table.Tr>
              {columns.map((column) => (
                <Table.Th
                  key={column.key}
                  aria-sort={
                    sort.key === column.key
                      ? sort.direction === 'asc'
                        ? 'ascending'
                        : 'descending'
                      : 'none'
                  }
                >
                  <UnstyledButton
                    onClick={() => toggleSort(column.key)}
                    style={{ fontWeight: 600, fontSize: 'var(--mantine-font-size-sm)' }}
                  >
                    {column.label}
                  </UnstyledButton>
                </Table.Th>
              ))}
            </Table.Tr>
          </Table.Thead>
          <Table.Tbody>
            {sortedItems.map((item) => {
              const value = metricValue(item, metric);
              const selected = selectedParcelId === item.id;

              return (
                <Table.Tr
                  key={item.id}
                  data-testid={`parcel-row-${item.id}`}
                  tabIndex={0}
                  onClick={() => onZoom(item.id, item.bounds)}
                  onKeyDown={(event) => {
                    if (event.key === 'Enter' || event.key === ' ') {
                      event.preventDefault();
                      onZoom(item.id, item.bounds);
                    }
                  }}
                  style={{
                    cursor: item.bounds ? 'pointer' : 'default',
                    backgroundColor: selected ? 'var(--mantine-color-blue-0)' : undefined,
                  }}
                >
                  <Table.Td>
                    <Text size="sm" fw={selected ? 600 : 400}>
                      {item.name}
                    </Text>
                  </Table.Td>
                  <Table.Td>
                    <Text size="sm">{formatHa(item.areaHa)}</Text>
                  </Table.Td>
                  <Table.Td>
                    <Group gap={6} wrap="nowrap">
                      <Box
                        w={10}
                        h={10}
                        style={{
                          flexShrink: 0,
                          borderRadius: '50%',
                          backgroundColor: kpiColor(value),
                        }}
                      />
                      <Text size="sm">
                        {value === null ? i18n.farmMap.noValue : formatPct(value)}
                      </Text>
                    </Group>
                  </Table.Td>
                  <Table.Td>
                    <Text size="sm">
                      {item.lastFlightAt ? formatDate(item.lastFlightAt) : i18n.farmMap.noValue}
                    </Text>
                  </Table.Td>
                </Table.Tr>
              );
            })}
          </Table.Tbody>
        </Table>
      </Table.ScrollContainer>
    </Paper>
  );
}
