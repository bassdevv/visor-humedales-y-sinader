import maplibregl from 'maplibre-gl';
import { map, isStyleReady, whenStyleReady } from './map.js';
import {
  CONFIG,
  SECONDARY_CONFIG,
  SECONDARY_STYLE,
  PROCESS_STYLES,
  DEFAULT_PROCESS_COLOR,
  HIGHLIGHT_CONFIG
} from '../core/config.js';
import {
  getView,
  getSnapshot,
  getDataset,
  registerRenderHook,
  registerFitHandler
} from '../core/state.js';
import { extendBounds, prefersReducedMotion, withCapa } from '../core/utils.js';

// ==========================================
// CAPA PRINCIPAL (HUMEDALES)
// ==========================================
function buildProcessColorExpression(kind) {
  const expression = ['match', ['get', 'proceso_humedal_urbano']];
  Object.entries(PROCESS_STYLES).forEach(([process, colors]) => {
    expression.push(process, colors[kind]);
  });
  expression.push(DEFAULT_PROCESS_COLOR[kind]);
  return expression;
}

// Centroide de cada humedal, calculado una sola vez por entidad.
const centroidCache = new WeakMap();

function centroidOf(feature) {
  if (centroidCache.has(feature)) return centroidCache.get(feature);
  let centroid = null;
  if (feature.geometry) {
    const bounds = new maplibregl.LngLatBounds();
    extendBounds(bounds, feature.geometry.coordinates);
    if (!bounds.isEmpty()) {
      const center = bounds.getCenter();
      centroid = {
        type: 'Feature',
        geometry: { type: 'Point', coordinates: [center.lng, center.lat] },
        properties: feature.properties
      };
    }
  }
  centroidCache.set(feature, centroid);
  return centroid;
}

function buildCentroidData(features) {
  return { type: 'FeatureCollection', features: features.map(centroidOf).filter(Boolean) };
}

function addPrimaryLayers() {
  const data = getDataset('humedales');
  if (!data) return;

  if (!map.getSource(CONFIG.sourceId)) {
    map.addSource(CONFIG.sourceId, {
      type: 'geojson',
      promoteId: 'cod_humedal',
      data
    });
  }

  if (!map.getSource(CONFIG.centroidSourceId)) {
    map.addSource(CONFIG.centroidSourceId, {
      type: 'geojson',
      promoteId: 'cod_humedal',
      data: buildCentroidData(data.features)
    });
  }

  if (!map.getLayer(CONFIG.layers.polygonFill)) {
    map.addLayer({
      id: CONFIG.layers.polygonFill,
      type: 'fill',
      source: CONFIG.sourceId,
      paint: {
        'fill-color': buildProcessColorExpression('fill'),
        'fill-opacity': 0.6
      }
    });
  }

  if (!map.getLayer(CONFIG.layers.polygonLine)) {
    map.addLayer({
      id: CONFIG.layers.polygonLine,
      type: 'line',
      source: CONFIG.sourceId,
      paint: {
        'line-color': buildProcessColorExpression('line'),
        'line-width': ['interpolate', ['linear'], ['zoom'], 4, 1, 10, 2]
      }
    });
  }

  if (!map.getLayer(CONFIG.layers.centroids)) {
    map.addLayer({
      id: CONFIG.layers.centroids,
      type: 'circle',
      source: CONFIG.centroidSourceId,
      maxzoom: 10,
      paint: {
        'circle-color': buildProcessColorExpression('fill'),
        'circle-radius': ['interpolate', ['linear'], ['zoom'], 3, 3, 6, 5, 9, 4],
        'circle-stroke-width': 1,
        'circle-stroke-color': '#ffffff',
        'circle-opacity': 0.9
      }
    });
  }

}

function setLayersVisibility(visible) {
  const visibility = visible ? 'visible' : 'none';
  Object.values(CONFIG.layers).forEach((layerId) => {
    if (map.getLayer(layerId)) {
      map.setLayoutProperty(layerId, 'visibility', visibility);
    }
  });
}

// ==========================================
// CAPA SECUNDARIA (SINADER 2024)
// ==========================================
function getSecondaryColorExpression() {
  const expression = ['match', ['get', 'tratamiento']];
  Object.entries(SECONDARY_STYLE.colors).forEach(([treatment, color]) => {
    expression.push(treatment, color);
  });
  expression.push(SECONDARY_STYLE.fallbackColor);
  return expression;
}

