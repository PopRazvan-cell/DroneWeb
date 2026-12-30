import { expect, test, type Page } from '@playwright/test';
import { i18n } from '../src/lib/i18n';

const PARCEL_ID = '22222222-2222-4222-8222-222222222221';
const FLIGHT_1 = '33333333-3333-4333-8333-333333333331';
const FLIGHT_2 = '33333333-3333-4333-8333-333333333332';
const FLIGHT_3 = '33333333-3333-4333-8333-333333333333';
const ORTHO_2 = '55555555-5555-4555-8555-555555555552';
const ORTHO_3 = '55555555-5555-4555-8555-555555555553';

interface RequestLog {
  url: string;
  status: number;
}

function searchParam(page: Page, name: string): string | null {
  return new URL(page.url()).searchParams.get(name);
}

async function waitForParcelMap(page: Page): Promise<void> {
  await page.locator('[data-testid="map-view"][data-map-ready="true"]').waitFor();
  await page.waitForFunction(() => {
    const map = (
      window as unknown as {
        __agridroneParcelMap?: unknown;
      }
    ).__agridroneParcelMap;
    return Boolean(map);
  });
}

async function waitForWaterLayer(page: Page): Promise<void> {
  await page.waitForFunction(() => {
    const map = (
      window as unknown as {
        __agridroneParcelMap?: {
          getLayer: (id: string) => unknown;
          queryRenderedFeatures: (options: { layers: string[] }) => unknown[];
        };
      }
    ).__agridroneParcelMap;

    if (!map || !map.getLayer('parcel-layer-water')) {
      return false;
    }

    try {
      return map.queryRenderedFeatures({ layers: ['parcel-layer-water'] }).length > 0;
    } catch {
      return false;
    }
  });
}

