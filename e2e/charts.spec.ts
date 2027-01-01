import { expect, test } from '@playwright/test';
import { i18n } from '../src/lib/i18n';

const FARM_ID = '11111111-1111-4111-8111-111111111111';
const PARCEL_ID = '22222222-2222-4222-8222-222222222221';

test('graficele afișează datele din fixtures, au canvas ECharts și tabele alternative', async ({
  page,
}) => {
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));
  page.on('console', (message) => {
    if (message.type() === 'error') {
      errors.push(message.text());
    }
  });

  await page.goto(`/parcels/${PARCEL_ID}`);

  const evolution = page.getByTestId('chart-parcel-evolution');
  const retreat = page.getByTestId('chart-parcel-retreat');

  await expect(evolution).toBeVisible();
  await expect(retreat).toBeVisible();
  await expect(evolution).toContainText(i18n.charts.evolution.title);
  await expect(retreat).toContainText(i18n.charts.retreat.title);
  await expect(evolution.locator('canvas').first()).toBeVisible();
  await expect(retreat.locator('canvas').first()).toBeVisible();

  const evolutionData = evolution.getByTestId('chart-data-table');
  await expect(evolutionData).toContainText('8,4%');
  await expect(evolutionData).toContainText('10,5%');
  await expect(evolutionData).toContainText('22,8 mm');
  await expect(evolutionData).toContainText('14,6 mm');

  const retreatData = retreat.getByTestId('chart-data-table');
  await expect(retreatData).toContainText('24 h');
  await expect(retreatData).toContainText('72 h');
  await expect(retreatData).toContainText('10,5%');

  await page.goto(`/farms/${FARM_ID}/map`);

  const comparison = page.getByTestId('chart-farm-parcel-comparison');
  await expect(comparison).toBeVisible();
  await expect(comparison.locator('canvas').first()).toBeVisible();
  const comparisonData = comparison.getByTestId('chart-data-table');
  await expect(comparisonData).toContainText('Parcela Est (apă)');
  await expect(comparisonData).toContainText('8,4%');
  await expect(comparisonData).toContainText('3,2%');
  await expect(comparisonData).toContainText('0,8%');

  await page.getByText(i18n.farmMap.metrics.gap, { exact: true }).click();
  await expect(comparisonData).toContainText('13,2%');
  await expect(comparisonData).toContainText('7,5%');
  await expect(comparisonData).toContainText('1,2%');

  expect(errors).toEqual([]);
});