function buildSecondaryLayerSpecs() {
  return [
    {
      id: SECONDARY_CONFIG.layers.establishments,
      type: 'circle',
      source: SECONDARY_CONFIG.sourceId,
      paint: {
        'circle-color': getSecondaryColorExpression(),
        'circle-radius': SECONDARY_STYLE.radius,
        'circle-stroke-width': SECONDARY_STYLE.strokeWidth,
        'circle-stroke-color': SECONDARY_STYLE.strokeColor,
        'circle-opacity': SECONDARY_STYLE.opacity
      }
    }
  ];
}

export function moveSecondaryToTop() {
  const layerId = SECONDARY_CONFIG.layers.establishments;
  if (map.getLayer(layerId)) {
    map.moveLayer(layerId);
  }
}

function setSecondaryVisibility(visible) {
  const layerId = SECONDARY_CONFIG.layers.establishments;
  if (map.getLayer(layerId)) {
    map.setLayoutProperty(layerId, 'visibility', visible ? 'visible' : 'none');
  }
}

let secondaryInteractionsBound = false;

function bindSecondaryInteractions() {
  if (secondaryInteractionsBound) return;
  const layerId = SECONDARY_CONFIG.layers.establishments;
  if (!map.getLayer(layerId)) return;

  map.on('mouseenter', layerId, () => {
    map.getCanvas().style.cursor = 'pointer';
  });
  map.on('mouseleave', layerId, () => {
    map.getCanvas().style.cursor = '';
  });

  secondaryInteractionsBound = true;
}

function addSecondaryLayers() {
  const data = getDataset('establecimientos');
  if (!data) return;

  if (!map.getSource(SECONDARY_CONFIG.sourceId)) {
    map.addSource(SECONDARY_CONFIG.sourceId, {
      type: 'geojson',
      promoteId: 'id_vu',
      data
    });
  }

  buildSecondaryLayerSpecs().forEach((layerSpec) => {
    if (!map.getLayer(layerSpec.id)) {
      map.addLayer(layerSpec);
    }
  });

  bindSecondaryInteractions();
}

let pendingEnsure = false;

export function ensureMapLayers() {
  if (!isStyleReady()) {
    if (!pendingEnsure) {
      pendingEnsure = true;
      whenStyleReady(() => {
        pendingEnsure = false;
        ensureMapLayers();
      });
    }
    return;
  }

  addPrimaryLayers();
  addSecondaryLayers();
  moveSecondaryToTop();
  sentToMap.humedales = null;
  sentToMap.establecimientos = null;
  renderMapData();
}

// ==========================================
// RESALTADO (HIGHLIGHT) DEL MAPA
// ==========================================
function polygonGeometryFilter() {
  return ['in', ['geometry-type'], ['literal', ['Polygon', 'MultiPolygon']]];
}

function ensureHighlightLayers() {
  if (!isStyleReady() || !getSnapshot()) return;
  if (!map.getSource(HIGHLIGHT_CONFIG.sourceId)) {
    map.addSource(HIGHLIGHT_CONFIG.sourceId, {
      type: 'geojson',
      data: { type: 'FeatureCollection', features: [] }
    });
  }

  const specs = [
    {
      id: HIGHLIGHT_CONFIG.layers.fill,
      type: 'fill',
      filter: polygonGeometryFilter(),
      paint: { 'fill-color': '#fde047', 'fill-opacity': 0.28 }
    },
    {
      id: HIGHLIGHT_CONFIG.layers.line,
      type: 'line',
      filter: polygonGeometryFilter(),
      paint: { 'line-color': '#facc15', 'line-width': 2.5 }
    },
    {
      id: HIGHLIGHT_CONFIG.layers.circle,
      type: 'circle',
      filter: ['==', ['geometry-type'], 'Point'],
      paint: {
        'circle-color': '#facc15',
        'circle-radius': 7,
        'circle-stroke-width': 2,
        'circle-stroke-color': '#78350f',
        'circle-opacity': 0.95
      }
    }
  ];

  specs.forEach((spec) => {
    if (!map.getLayer(spec.id)) {
      map.addLayer({ ...spec, source: HIGHLIGHT_CONFIG.sourceId });
    }
  });
}

