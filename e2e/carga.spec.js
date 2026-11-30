import { test, expect } from '@playwright/test';
import { openViewer, readState } from './helpers.js';

test('carga ambas capas y muestra sus totales', async ({ page }) => {
  const errors = [];
  page.on('pageerror', (error) => errors.push(String(error)));
  await openViewer(page);

  const state = await readState(page);
  expect(state.humedales).toBe(107);
  expect(state.establecimientos).toBe(9103);
  await expect(page.locator('#filter-count')).toHaveText('107 humedales · 9103 est.');
  await expect(page.locator('#layer-status')).toContainText('107 humedales cargados');
  await expect(page.locator('#secondary-status')).toContainText('9103 establecimientos SINADER');
  expect(errors).toEqual([]);
});

test('el estado solo se expone como lectura', async ({ page }) => {
  await openViewer(page);
  const result = await page.evaluate(async () => {
    const state = await import('/js/core/state.js');
    return {
      exported: ['store', 'viewerState', 'filters'].filter((key) => key in state),
      frozen: Object.isFrozen(state.getFilters()) && Object.isFrozen(state.getSnapshot())
    };
  });
  expect(result).toEqual({ exported: [], frozen: true });
});

test('si una capa no carga, la otra sigue operativa', async ({ page }) => {
  await page.route(/sinader_establecimientos\.geojson/, (route) => route.fulfill({ status: 404, body: '' }));
  await page.goto('/');
  await expect(page.locator('#secondary-status')).toContainText('SINADER no disponible', { timeout: 60_000 });
  await expect(page.locator('#layer-status')).toContainText('107 humedales cargados');
  await expect(page.locator('#filter-count')).toHaveText('107 de 107');
  expect(await page.locator('#filter-region option').count()).toBeGreaterThan(1);
});
