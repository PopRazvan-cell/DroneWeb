import { expect, test } from '@playwright/test';
import { i18n } from '../src/lib/i18n';

test('pagina dev/map afișează tile-urile din fixtures la poziția geografică corectă', async ({
  page,
}) => {
  const errors: string[] = [];
  const apiResponses: Array<{ url: string; status: number }> = [];

  page.on('pageerror', (error) => errors.push(error.message));
  page.on('console', (message) => {
    if (message.type() === 'error') {
      errors.push(message.text());
    }
  });
  page.on('response', (response) => {
    if (response.url().includes('/api/v1/dev/')) {
      apiResponses.push({ url: response.url(), status: response.status() });
    }
  });

  await page.goto('/dev/map');

  await expect(
    page.getByRole('heading', { level: 1, name: i18n.pages.devMap.title }),
  ).toBeVisible();
  await expect(page.locator('[data-testid="map-view"][data-map-ready="true"]')).toBeVisible();
  await expect(page.getByText('water', { exact: true })).toBeVisible();
  await expect(page.getByText('wet_soil', { exact: true })).toBeVisible();

  await expect
    .poll(() =>
      apiResponses.some(
        (response) =>
          response.url.includes('/api/v1/dev/orthomosaics/demo/tilejson') &&
          response.url.includes('layer=ortho') &&
          response.status === 200,
      ),
    )
    .toBe(true);

  await expect
    .poll(() =>
      apiResponses.some(
        (response) =>
          response.url.includes('/api/v1/dev/tiles/ortho/15/18850/11845.png') &&
          response.status === 200,
      ),
    )
    .toBe(true);

  await expect
    .poll(() =>
      apiResponses.some(
        (response) =>
          response.url.includes('/api/v1/dev/tiles/water/15/18850/11845.png') &&
          response.status === 200,
      ),
    )
    .toBe(true);

  await page.waitForFunction(() => {
    const map = (
      window as unknown as {
        __agridroneDevMap?: { getCenter: () => { lng: number; lat: number } };
      }
    ).__agridroneDevMap;
    if (!map) {
      return false;
    }
    const center = map.getCenter();
    return Math.abs(center.lng - 27.101) < 0.01 && Math.abs(center.lat - 44.551) < 0.01;
  });

  const mapInfo = await page.evaluate(() => {
    const map = (
      window as unknown as {
        __agridroneDevMap?: {
          project: (coordinates: [number, number]) => { x: number; y: number };
          getCanvas: () => HTMLCanvasElement;
        };
      }
    ).__agridroneDevMap;

    if (!map) {
      return null;
    }

    const point = map.project([27.1, 44.55]);
    const rect = map.getCanvas().getBoundingClientRect();
    return { point, width: rect.width, height: rect.height };
  });

  expect(mapInfo).not.toBeNull();
  expect(mapInfo!.point.x).toBeGreaterThanOrEqual(0);
  expect(mapInfo!.point.x).toBeLessThanOrEqual(mapInfo!.width);
  expect(mapInfo!.point.y).toBeGreaterThanOrEqual(0);
  expect(mapInfo!.point.y).toBeLessThanOrEqual(mapInfo!.height);
  expect(errors).toEqual([]);
});
