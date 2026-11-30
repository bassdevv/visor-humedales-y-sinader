import { CONFIG, SECONDARY_CONFIG, REGION_ALIASES } from '../core/config.js';
import { setDataset, renderViewer } from '../core/state.js';
import { escapeHtml, normalizeProperties } from '../core/utils.js';
import { populateFilterControls } from '../features/filters.js';
import { ensureMapLayers, fitMapToData } from '../map/layers.js';

// Descarga y validación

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

function warnDuplicateIds(data, field, label) {
  const seen = new Set();
  let duplicates = 0;
  data.features.forEach((feature) => {
    const id = feature.properties ? feature.properties[field] : undefined;
    if (id === undefined || id === null || id === '') return;
    if (seen.has(id)) duplicates += 1;
    else seen.add(id);
  });
  if (duplicates > 0) {
    console.warn(`${label}: ${duplicates} identificadores repetidos en "${field}"; el resaltado por id puede ser inexacto.`);
  }
  return duplicates;
}

// Normalización de SINADER

function normalizeSecondaryData(data) {
  data.features = data.features.filter((feature) => {
    if (!feature || !feature.geometry || feature.geometry.type !== 'Point') return false;
    const coordinates = feature.geometry.coordinates;
    return Array.isArray(coordinates)
      && Number.isFinite(Number(coordinates[0]))
      && Number.isFinite(Number(coordinates[1]));
  });

  data.features.forEach((feature) => {
    const props = feature.properties || {};

    Object.keys(props).forEach((key) => {
      if (typeof props[key] === 'string') {
        props[key] = props[key].trim();
      }
    });

    if (props.region && REGION_ALIASES[props.region]) {
      props.region = REGION_ALIASES[props.region];
    }

    const tonnage = Number(props.toneladas);
    props.toneladas = Number.isFinite(tonnage) ? tonnage : 0;

    const establishmentId = Number(props.id_vu);
    if (Number.isFinite(establishmentId)) {
      props.id_vu = establishmentId;
    }
  });

  return data;
}

// Indicadores de estado

function setLayerStatus(elementId, ok, message) {
  const el = document.getElementById(elementId);
  if (!el) return;
  el.innerHTML = ok
    ? `<span class="w-2 h-2 rounded-full bg-emerald-500"></span><span>${escapeHtml(message)}</span>`
    : `<span class="w-2 h-2 rounded-full bg-rose-500"></span><span class="text-rose-500">${escapeHtml(message)}</span>`;
}

// Carga inicial

export async function loadDatasets() {
  if (window.location.protocol === 'file:') {
    setLayerStatus('layer-status', false, 'Abre el visor con un servidor local: python -m http.server 8000');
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
