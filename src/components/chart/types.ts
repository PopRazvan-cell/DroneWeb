import type { EChartsCoreOption } from 'echarts/core';

export type ChartOption = EChartsCoreOption;

export interface ChartTableColumn {
  key: string;
  label: string;
}

export interface ChartTable {
  caption: string;
  columns: readonly ChartTableColumn[];
  rows: ReadonlyArray<Record<string, string>>;
}
