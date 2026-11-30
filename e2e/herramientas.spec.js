import { test, expect } from '@playwright/test';
import fs from 'node:fs';
import { openViewer, settle } from './helpers.js';

test.beforeEach(async ({ page }) => {
  await openViewer(page);
});

test('exporta las entidades filtradas en GeoJSON', async ({ page }) => {
  const [download] = await Promise.all([page.waitForEvent('download'), page.click('#btn-export-geojson')]);
  const data = JSON.parse(fs.readFileSync(await download.path(), 'utf8'));
  expect(data.type).toBe('FeatureCollection');
  expect(data.features).toHaveLength(107 + 9103);
});

test('exporta un Shapefile comprimido con ambas capas', async ({ page }) => {
  await page.fill('#filter-search', 'laguna');
  await settle(page);
  const [download] = await Promise.all([page.waitForEvent('download'), page.click('#btn-export-shp')]);
  const zip = fs.readFileSync(await download.path());
  expect(zip.subarray(0, 2).toString()).toBe('PK');
  const names = zip.toString('latin1');
  for (const file of ['humedales.shp', 'humedales.dbf', 'establecimientos.shp', 'establecimientos.dbf']) {
    expect(names).toContain(file);
  }
});

for (const dissolve of [false, true]) {
  test(`genera el buffer ${dissolve ? 'uniendo' : 'sin unir'} áreas superpuestas`, async ({ page }) => {
    await page.fill('#filter-search', 'laguna');
    await settle(page);
    await page.click('#buffer-toggle');
    if (dissolve) await page.check('#buffer-dissolve');
    await page.click('#btn-buffer-generate');
    await expect(page.locator('#buffer-status')).toContainText(/áreas? generadas?/, { timeout: 60_000 });
    await expect(page.locator('#btn-buffer-clear')).toBeEnabled();
  });
}

test('en móvil los filtros se abren como drawer', async ({ browser }) => {
  const context = await browser.newContext({ viewport: { width: 390, height: 844 } });
  const page = await context.newPage();
  await openViewer(page);
  await page.click('#panel-toggle');
  await expect(page.locator('#panel-toggle')).toHaveAttribute('aria-expanded', 'true');
  await page.keyboard.press('Escape');
  await expect(page.locator('#panel-toggle')).toHaveAttribute('aria-expanded', 'false');
  await context.close();
});
