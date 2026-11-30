import { expect } from '@playwright/test';

// Abre el visor y espera a que ambas capas estén cargadas y renderizadas.
export async function openViewer(page) {
  await page.goto('/');
  await expect(page.locator('#filter-count')).toContainText('est.', { timeout: 60_000 });
  await page.waitForFunction(async () => {
    const { getSnapshot } = await import('/js/core/state.js');
    const snapshot = getSnapshot();
    return Boolean(snapshot && snapshot.humedales.filtered.length && snapshot.establecimientos.filtered.length);
  });
}

// Filtros vigentes y cantidad de entidades filtradas por capa.
export function readState(page) {
  return page.evaluate(async () => {
    const { getFilters, getSnapshot } = await import('/js/core/state.js');
    const snapshot = getSnapshot();
    return {
      filters: JSON.parse(JSON.stringify(getFilters())),
      humedales: snapshot.humedales.filtered.length,
      establecimientos: snapshot.establecimientos.filtered.length
    };
  });
}

// Espera a que el estado deje de cambiar (render por frame y encuadre).
export async function settle(page, ms = 600) {
  await page.evaluate(() => new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve))));
  await page.waitForTimeout(ms);
}

// Expone en window.Chart la misma instancia de Chart.js que usa la aplicación.
export async function exposeChartJs(page) {
  await page.waitForFunction(async () => {
    if (window.Chart) return true;
    const source = await (await fetch('/js/features/charts.js')).text();
    const match = source.match(/import\(\s*["']([^"']*chart[^"']*auto[^"']*)["']\s*\)/);
    if (!match) return false;
    const module = await import(match[1]);
    window.Chart = module.default;
    return Boolean(window.Chart.getChart(document.getElementById('chart-region')));
  }, null, { timeout: 30_000 });
}

// Hace clic en un elemento de un gráfico. datasetIndex -1 elige el segmento más grande.
export async function clickChart(page, canvasId, datasetIndex, index) {
  await page.locator(`#${canvasId}`).scrollIntoViewIfNeeded();
  const point = await page.evaluate(({ canvasId, datasetIndex, index }) => {
    const canvas = document.getElementById(canvasId);
    const chart = window.Chart.getChart(canvas);
    let dataset = datasetIndex;
    if (dataset < 0) {
      dataset = 0;
      chart.data.datasets.forEach((d, i) => {
        if ((d.data[index] || 0) > (chart.data.datasets[dataset].data[index] || 0)) dataset = i;
      });
    }
    const element = chart.getDatasetMeta(dataset).data[index];
    const position = element.tooltipPosition();
    const rect = canvas.getBoundingClientRect();
    return { x: rect.left + position.x, y: rect.top + position.y };
  }, { canvasId, datasetIndex, index });
  await page.mouse.click(point.x, point.y);
  await settle(page, 900);
}

// Etiqueta de un gráfico en la posición dada.
export function chartLabel(page, canvasId, index) {
  return page.evaluate(({ canvasId, index }) => window.Chart.getChart(document.getElementById(canvasId)).data.labels[index], { canvasId, index });
}

// Cantidad de entidades que tiene hoy una fuente del mapa.
export function sourceCount(page, sourceId) {
  return page.evaluate(async (sourceId) => {
    const { map } = await import('/js/map/map.js');
    const source = map.getSource(sourceId);
    return source ? ((await source.getData()).features || []).length : -1;
  }, sourceId);
}

// Espera a que el mapa termine de dibujar.
export function mapIdle(page) {
  return page.evaluate(async () => {
    const { map } = await import('/js/map/map.js');
    if (map.loaded()) return;
    await new Promise((resolve) => map.once('idle', resolve));
  });
}
