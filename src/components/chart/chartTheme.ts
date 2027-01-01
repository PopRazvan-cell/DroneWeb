export interface ChartClassColor {
  code: number;
  class_name: string;
  color: string | null;
}

export interface ChartTheme {
  dark: boolean;
  fontFamily: string;
  textColor: string;
  mutedTextColor: string;
  axisColor: string;
  splitLineColor: string;
  tooltipBackground: string;
  tooltipBorderColor: string;
  tooltipTextColor: string;
  neutralColor: string;
  rainfallColor: string;
}

const FONT_FAMILY =
  'system-ui, -apple-system, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif';

const LIGHT_THEME: ChartTheme = {
  dark: false,
  fontFamily: FONT_FAMILY,
  textColor: '#212529',
  mutedTextColor: '#495057',
  axisColor: '#868E96',
  splitLineColor: '#E9ECEF',
  tooltipBackground: '#FFFFFF',
  tooltipBorderColor: '#CED4DA',
  tooltipTextColor: '#212529',
  neutralColor: '#4C6EF5',
  rainfallColor: '#339AF0',
};

const DARK_THEME: ChartTheme = {
  dark: true,
  fontFamily: FONT_FAMILY,
  textColor: '#F1F3F5',
  mutedTextColor: '#CED4DA',
  axisColor: '#868E96',
  splitLineColor: '#343A40',
  tooltipBackground: '#25262B',
  tooltipBorderColor: '#495057',
  tooltipTextColor: '#F1F3F5',
  neutralColor: '#74C0FC',
  rainfallColor: '#4DABF7',
};

export function resolveChartTheme(dark = false): ChartTheme {
  return dark ? DARK_THEME : LIGHT_THEME;
}

export function getClassColor(
  classes: readonly ChartClassColor[],
  className: string,
  fallback: string,
): string {
  const found = classes.find((classInfo) => classInfo.class_name === className);
  return found?.color && found.color !== 'transparent' ? found.color : fallback;
}

export function createEChartsTheme(
  classes: readonly ChartClassColor[],
  theme: ChartTheme,
): Record<string, unknown> {
  const classPalette = classes
    .map((classInfo) => classInfo.color)
    .filter(
      (color): color is string =>
        typeof color === 'string' && color.trim() !== '' && color !== 'transparent',
    );

  return {
    color: classPalette.length > 0 ? classPalette : [theme.rainfallColor, theme.neutralColor],
    backgroundColor: 'transparent',
    textStyle: {
      fontFamily: theme.fontFamily,
      color: theme.textColor,
    },
    legend: {
      textStyle: { color: theme.textColor },
    },
    tooltip: {
      backgroundColor: theme.tooltipBackground,
      borderColor: theme.tooltipBorderColor,
      textStyle: { color: theme.tooltipTextColor },
    },
    categoryAxis: {
      axisLine: { lineStyle: { color: theme.axisColor } },
      axisTick: { lineStyle: { color: theme.axisColor } },
      axisLabel: { color: theme.textColor },
      splitLine: { lineStyle: { color: theme.splitLineColor } },
    },
    valueAxis: {
      axisLine: { lineStyle: { color: theme.axisColor } },
      axisTick: { lineStyle: { color: theme.axisColor } },
      axisLabel: { color: theme.textColor },
      splitLine: { lineStyle: { color: theme.splitLineColor } },
    },
    timeAxis: {
      axisLine: { lineStyle: { color: theme.axisColor } },
      axisTick: { lineStyle: { color: theme.axisColor } },
      axisLabel: { color: theme.textColor },
      splitLine: { lineStyle: { color: theme.splitLineColor } },
    },
  };
}
