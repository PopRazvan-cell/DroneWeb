import { screen, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { renderWithMantine } from '@/test/render';
import { Chart } from './Chart';
import {
  createEChartsTheme,
  getClassColor,
  resolveChartTheme,
  type ChartClassColor,
} from './chartTheme';

const mocks = vi.hoisted(() => {
  const setOption = vi.fn();
  const resize = vi.fn();
  const dispose = vi.fn();
  const instance = { setOption, resize, dispose };
  const init = vi.fn(() => instance);
  return { init, instance, setOption, resize, dispose };
});

vi.mock('./echarts', () => ({
  echarts: {
    init: mocks.init,
  },
}));

const classes: ChartClassColor[] = [
  { code: 3, class_name: 'water', color: '#1E88E5' },
  { code: 6, class_name: 'gap', color: '#E53935' },
];

const option = {
  xAxis: { type: 'category', data: ['A', 'B'] },
  yAxis: { type: 'value' },
  series: [{ type: 'bar', data: [1, 2] }],
};

const table = {
  caption: 'Date test',
  columns: [
    { key: 'label', label: 'Etichetă' },
    { key: 'value', label: 'Valoare' },
  ],
  rows: [{ label: 'A', value: '1,2345' }],
};

beforeEach(() => {
  vi.clearAllMocks();
});

describe('Chart', () => {
  it('apelează dispose() la unmount și inițializează ECharts cu tema comună', async () => {
    const view = renderWithMantine(
      <Chart
        title="Grafic test"
        description="Descriere pentru cititorii de ecran"
        option={option}
        table={table}
        classes={classes}
      />,
    );

    await waitFor(() => expect(mocks.init).toHaveBeenCalledTimes(1));
    expect(mocks.setOption).toHaveBeenCalledWith(option, { notMerge: true });
    expect(mocks.init).toHaveBeenCalledWith(
      expect.any(HTMLDivElement),
      expect.objectContaining({ color: ['#1E88E5', '#E53935'] }),
    );

    view.unmount();

    expect(mocks.dispose).toHaveBeenCalledTimes(1);
  });

  it('actualizează opțiunea fără a recrea instanța', async () => {
    const view = renderWithMantine(
      <Chart
        title="Grafic test"
        description="Descriere"
        option={option}
        table={table}
        classes={classes}
      />,
    );
    await waitFor(() => expect(mocks.init).toHaveBeenCalledTimes(1));
    mocks.setOption.mockClear();

    const nextOption = {
      ...option,
      series: [{ type: 'bar', data: [3, 4] }],
    };
    view.rerender(
      <Chart
        title="Grafic test"
        description="Descriere"
        option={nextOption}
        table={table}
        classes={classes}
      />,
    );

    await waitFor(() =>
      expect(mocks.setOption).toHaveBeenCalledWith(nextOption, { notMerge: true }),
    );
    expect(mocks.init).toHaveBeenCalledTimes(1);
  });

  it('oferă titlu, descriere și tabel de date citit de screen reader', async () => {
    renderWithMantine(
      <Chart
        title="Grafic test"
        description="Descriere pentru cititorii de ecran"
        option={option}
        table={table}
        classes={classes}
      />,
    );

    expect(screen.getByText('Grafic test')).toBeInTheDocument();
    expect(screen.getByText('Descriere pentru cititorii de ecran')).toBeInTheDocument();
    const dataTable = screen.getByRole('table', { name: 'Date test' });
    expect(dataTable).toHaveTextContent('Etichetă');
    expect(dataTable).toHaveTextContent('1,2345');

    await waitFor(() => expect(mocks.init).toHaveBeenCalled());
  });
});

describe('chartTheme', () => {
  it('construiește temă deschisă/întunecată și ia culorile claselor din API', () => {
    const light = resolveChartTheme(false);
    const dark = resolveChartTheme(true);
    const echartsTheme = createEChartsTheme(classes, dark);

    expect(light.dark).toBe(false);
    expect(dark.dark).toBe(true);
    expect(echartsTheme.color).toEqual(['#1E88E5', '#E53935']);
    expect(getClassColor(classes, 'water', '#000000')).toBe('#1E88E5');
    expect(getClassColor(classes, 'missing', light.neutralColor)).toBe(light.neutralColor);
  });
});
