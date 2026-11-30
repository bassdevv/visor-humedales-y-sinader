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

// Regenera las copias congeladas que entregan getFilters() y getView().
function freezeFilters() {
  const copy = { ...viewerState.filters };
  ['proceso', 'tratamiento', 'rubro'].forEach((key) => {
    if (Array.isArray(copy[key])) copy[key] = Object.freeze([...copy[key]]);
  });
  frozenFilters = Object.freeze(copy);
  frozenView = Object.freeze({ ...viewerState.view });
}

freezeFilters();

// Filtros vigentes, congelados.
export function getFilters() {
  return frozenFilters;
}

// Visibilidad de cada capa, congelada.
export function getView() {
  return frozenView;
}

// Último snapshot derivado, o null antes del primer render.
export function getSnapshot() {
  return snapshot;
}

// GeoJSON cargado de la capa ('humedales' o 'establecimientos'), o null.
export function getDataset(capa) {
  return datasets[capa] || null;
}

// Registra el GeoJSON de una capa e invalida su derivación.
export function setDataset(capa, data) {
  if (!(capa in datasets)) throw new Error(`Capa desconocida: ${capa}`);
  datasets[capa] = data;
  layerCache[capa] = null;
}

// Entidades de la capa, o arreglo vacío si no está cargada.
function datasetFeatures(capa) {
  const data = datasets[capa];
  return data && Array.isArray(data.features) ? data.features : [];
}

// Registra una vista que se ejecuta en cada render con el origen del cambio.
export function registerRenderHook(fn) {
  renderHooks.push(fn);
}

// Registra una función que se ejecuta al cambiar el filtro de región.
export function registerRegionChangeHook(fn) {
  regionChangeHooks.push(fn);
}

// Define la función de encuadre que usa requestFitToCurrentResults().
export function registerFitHandler(fn) {
  fitHandler = fn;
}

// Define la función que calcula los datos de los gráficos dentro del snapshot.
export function registerChartDataBuilder(fn) {
  chartDataBuilder = fn;
}

// null acepta todo, [] no acepta nada y un arreglo acepta solo sus valores.
function isCategorySelected(selection, value) {
  if (!selection) return true;
  if (Array.isArray(selection) && selection.length === 0) return false;
  return selection.includes(value);
}

// Único predicado de filtrado: lo comparten mapa, gráficos, contadores y exportación.
// omitKey ignora esa categoría; filters permite evaluar filtros distintos de los vigentes.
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

// Entidades de la capa que pasan los filtros vigentes, sin la categoría omitKey si se indica.
function filterLayer(capa, omitKey) {
  return datasetFeatures(capa).filter((feature) => matchesViewerFilters(capa, feature.properties || {}, omitKey));
}

// Entidades de ambas capas.
function getSharedFeatures() {
  return [...datasetFeatures('humedales'), ...datasetFeatures('establecimientos')];
}

// Regiones presentes en las capas cargadas, en orden alfabético.
export function knownRegions() {
  return getUniqueSorted(getSharedFeatures().map((feature) => feature.properties && feature.properties.region));
}

// Comunas presentes en las capas cargadas; con región, solo las de esa región.
export function knownComunas(region) {
  return getUniqueSorted(
    getSharedFeatures()
      .filter((feature) => !region || (feature.properties && feature.properties.region) === region)
      .map((feature) => feature.properties && feature.properties.comuna)
  );
}

// Firma de los filtros que afectan a una capa: los comunes más sus categorías.
function layerSignature(capa) {
  const keys = ['search', 'region', 'comuna', ...LAYER_FILTERS[capa].categories.map((category) => category.key)];
  return JSON.stringify(keys.map((key) => viewerState.filters[key]));
}

// Deriva all, shared y filtered de una capa. Si sus filtros no cambiaron reutiliza el
// resultado anterior, de modo que las vistas puedan comparar por identidad.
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

// Construye el snapshot congelado de ambas capas y los datos de los gráficos.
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

// Firma de filtros y vista; permite omitir renders sin cambios.
function viewerSignature() {
  return JSON.stringify({ filters: viewerState.filters, view: viewerState.view });
}

// Ejecuta el render pendiente si el estado cambió y luego el encuadre solicitado.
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

// Agenda un único render para el próximo frame y conserva el último origen.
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

// Deduplica y valida una selección. Si incluye todos los valores devuelve null (sin filtro).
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

// Normaliza tipos y búsqueda, y descarta región o comuna que no existan en los datos.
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

// Único punto de mutación del estado. patch: { filters, view }; origin: control que originó el cambio.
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

// Pide encuadrar los resultados después del render pendiente, con el snapshot vigente.
export function requestFitToCurrentResults() {
  pendingFit = true;
  scheduleViewerRender();
}

// Escribe en el dashboard el resumen de filtros activos y capas ocultas.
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
