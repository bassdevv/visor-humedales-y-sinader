import { test, expect } from '@playwright/test';
import { openViewer, readState, settle, exposeChartJs, clickChart, chartLabel, sourceCount } from './helpers.js';

test.beforeEach(async ({ page }) => {
  await openViewer(page);
  await exposeChartJs(page);
});

test('clic en una región filtra el mapa y un segundo clic limpia solo la región', async ({ page }) => {
  const region = await chartLabel(page, 'chart-region', 0);
  await clickChart(page, 'chart-region', -1, 0);
  let state = await readState(page);
  expect(state.filters.region).toBe(region);
  expect(state.establecimientos).toBeLessThan(9103);
  expect(await sourceCount(page, 'sinader-establecimientos-source')).toBe(state.establecimientos);

  await page.selectOption('#filter-rubro', { index: 1 });
  await settle(page);
  await clickChart(page, 'chart-region', -1, 0);
  state = await readState(page);
  expect(state.filters.region).toBe('');
  expect(state.filters.rubro).toHaveLength(1);
});

test('clic en una burbuja aplica región y comuna', async ({ page }) => {
  const index = await page.evaluate(() => {
    const data = window.Chart.getChart(document.getElementById('chart-comuna')).data.datasets[0].data;
    return data.reduce((best, point, i) => (point.r > data[best].r ? i : best), 0);
  });
  await clickChart(page, 'chart-comuna', 0, index);
  const state = await readState(page);
  expect(state.filters.region).not.toBe('');
  expect(state.filters.comuna).not.toBe('');

  await clickChart(page, 'chart-comuna', 0, 0);
  expect((await readState(page)).filters.comuna).toBe('');
});

test('clic en un rubro lo filtra y un segundo clic lo limpia', async ({ page }) => {
  const rubro = await chartLabel(page, 'chart-rubro', 0);
  await clickChart(page, 'chart-rubro', -1, 0);
  expect((await readState(page)).filters.rubro).toEqual([rubro]);
  await clickChart(page, 'chart-rubro', -1, 0);
  expect((await readState(page)).filters.rubro).toBeNull();
});

test('el hover resalta sin cambiar filtros ni contadores', async ({ page }) => {
  const before = await readState(page);
  const count = await page.textContent('#filter-count');
  const point = await page.evaluate(() => {
    const canvas = document.getElementById('chart-region');
    const position = window.Chart.getChart(canvas).getDatasetMeta(0).data[0].tooltipPosition();
    const rect = canvas.getBoundingClientRect();
    return { x: rect.left + position.x, y: rect.top + position.y };
  });
  await page.mouse.move(point.x, point.y);
  await expect.poll(() => sourceCount(page, 'dashboard-highlight-source')).toBeGreaterThan(0);
  expect(await readState(page)).toEqual(before);
  await expect(page.locator('#filter-count')).toHaveText(count);
});

test('ocultar una capa no altera los gráficos y lo indica en el resumen', async ({ page }) => {
  const series = () => page.evaluate(() => JSON.stringify(window.Chart.getChart(document.getElementById('chart-region')).data.datasets.map((d) => d.data)));
  const before = await series();
  await page.click('#toggle-secondary');
  await settle(page);
  expect(await series()).toBe(before);
  await expect(page.locator('#dashboard-summary')).toContainText('Capa SINADER oculta');
  const visibility = await page.evaluate(async () => (await import('/js/map/map.js')).map.getLayoutProperty('sinader-establecimientos', 'visibility'));
  expect(visibility).toBe('none');
});

test('si Chart.js no carga, el error queda en el dashboard y el mapa sigue operativo', async ({ page }) => {
  await page.unrouteAll();
  const fresh = await page.context().newPage();
  await fresh.route(/chart__js_auto|chart\.js\/auto|\/assets\/auto-[\w-]+\.js/, (route) => route.abort());
  await openViewer(fresh);
  await expect(fresh.locator('#dashboard-status')).toContainText('No se pudo cargar Chart.js');
  await fresh.selectOption('#filter-region', { index: 1 });
  await settle(fresh);
  expect((await readState(fresh)).establecimientos).toBeLessThan(9103);
  await fresh.close();
});
