import { CONFIG, SECONDARY_CONFIG } from '../core/config.js';
import { setDataset, renderViewer } from '../core/state.js';
import { escapeHtml, normalizeProperties } from '../core/utils.js';
import { normalizeSecondaryData, warnDuplicateIds } from './normalize.js';
import { populateFilterControls } from '../features/filters.js';
import { ensureMapLayers, fitMapToData } from '../map/layers.js';

// Descarga y validación

// Descarga un GeoJSON y verifica que sea un FeatureCollection.
async function fetchFeatureCollection(url, label) {
  const response = await fetch(url);
  if (!response.ok) {
    throw new Error(`HTTP ${response.status}: No se pudo cargar ${url}`);
  }
  const data = await response.json();
  if (!data || data.type !== 'FeatureCollection' || !Array.isArray(data.features)) {
    throw new Error(`El archivo de ${label} no es un FeatureCollection válido`);
  }
  return data;
}

// Indicadores de estado

// Muestra en la tarjeta de estado el resultado de la carga de una capa.
function setLayerStatus(elementId, ok, message) {
  const el = document.getElementById(elementId);
  if (!el) return;
  el.innerHTML = ok
    ? `<span class="w-2 h-2 rounded-full bg-emerald-500"></span><span>${escapeHtml(message)}</span>`
    : `<span class="w-2 h-2 rounded-full bg-rose-500"></span><span class="text-rose-500">${escapeHtml(message)}</span>`;
}

// Carga inicial

// Descarga ambas capas en paralelo. Con las que carguen, puebla los controles, añade
// las capas al mapa y renderiza una sola vez.
export async function loadDatasets() {
  if (window.location.protocol === 'file:') {
    setLayerStatus('layer-status', false, 'Abre el visor con un servidor: npm run dev o npm run preview');
    setLayerStatus('secondary-status', false, 'Requiere servidor local');
    return;
  }

  const [primary, secondary] = await Promise.allSettled([
    fetchFeatureCollection(CONFIG.geojsonUrl, 'humedales'),
    fetchFeatureCollection(SECONDARY_CONFIG.geojsonUrl, 'SINADER')
  ]);

  if (primary.status === 'fulfilled') {
    normalizeProperties(primary.value);
    warnDuplicateIds(primary.value, 'cod_humedal', 'Humedales');
    setDataset('humedales', primary.value);
    setLayerStatus('layer-status', true, `${primary.value.features.length} humedales cargados`);
  } else {
    console.error('Error cargando humedales:', primary.reason);
    setLayerStatus('layer-status', false, primary.reason.message);
  }

  if (secondary.status === 'fulfilled') {
    normalizeSecondaryData(secondary.value);
    warnDuplicateIds(secondary.value, 'id_vu', 'SINADER');
    setDataset('establecimientos', secondary.value);
    setLayerStatus('secondary-status', true, `${secondary.value.features.length} establecimientos SINADER`);
  } else {
    console.error('Error cargando capa SINADER:', secondary.reason);
    setLayerStatus('secondary-status', false, 'SINADER no disponible');
  }

  const loaded = [primary, secondary].filter((result) => result.status === 'fulfilled');
  if (!loaded.length) return;

  populateFilterControls();
  ensureMapLayers();
  renderViewer('load');
  fitMapToData(loaded[0].value.features);
}
