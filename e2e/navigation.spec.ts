import { expect, test } from '@playwright/test';
import { i18n } from '../src/lib/i18n';

const PRIMARY_FARM_ID = '11111111-1111-4111-8111-111111111111';
const SECONDARY_FARM_ID = '11111111-1111-4111-8111-111111111112';
const SELECTED_FARM_KEY = 'agridrone.selectedFarmId';

test.describe('navigație AppShell', () => {
  test('fiecare intrare din sidebar duce la pagina ei', async ({ page }) => {
    await page.goto('/');

    await expect(page).toHaveURL(new RegExp(`/farms/${PRIMARY_FARM_ID}/map$`));
    await expect(
      page.getByRole('heading', { level: 1, name: i18n.pages.farmMap.title }),
    ).toBeVisible();

    const nav = page.getByRole('navigation', { name: i18n.nav.label });

    const entries = [
      {
        label: i18n.nav.parcels,
        url: new RegExp(`/farms/${PRIMARY_FARM_ID}/parcels$`),
        heading: i18n.pages.parcels.title,
      },
      {
        label: i18n.nav.flights,
        url: new RegExp(`/farms/${PRIMARY_FARM_ID}/flights$`),
        heading: i18n.pages.flights.title,
      },
      {
        label: i18n.nav.analyses,
        url: /\/analyses$/,
        heading: i18n.pages.analyses.title,
      },
      {
        label: i18n.nav.reports,
        url: /\/reports$/,
        heading: i18n.pages.reports.title,
      },
      {
        label: i18n.nav.farms,
        url: new RegExp(`/farms/${PRIMARY_FARM_ID}/map$`),
        heading: i18n.pages.farmMap.title,
      },
    ];

    for (const entry of entries) {
      await nav.getByRole('link', { name: entry.label }).click();
      await expect(page).toHaveURL(entry.url);
      await expect(page.getByRole('heading', { level: 1, name: entry.heading })).toBeVisible();
    }
  });

  test('ferma selectată se păstrează între pagini și după reload', async ({ page }) => {
    await page.goto('/');
    await expect(page).toHaveURL(new RegExp(`/farms/${PRIMARY_FARM_ID}/map$`));

    const selector = page.getByPlaceholder(i18n.layout.farmSelectorPlaceholder);
    await expect(selector).toHaveAttribute('aria-label', i18n.layout.farmSelectorLabel);
    await expect(selector).toHaveValue('Ferma Bărăgan');

    await selector.click();
    await page.getByRole('option', { name: 'Ferma Câmpia Sud' }).click();

    await expect(page).toHaveURL(new RegExp(`/farms/${SECONDARY_FARM_ID}/map$`));
    await expect(selector).toHaveValue('Ferma Câmpia Sud');
    expect(await page.evaluate((key) => localStorage.getItem(key), SELECTED_FARM_KEY)).toBe(
      SECONDARY_FARM_ID,
    );

    const nav = page.getByRole('navigation', { name: i18n.nav.label });
    await nav.getByRole('link', { name: i18n.nav.analyses }).click();
    await expect(page).toHaveURL(/\/analyses$/);
    await expect(page.getByPlaceholder(i18n.layout.farmSelectorPlaceholder)).toHaveValue(
      'Ferma Câmpia Sud',
    );

    await page.reload();
    await expect(
      page.getByRole('heading', { level: 1, name: i18n.pages.analyses.title }),
    ).toBeVisible();
    await expect(page.getByPlaceholder(i18n.layout.farmSelectorPlaceholder)).toHaveValue(
      'Ferma Câmpia Sud',
    );

    await nav.getByRole('link', { name: i18n.nav.farms }).click();
    await expect(page).toHaveURL(new RegExp(`/farms/${SECONDARY_FARM_ID}/map$`));
  });

  test('rutele directe afișează ecranele placeholder', async ({ page }) => {
    const routes = [
      { path: '/parcels/import', title: i18n.pages.parcelImport.title },
      { path: '/parcels/p-1', title: i18n.pages.parcelDetail.title },
      { path: '/parcels/p-1/compare', title: i18n.pages.compare.title },
      { path: '/flights/f-1/upload', title: i18n.pages.upload.title },
      { path: '/flights/f-1/media', title: i18n.pages.gallery.title },
      { path: '/missions/new', title: i18n.pages.planner.title },
      { path: '/login', title: i18n.pages.login.title },
      { path: '/nu-exista', title: i18n.pages.notFound.title },
    ];

    for (const route of routes) {
      await page.goto(route.path);
      await expect(page.getByRole('heading', { level: 1, name: route.title })).toBeVisible();
    }
  });

  test('layout-ul este utilizabil la 768 px și 390 px fără scroll orizontal', async ({ page }) => {
    await page.setViewportSize({ width: 768, height: 900 });
    await page.goto('/');
    await expect(
      page.getByRole('heading', { level: 1, name: i18n.pages.farmMap.title }),
    ).toBeVisible();
    await expect(page.getByRole('navigation', { name: i18n.nav.label })).toBeVisible();
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= document.documentElement.clientWidth,
      ),
    ).toBe(true);

    await page.setViewportSize({ width: 390, height: 844 });
    await expect(page.getByRole('button', { name: i18n.layout.openMenu })).toBeVisible();
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= document.documentElement.clientWidth,
      ),
    ).toBe(true);

    await page.getByRole('button', { name: i18n.layout.openMenu }).click();
    const nav = page.getByRole('navigation', { name: i18n.nav.label });
    await nav.getByRole('link', { name: i18n.nav.analyses }).click();
    await expect(page).toHaveURL(/\/analyses$/);
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= document.documentElement.clientWidth,
      ),
    ).toBe(true);
  });
});
