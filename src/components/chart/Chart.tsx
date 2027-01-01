import { Box, Paper, Text, VisuallyHidden } from '@mantine/core';
import { useEffect, useId, useRef, useState } from 'react';
import type { EChartsType } from 'echarts/core';
import { i18n } from '@/lib/i18n';
import { createEChartsTheme, type ChartClassColor } from './chartTheme';
import type { ChartOption, ChartTable } from './types';
import { useChartTheme } from './useChartTheme';

export interface ChartProps {
  title: string;
  description: string;
  option: ChartOption;
  table: ChartTable;
  height?: number;
  classes?: readonly ChartClassColor[];
  testId?: string;
}

export function Chart({
  title,
  description,
  option,
  table,
  height = 280,
  classes,
  testId,
}: ChartProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const chartRef = useRef<EChartsType | null>(null);
  const optionRef = useRef(option);
  const [loadError, setLoadError] = useState<unknown>(null);
  const titleId = useId();
  const descriptionId = useId();
  const theme = useChartTheme();

  useEffect(() => {
    optionRef.current = option;
    if (chartRef.current) {
      chartRef.current.setOption(option, { notMerge: true });
    }
  }, [option]);

  useEffect(() => {
    let cancelled = false;
    let instance: EChartsType | null = null;
    let resizeObserver: ResizeObserver | null = null;

    const initialize = async (): Promise<void> => {
      try {
        const { echarts } = await import('./echarts');
        if (cancelled || !containerRef.current) {
          return;
        }

        instance = echarts.init(containerRef.current, createEChartsTheme(classes ?? [], theme));
        if (cancelled) {
          instance.dispose();
          instance = null;
          return;
        }

        chartRef.current = instance;
        instance.setOption(optionRef.current, { notMerge: true });

        if (typeof ResizeObserver !== 'undefined') {
          resizeObserver = new ResizeObserver(() => {
            instance?.resize();
          });
          resizeObserver.observe(containerRef.current);
        }
      } catch (error) {
        if (!cancelled) {
          setLoadError(error);
        }
      }
    };

    void initialize();

    return () => {
      cancelled = true;
      resizeObserver?.disconnect();
      resizeObserver = null;
      if (instance) {
        instance.dispose();
        instance = null;
      }
      chartRef.current = null;
    };
  }, [classes, theme]);

  return (
    <Paper
      component="figure"
      m={0}
      p="md"
      withBorder
      radius="md"
      aria-labelledby={titleId}
      aria-describedby={descriptionId}
      data-testid={testId ?? 'chart'}
    >
      <Text component="figcaption" id={titleId} fw={600} size="sm">
        {title}
      </Text>
      <Text id={descriptionId} size="sm" c="dimmed" mt={4}>
        {description}
      </Text>

      <Box
        ref={containerRef}
        data-testid="chart-canvas"
        aria-hidden="true"
        mt="sm"
        style={{ width: '100%', height, minHeight: 220 }}
      />

      {loadError ? (
        <Text role="alert" size="sm" c="red" mt="xs">
          {i18n.charts.loadError}
        </Text>
      ) : null}

      <VisuallyHidden data-testid="chart-data-table">
        <table>
          <caption>{table.caption}</caption>
          <thead>
            <tr>
              {table.columns.map((column) => (
                <th key={column.key} scope="col">
                  {column.label}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {table.rows.map((row, rowIndex) => (
              <tr key={rowIndex}>
                {table.columns.map((column) => (
                  <td key={column.key}>{row[column.key] ?? ''}</td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </VisuallyHidden>
    </Paper>
  );
}
