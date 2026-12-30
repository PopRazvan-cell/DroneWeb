import { expect, test, type Page } from '@playwright/test';
import { i18n } from '../src/lib/i18n';

const FARM_ID = '11111111-1111-4111-8111-111111111111';
const EST_ID = '22222222-2222-4222-8222-222222222221';
const NORD_ID = '22222222-2222-4222-8222-222222222222';
const SUD_ID = '22222222-2222-4222-8222-222222222223';

interface ParcelFeatureInfo {
  id: string;
  color: string;
}

async function waitForRenderedParcels(page: Page): Promise<void> {
  await page.waitForFunction(() => {
    const map = (
      window as unknown as {
        __agridroneFarmMap?: {
          queryRenderedFeatures: (options: { layers: string[] }) => unknown[];
        };
      }
    ).__agridroneFarmMap;

    if (!map) {
      return false;
    }

    try {
      return map.queryRenderedFeatures({ layers: ['farm-parcels-fill'] }).length >= 3;
    } catch {
      return false;
    }
  });
}

async function getParcelColors(page: Page): Promise<ParcelFeatureInfo[]> {
  return page.evaluate(() => {
    const map = (
      window as unknown as {
        __agridroneFarmMap?: {
          getSource: (id: string) => {
            serialize: () => {
              data: {
                features?: Array<{
                  properties?: { parcel_id?: string; fill_color?: string };
                }>;
              };
            };
          };
        };
      }
    ).__agridroneFarmMap;

    if (!map) {
      throw new Error('Harta nu este disponibilă.');
    }

    const source = map.getSource('farm-parcels-fill-source');
    const data = source.serialize().data;

    return (data.features ?? []).map((feature) => ({
      id: feature.properties?.parcel_id ?? '',
      color: feature.properties?.fill_color ?? '',
    }));
  });
}

function colorMap(features: ParcelFeatureInfo[]): Record<string, string> {
  return Object.fromEntries(features.map((feature) => [feature.id, feature.color]));
}

test('harta fermei afișează 3 parcele colorate, popup KPI și comutatorul apă/goluri', async ({
  page,
}) => {
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));
  page.on('console', (message) => {
    if (message.type() === 'error') {
      errors.push(message.text());
    }
  });

  await page.goto(`/farms/${FARM_ID}/map`);

  await expect(
    page.getByRole('heading', { level: 1, name: i18n.pages.farmMap.title }),
  ).toBeVisible();
  await page.locator('[data-testid="map-view"][data-map-ready="true"]').waitFor();
  await waitForRenderedParcels(page);

  const waterColors = colorMap(await getParcelColors(page));
  expect(waterColors).toEqual({
    [EST_ID]: '#EF6C00',
    [NORD_ID]: '#F9A825',
    [SUD_ID]: '#2E7D32',
  });

  const estRow = page.getByTestId(`parcel-row-${EST_ID}`);
  await expect(estRow).toContainText('Parcela Est (apă)');
  await expect(estRow).toContainText('3,53 ha');
  await expect(estRow).toContainText('8,4%');
  await expect(estRow).toContainText('23.05.2026');

  const mapBox = await page.locator('[data-testid="map-view"]').boundingBox();
  expect(mapBox).not.toBeNull();

  const parcelPoint = await page.evaluate(() => {
    const map = (
      window as unknown as {
        __agridroneFarmMap?: {
          project: (coordinates: [number, number]) => { x: number; y: number };
        };
      }
    ).__agridroneFarmMap;

    if (!map) {
      throw new Error('Harta nu este disponibilă.');
    }

    return map.project([27.102, 44.551]);
  });

  await page.mouse.click(mapBox!.x + parcelPoint.x, mapBox!.y + parcelPoint.y);

  const dialog = page.getByRole('dialog', { name: i18n.farmMap.popupLabel });
  await expect(dialog).toBeVisible();
  await expect(dialog).toContainText('Parcela Est (apă)');
  await expect(dialog).toContainText('sunflower');
  await expect(dialog).toContainText('3,53 ha');
  await expect(dialog).toContainText('8,4%');
  await expect(dialog).toContainText('23.05.2026');

  await page.getByText(i18n.farmMap.metrics.gap, { exact: true }).click();

  await expect
    .poll(async () => colorMap(await getParcelColors(page)))
    .toEqual({
      [EST_ID]: '#2E7D32',
      [NORD_ID]: '#EF6C00',
      [SUD_ID]: '#C62828',
    });
  await expect(dialog).toContainText('1,2%');

  await dialog.getByRole('link', { name: i18n.farmMap.openParcel }).click();
  await expect(page).toHaveURL(new RegExp(`/parcels/${EST_ID}$`));
  await expect(
    page.getByRole('heading', { level: 1, name: i18n.pages.parcelDetail.title }),
  ).toBeVisible();

  expect(errors).toEqual([]);
});