function bringHighlightToTop() {
  Object.values(HIGHLIGHT_CONFIG.layers).forEach((layerId) => {
    if (map.getLayer(layerId)) map.moveLayer(layerId);
  });
}

function setHighlightFeatures(features) {
  if (!isStyleReady()) return;
  ensureHighlightLayers();
  const source = map.getSource(HIGHLIGHT_CONFIG.sourceId);
  if (source && typeof source.setData === 'function') {
    source.setData({ type: 'FeatureCollection', features: features || [] });
  }
  bringHighlightToTop();
}

export function clearHighlight() {
  setHighlightFeatures([]);
}

export function highlightMatching(matcher) {
  const snapshot = getSnapshot();
  if (!snapshot) return;
  const features = [];
  snapshot.humedales.filtered.forEach((feature) => {
    if (matcher(feature.properties || {})) features.push(withCapa(feature, 'humedales'));
  });
  snapshot.establecimientos.filtered.forEach((feature) => {
    if (matcher(feature.properties || {})) features.push(withCapa(feature, 'establecimientos'));
  });
  setHighlightFeatures(features);
}

// ==========================================
// RENDER DE DATOS EN EL MAPA (setData)
// ==========================================
// Último subconjunto enviado a cada fuente; se compara por identidad.
const sentToMap = { humedales: null, establecimientos: null };

function renderMapData() {
  const snapshot = getSnapshot();
  if (!snapshot) return;
  const view = getView();

  const primary = map.getSource(CONFIG.sourceId);
  const centroids = map.getSource(CONFIG.centroidSourceId);
  if (primary && centroids && sentToMap.humedales !== snapshot.humedales.filtered) {
    primary.setData({ type: 'FeatureCollection', features: snapshot.humedales.filtered });
    centroids.setData(buildCentroidData(snapshot.humedales.filtered));
    sentToMap.humedales = snapshot.humedales.filtered;
  }

  const secondary = map.getSource(SECONDARY_CONFIG.sourceId);
  if (secondary && sentToMap.establecimientos !== snapshot.establecimientos.filtered) {
    secondary.setData({ type: 'FeatureCollection', features: snapshot.establecimientos.filtered });
    sentToMap.establecimientos = snapshot.establecimientos.filtered;
  }

  setLayersVisibility(view.humedales);
  setSecondaryVisibility(view.establecimientos);
  ensureHighlightLayers();
  clearHighlight();
}

// ==========================================
// ENCUADRE (FIT) DEL MAPA
// ==========================================
export function fitMapToData(features) {
  if (!Array.isArray(features) || features.length === 0) return;

  const bounds = new maplibregl.LngLatBounds();
  features.forEach((feature) => {
    if (feature.geometry) extendBounds(bounds, feature.geometry.coordinates);
  });

  if (!bounds.isEmpty()) {
    const narrow = window.innerWidth <= 1024;
    map.fitBounds(bounds, {
      padding: narrow
        ? { top: 60, right: 40, bottom: 60, left: 40 }
        : { top: 80, right: 300, bottom: 80, left: 400 },
      maxZoom: 12,
      duration: prefersReducedMotion() ? 0 : 1200
    });
  }
}

let fitResultsTimer = null;

export function fitToFilteredResults() {
  if (fitResultsTimer) {
    clearTimeout(fitResultsTimer);
    fitResultsTimer = null;
  }
  const snapshot = getSnapshot();
  if (!snapshot || !snapshot.humedales.filtered.length) return;
  fitMapToData(snapshot.humedales.filtered);
}

export function scheduleFitToFilteredResults() {
  if (fitResultsTimer) clearTimeout(fitResultsTimer);
  fitResultsTimer = setTimeout(() => {
    fitResultsTimer = null;
    fitToFilteredResults();
  }, 400);
}

function fitToCurrentResultsNow() {
  const snapshot = getSnapshot();
  if (!snapshot) return;
  const features = [...snapshot.humedales.filtered, ...snapshot.establecimientos.filtered];
  if (!features.length) return;
  fitMapToData(features);
}

registerRenderHook(renderMapData);
registerFitHandler(fitToCurrentResultsNow);
