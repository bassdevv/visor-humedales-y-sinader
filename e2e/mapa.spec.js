import { test, expect } from '@playwright/test';
import { openViewer, readState, settle, sourceCount, mapIdle } from './helpers.js';

test.beforeEach(async ({ page }) => {
  await openViewer(page);
});

test('un filtro aplicado con el mapa en movimiento llega al mapa', async ({ page }) => {
  for (const region of ['Valparaíso', 'Biobío']) {
    await page.evaluate(async (region) => {
      const { map } = await import('/js/map/map.js');
      const { updateViewerState } = await import('/js/core/state.js');
      map.flyTo({ center: [-72, -37], zoom: 8, duration: 1500 });
      await new Promise((resolve) => setTimeout(resolve, 300));
      updateViewerState({ filters: { region } });
    }, region);
    await mapIdle(page);
    await settle(page);
    const state = await readState(page);
    expect(await sourceCount(page, 'sinader-establecimientos-source')).toBe(state.establecimientos);
  }
});

test('cambiar el mapa base restaura las capas de datos', async ({ page }) => {
  const layersReady = () => page.evaluate(async () => {
    const { map } = await import('/js/map/map.js');
    return ['humedales-fill', 'humedales-line', 'humedales-centroids', 'sinader-establecimientos'].every((id) => Boolean(map.getLayer(id)));
  });
  for (const button of ['#btn-light', '#btn-dark', '#btn-satellite']) {
    await page.click(button);
    await expect.poll(layersReady, { timeout: 20_000 }).toBe(true);
  }
  await expect(page.locator('html')).toHaveClass(/dark/);
});

test('el botón de centrar encuadra resultados de cualquier capa visible', async ({ page }) => {
  const name = await page.evaluate(async () => {
    const { getDataset } = await import('/js/core/state.js');
    return getDataset('establecimientos').features.find((f) => f.properties.region === 'Antofagasta').properties.nombre;
  });
  await page.fill('#filter-search', name);
  await settle(page, 1000);
  expect((await readState(page)).humedales).toBe(0);

  await page.evaluate(async () => (await import('/js/map/map.js')).map.jumpTo({ center: [-60, -20], zoom: 3 }));
  await page.click('#btn-fit-bounds');
  await settle(page, 1800);
  const center = await page.evaluate(async () => (await import('/js/map/map.js')).map.getCenter().toArray());
  expect(center[0]).toBeCloseTo(-70.4, 0);
  expect(center[1]).toBeCloseTo(-23.1, 0);
});

test('el botón de centrar está en el grupo de navegación del mapa', async ({ page }) => {
  await expect(page.locator('.maplibregl-ctrl-bottom-right .maplibregl-ctrl-group #btn-fit-bounds')).toBeVisible();
  await expect(page.locator('#panel-column #btn-fit-bounds')).toHaveCount(0);
});

test('clic en un humedal abre su popup', async ({ page }) => {
  const text = await page.evaluate(async () => {
    const { map } = await import('/js/map/map.js');
    const { updateViewerState } = await import('/js/core/state.js');
    updateViewerState({ view: { establecimientos: false } });
    map.jumpTo({ center: [-71.45, -33.05], zoom: 11 });
    await new Promise((resolve) => map.once('idle', resolve));
    const { width, height } = map.getCanvas().getBoundingClientRect();
    for (let x = 0; x < width; x += 6) {
      for (let y = 0; y < height; y += 6) {
        if (map.queryRenderedFeatures([x, y], { layers: ['humedales-fill'] }).length) {
          map.fire('click', { point: { x, y }, lngLat: map.unproject([x, y]), originalEvent: {} });
          await new Promise((resolve) => setTimeout(resolve, 300));
          return document.querySelector('.maplibregl-popup-content')?.textContent || '';
        }
      }
    }
    return '';
  });
  expect(text).toContain('Código');
  expect(text).toContain('Superficie');
});
