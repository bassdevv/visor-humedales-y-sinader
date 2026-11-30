import { LAYER_FILTERS, PRIMARY_PROCESS_VALUES, SECONDARY_TREATMENT_VALUES } from './config.js';
import { getUniqueSorted } from './utils.js';

// Estado central: solo este módulo lo muta; el resto lee copias congeladas.
const viewerState = {
  filters: {
    search: '',
    region: '',
    comuna: '',
    proceso: null,
    tratamiento: null,
    rubro: null
  },
  view: {
    humedales: true,
    establecimientos: true
  }
};

const datasets = {
  humedales: null,
  establecimientos: null
};

let snapshot = null;
const layerCache = { humedales: null, establecimientos: null };
let frozenFilters = null;
let frozenView = null;

const renderHooks = [];
const regionChangeHooks = [];
let fitHandler = null;
let chartDataBuilder = () => ({});

function freezeFilters() {
  const copy = { ...viewerState.filters };
  ['proceso', 'tratamiento', 'rubro'].forEach((key) => {
    if (Array.isArray(copy[key])) copy[key] = Object.freeze([...copy[key]]);
  });
  frozenFilters = Object.freeze(copy);
  frozenView = Object.freeze({ ...viewerState.view });
}

freezeFilters();

export function getFilters() {
  return frozenFilters;
}

export function getView() {
  return frozenView;
}

export function getSnapshot() {
  return snapshot;
}

export function getDataset(capa) {
  return datasets[capa] || null;
}

export function setDataset(capa, data) {
  if (!(capa in datasets)) throw new Error(`Capa desconocida: ${capa}`);
  datasets[capa] = data;
  layerCache[capa] = null;
}

function datasetFeatures(capa) {
  const data = datasets[capa];
  return data && Array.isArray(data.features) ? data.features : [];
}

export function registerRenderHook(fn) {
  renderHooks.push(fn);
}

export function registerRegionChangeHook(fn) {
  regionChangeHooks.push(fn);
}

export function registerFitHandler(fn) {
  fitHandler = fn;
}

export function registerChartDataBuilder(fn) {
  chartDataBuilder = fn;
}

function isCategorySelected(selection, value) {
  if (!selection) return true;
  if (Array.isArray(selection) && selection.length === 0) return false;
  return selection.includes(value);
}

// Único predicado de filtrado: lo comparten mapa, gráficos, contadores y exportación.
export function matchesViewerFilters(capa, props, omitKey, filters = viewerState.filters) {
  const config = LAYER_FILTERS[capa];
  if (!config) return true;

  if (filters.search) {
    const haystack = config.searchFields
      .map((field) => (props[field] === undefined || props[field] === null ? '' : String(props[field])))
      .join(' ')
      .toLocaleLowerCase('es-CL');
    if (!haystack.includes(filters.search)) return false;
  }

  if (filters.region && props.region !== filters.region) return false;
  if (filters.comuna && props.comuna !== filters.comuna) return false;

  return config.categories.every((category) => {
    if (category.key === omitKey) return true;
    return isCategorySelected(filters[category.key], props[category.field]);
  });
}

function filterLayer(capa, omitKey) {
  return datasetFeatures(capa).filter((feature) => matchesViewerFilters(capa, feature.properties || {}, omitKey));
}

function getSharedFeatures() {
  return [...datasetFeatures('humedales'), ...datasetFeatures('establecimientos')];
}

export function knownRegions() {
  return getUniqueSorted(getSharedFeatures().map((feature) => feature.properties && feature.properties.region));
}

export function knownComunas(region) {
  return getUniqueSorted(
    getSharedFeatures()
      .filter((feature) => !region || (feature.properties && feature.properties.region) === region)
      .map((feature) => feature.properties && feature.properties.comuna)
  );
}

// Filtros que afectan a una capa: los comunes más sus categorías propias.
function layerSignature(capa) {
  const keys = ['search', 'region', 'comuna', ...LAYER_FILTERS[capa].categories.map((category) => category.key)];
  return JSON.stringify(keys.map((key) => viewerState.filters[key]));
}

// Reutiliza la derivación previa si no cambió ningún filtro de la capa, de modo
// que las vistas puedan comparar por identidad y omitir trabajo.
function deriveLayer(capa, sharedOmitKey) {
  const signature = layerSignature(capa);
  const cached = layerCache[capa];
  if (cached && cached.signature === signature) return cached.result;
  const result = Object.freeze({
    all: datasetFeatures(capa),
    shared: filterLayer(capa, sharedOmitKey),
    filtered: filterLayer(capa)
  });
  layerCache[capa] = { signature, result };
  return result;
}