test('detaliul parcelei încarcă ortomozaicul pe tile-uri, stratul de apă, KPI-urile și bara de timp', async ({
  page,
}) => {
  const errors: string[] = [];
  const apiResponses: RequestLog[] = [];

  page.on('pageerror', (error) => errors.push(error.message));
  page.on('console', (message) => {
    if (message.type() === 'error') {
      errors.push(message.text());
    }
  });
  page.on('response', (response) => {
    if (response.url().includes('/api/v1/')) {
      apiResponses.push({ url: response.url(), status: response.status() });
    }
  });

  await page.goto(`/parcels/${PARCEL_ID}`);

  await expect(
    page.getByRole('heading', { level: 1, name: i18n.pages.parcelDetail.title }),
  ).toBeVisible();
  await waitForParcelMap(page);
  await waitForWaterLayer(page);

  await expect.poll(() => searchParam(page, 'flight')).toBe(FLIGHT_3);
  expect(searchParam(page, 'layers')).toBe('water,outline');

  await expect
    .poll(() =>
      apiResponses.some(
        (response) =>
          response.url.includes(`/orthomosaics/${ORTHO_3}/tilejson`) &&
          response.url.includes('layer=ortho') &&
          response.status === 200,
      ),
    )
    .toBe(true);
  await expect
    .poll(() =>
      apiResponses.some(
        (response) =>
          new RegExp(`/orthomosaics/${ORTHO_3}/tiles/\\d+/\\d+/\\d+\\.png`).test(response.url) &&
          response.url.includes('layer=ortho') &&
          response.status === 200,
      ),
    )
    .toBe(true);

  const apiImages = apiResponses
    .map((response) => response.url)
    .filter((url) => url.includes('/api/') && /\.(png|jpe?g|webp|tiff?)(\?|$)/i.test(url));
  expect(apiImages.length).toBeGreaterThan(0);
  expect(
    apiImages.every((url) =>
      /\/api\/v1\/orthomosaics\/[^/]+\/tiles\/\d+\/\d+\/\d+\.png(\?|$)/.test(url),
    ),
  ).toBe(true);

  await expect(page.getByTestId('kpi-card-water_pct')).toContainText('8,4%');
  await expect(page.getByTestId('kpi-delta-water_pct')).toContainText('-2,1 pp');
  await expect(page.getByTestId('kpi-card-water_area_m2')).toContainText('2.965,2 m²');
  await expect(page.getByTestId('kpi-delta-water_area_m2')).toContainText('-741,3 m²');
  await expect(page.getByTestId('kpi-card-water_zones')).toContainText('5');
  await expect(page.getByTestId('kpi-card-gap_pct')).toContainText('1,2%');
  await expect(page.getByTestId('kpi-delta-gap_pct')).toContainText('+0,4 pp');
  await expect(page.getByTestId('kpi-card-veg_cover_pct')).toContainText('72,3%');
  await expect(page.getByTestId('kpi-card-weed_pct')).toContainText('1,5%');

  const mapBox = await page.locator('[data-testid="map-view"]').boundingBox();
  expect(mapBox).not.toBeNull();
  const waterPoint = await page.evaluate(() => {
    const map = (
      window as unknown as {
        __agridroneParcelMap?: {
          project: (coordinates: [number, number]) => { x: number; y: number };
        };
      }
    ).__agridroneParcelMap;

    if (!map) {
      throw new Error('Harta nu este disponibilă.');
    }

    return map.project([27.1016, 44.5506]);
  });
  await page.mouse.click(mapBox!.x + waterPoint.x, mapBox!.y + waterPoint.y);

  const detectionDialog = page.getByRole('dialog', { name: i18n.parcelDetail.popup.label });
  await expect(detectionDialog).toBeVisible();
  await expect(detectionDialog).toContainText('water');
  await expect(detectionDialog).toContainText('1.180,4 m²');
  await expect(detectionDialog).toContainText('94%');
  await detectionDialog.getByRole('button', { name: i18n.common.close }).click();

  await page.evaluate(() => {
    const map = (
      window as unknown as {
        __agridroneParcelMap?: Record<string, unknown>;
      }
    ).__agridroneParcelMap;
    if (map) {
      map.__e2eMarker = 'same-map';
    }
  });

  await page.getByTestId(`timeline-flight-${FLIGHT_2}`).click();

  await expect.poll(() => searchParam(page, 'flight')).toBe(FLIGHT_2);
  expect(searchParam(page, 'layers')).toBe('water,outline');
  await expect(page.getByTestId('kpi-card-water_pct')).toContainText('10,5%');
  await expect(page.getByTestId('kpi-delta-water_pct')).toContainText('+6,3 pp');
  await expect(page.getByTestId('kpi-card-gap_pct')).toContainText('0,8%');
  await expect(page.getByTestId('kpi-delta-gap_pct')).toContainText('-1,8 pp');

  await expect
    .poll(() =>
      apiResponses.some(
        (response) =>
          response.url.includes(`/orthomosaics/${ORTHO_2}/tilejson`) &&
          response.url.includes('layer=ortho') &&
          response.status === 200,
      ),
    )
    .toBe(true);
  await expect
    .poll(() =>
      apiResponses.some(
        (response) =>
          new RegExp(`/orthomosaics/${ORTHO_2}/tiles/\\d+/\\d+/\\d+\\.png`).test(response.url) &&
          response.status === 200,
      ),
    )
    .toBe(true);
  await page.waitForFunction(() => {
    const map = (
      window as unknown as {
        __agridroneParcelMap?: {
          getSource: (id: string) => {
            serialize?: () => {
              data?: {
                features?: Array<{ properties?: { area_m2?: number } }>;
              };
            };
          };
        };
      }
    ).__agridroneParcelMap;
    const source = map?.getSource('parcel-layer-water-source');
    const data = source?.serialize?.().data;
    return data?.features?.some((feature) => feature.properties?.area_m2 === 1480.2) ?? false;
  });

  const mapMarker = await page.evaluate(() => {
    const map = (
      window as unknown as {
        __agridroneParcelMap?: Record<string, unknown>;
      }
    ).__agridroneParcelMap;
    return map?.__e2eMarker;
  });
  expect(mapMarker).toBe('same-map');

  const waterToggle = page.getByTestId('layer-toggle-parcel-layer-water');
  const waterSwitch = waterToggle.getByRole('switch', {
    name: i18n.parcelDetail.layers.water,
  });
  await waterSwitch.click({ force: true });
  await expect.poll(() => searchParam(page, 'layers')).toBe('outline');
  await expect
    .poll(() =>
      page.evaluate(() => {
        const map = (
          window as unknown as {
            __agridroneParcelMap?: { getLayer: (id: string) => unknown };
          }
        ).__agridroneParcelMap;
        return !map?.getLayer('parcel-layer-water');
      }),
    )
    .toBe(true);

  await waterSwitch.click({ force: true });
  await expect.poll(() => searchParam(page, 'layers')).toBe('water,outline');

  await page.getByTestId(`timeline-flight-${FLIGHT_1}`).click();
  await expect.poll(() => searchParam(page, 'flight')).toBe(FLIGHT_1);
  await expect(page.getByTestId('kpi-card-water_pct')).toContainText('4,2%');
  await expect(page.getByTestId('kpi-delta-water_pct')).toContainText(
    i18n.parcelDetail.kpi.noPrevious,
  );

  expect(errors).toEqual([]);
});