function deriveViewerData() {
  const derived = {
    humedales: deriveLayer('humedales', 'proceso'),
    establecimientos: deriveLayer('establecimientos', 'tratamiento')
  };
  derived.charts = chartDataBuilder(derived);
  return Object.freeze(derived);
}

// Pipeline único de renderizado: deriva una vez y alimenta todas las vistas.
export function renderViewer(origin) {
  snapshot = deriveViewerData();
  lastRenderSignature = viewerSignature();
  renderHooks.forEach((fn) => fn(origin));
}

// Coalescencia por frame: varias mutaciones del mismo frame producen un solo render.
let renderQueued = false;
let pendingOrigin = null;
let pendingFit = false;
let lastRenderSignature = null;

function viewerSignature() {
  return JSON.stringify({ filters: viewerState.filters, view: viewerState.view });
}

// Ejecuta el render pendiente del frame.
function flushViewerRender() {
  renderQueued = false;
  const origin = pendingOrigin;
  pendingOrigin = null;
  const signature = viewerSignature();
  if (signature !== lastRenderSignature) {
    renderViewer(origin);
  }
  if (pendingFit) {
    pendingFit = false;
    if (fitHandler) fitHandler();
  }
}

function scheduleViewerRender(origin) {
  if (origin !== undefined) pendingOrigin = origin;
  if (renderQueued) return;
  renderQueued = true;
  if (typeof requestAnimationFrame === 'function') {
    requestAnimationFrame(flushViewerRender);
  } else {
    setTimeout(flushViewerRender, 0);
  }
}

function normalizeCategorySelection(selection, values) {
  if (selection === null || selection === undefined) return null;
  if (!Array.isArray(selection)) return null;
  let deduped = [...new Set(selection)];
  if (values) {
    deduped = deduped.filter((value) => values.includes(value));
    if (deduped.length === values.length) return null;
  }
  // Un arreglo vacío es un estado válido: "ninguna categoría seleccionada".
  return deduped;
}

function normalizeViewerFilters(next) {
  const out = { ...next };
  out.search = typeof out.search === 'string' ? out.search.trim().toLocaleLowerCase('es-CL') : '';
  out.region = typeof out.region === 'string' ? out.region : '';
  out.comuna = typeof out.comuna === 'string' ? out.comuna : '';

  if (out.region && !knownRegions().includes(out.region)) out.region = '';
  if (out.comuna && !knownComunas(out.region).includes(out.comuna)) out.comuna = '';

  out.proceso = normalizeCategorySelection(out.proceso, PRIMARY_PROCESS_VALUES);
  out.tratamiento = normalizeCategorySelection(out.tratamiento, SECONDARY_TREATMENT_VALUES);
  out.rubro = normalizeCategorySelection(out.rubro, null);

  return out;
}

// Único punto de mutación del estado central.
export function updateViewerState(patch, origin) {
  const regionChanged = Boolean(patch && patch.filters && patch.filters.region !== undefined);

  if (patch && patch.filters) {
    Object.assign(viewerState.filters, normalizeViewerFilters({ ...viewerState.filters, ...patch.filters }));
  }
  if (patch && patch.view) {
    Object.assign(viewerState.view, patch.view);
  }
  freezeFilters();

  if (regionChanged) regionChangeHooks.forEach((fn) => fn());

  scheduleViewerRender(origin);
}

// Diferido: encuadra después del render pendiente para usar el snapshot vigente.
export function requestFitToCurrentResults() {
  pendingFit = true;
  scheduleViewerRender();
}

export function syncDashboardSummary() {
  const el = document.getElementById('dashboard-summary');
  if (!el) return;
  const { filters, view } = viewerState;
  const parts = [];
  if (filters.search) parts.push(`Buscar: "${filters.search}"`);
  if (filters.region) parts.push(`Región: ${filters.region}`);
  if (filters.comuna) parts.push(`Comuna: ${filters.comuna}`);
  if (filters.proceso) parts.push(`Proceso: ${filters.proceso.join(', ') || 'ninguno'}`);
  if (filters.tratamiento) parts.push(`Tratamiento: ${filters.tratamiento.join(', ') || 'ninguno'}`);
  if (filters.rubro) parts.push(`Rubro: ${filters.rubro.join(', ')}`);
  if (!view.humedales) parts.push('Capa humedales oculta');
  if (!view.establecimientos) parts.push('Capa SINADER oculta');
  el.textContent = parts.length ? parts.join(' · ') : 'Sin filtros activos';
}
