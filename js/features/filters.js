import {
  PRIMARY_PROCESS_VALUES,
  SECONDARY_TREATMENT_VALUES,
  PRIMARY_PROCESS_FIELD,
  SECONDARY_TREATMENT_FIELD
} from '../core/config.js';
import { getUniqueSorted, countBy, setText } from '../core/utils.js';
import {
  getFilters,
  getView,
  getSnapshot,
  getDataset,
  updateViewerState,
  knownRegions,
  knownComunas,
  syncDashboardSummary,
  requestFitToCurrentResults,
  registerRenderHook,
  registerRegionChangeHook
} from '../core/state.js';

// Contadores y leyendas

// Actualiza el contador del encabezado y el total de cada capa.
function updateFilterCount() {
  const countEl = document.getElementById('filter-count');
  const primaryLegendEl = document.getElementById('legend-primary');
  const secondaryLegendEl = document.getElementById('legend-secondary');
  const snapshot = getSnapshot();
  const view = getView();
  const humedales = snapshot.humedales.filtered.length;
  const establecimientos = snapshot.establecimientos.filtered.length;
  if (primaryLegendEl) primaryLegendEl.textContent = humedales;
  if (secondaryLegendEl) secondaryLegendEl.textContent = establecimientos;
  if (!countEl) return;

  const primaryLabel = view.humedales ? `${humedales} humedales` : 'Humedales ocultos';

  if (!getDataset('establecimientos')) {
    const total = snapshot.humedales.all.length;
    countEl.textContent = view.humedales ? `${humedales} de ${total}` : primaryLabel;
    return;
  }

  const secondaryLabel = view.establecimientos
    ? `${establecimientos} est.`
    : 'SINADER oculto';
  countEl.textContent = `${primaryLabel} · ${secondaryLabel}`;
}

// Actualiza los contadores de los chips con las entidades que pasan los demás filtros.
function updateLegendCounts() {
  const snapshot = getSnapshot();
  if (!snapshot) return;
  const processCounts = countBy(snapshot.humedales.shared, PRIMARY_PROCESS_FIELD);
  setText('legend-municipal', processCounts['Municipal'] || 0);
  setText('legend-oficio', processCounts['de Oficio'] || 0);

  const treatmentCounts = countBy(snapshot.establecimientos.shared, SECONDARY_TREATMENT_FIELD);
  setText('legend-sec-eliminacion', treatmentCounts['Eliminación'] || 0);
  setText('legend-sec-valorizacion', treatmentCounts['Valorización'] || 0);
  setText('legend-sec-recepcion', treatmentCounts['Recepción y Almacenamiento'] || 0);
}

// Controles de filtro

// Reemplaza las opciones de un select, con una primera opción para 'todos'.
function fillSelect(select, values, allLabel) {
  if (!select) return;
  select.innerHTML = '';

  const allOption = document.createElement('option');
  allOption.value = '';
  allOption.textContent = allLabel;
  select.appendChild(allOption);

  values.forEach(({ value, label }) => {
    const option = document.createElement('option');
    option.value = value;
    option.textContent = label;
    select.appendChild(option);
  });
}

// Llena los selects de región y rubro con los datos cargados.
export function populateFilterControls() {
  const regionSelect = document.getElementById('filter-region');
  const rubroSelect = document.getElementById('filter-rubro');
  const regions = knownRegions();
  const secondaryData = getDataset('establecimientos');
  const secondaryFeatures = secondaryData && Array.isArray(secondaryData.features) ? secondaryData.features : [];
  const rubros = getUniqueSorted(secondaryFeatures.map((feature) => feature.properties && feature.properties.rubro));

  fillSelect(
    regionSelect,
    regions.map((region) => ({ value: region, label: region })),
    'Todas las regiones'
  );
  fillSelect(
    rubroSelect,
    rubros.map((rubro) => ({ value: rubro, label: rubro })),
    'Todos los rubros'
  );

  refreshComunaOptions();
  syncControls();
}

// Llena el select de comuna según la región elegida.
function refreshComunaOptions() {
  const comunaSelect = document.getElementById('filter-comuna');
  const filters = getFilters();
  const comunas = knownComunas(filters.region);
  fillSelect(
    comunaSelect,
    comunas.map((comuna) => ({ value: comuna, label: comuna })),
    'Todas las comunas'
  );
  if (comunaSelect) comunaSelect.value = filters.comuna || '';
}

// Refleja el estado en los controles. Nunca se lee el DOM para derivar datos.
function syncControls() {
  const searchInput = document.getElementById('filter-search');
  const regionSelect = document.getElementById('filter-region');
  const comunaSelect = document.getElementById('filter-comuna');
  const rubroSelect = document.getElementById('filter-rubro');
  const filters = getFilters();
  const view = getView();

  if (searchInput && document.activeElement !== searchInput) searchInput.value = filters.search;
  if (regionSelect) regionSelect.value = filters.region || '';
  if (comunaSelect) comunaSelect.value = filters.comuna || '';
  if (rubroSelect) rubroSelect.value = filters.rubro && filters.rubro.length ? filters.rubro[0] : '';

  syncLegendPressed('process', filters.proceso, PRIMARY_PROCESS_VALUES);
  syncLegendPressed('treatment', filters.tratamiento, SECONDARY_TREATMENT_VALUES);

  const primaryToggle = document.getElementById('toggle-primary');
  const secondaryToggle = document.getElementById('toggle-secondary');
  if (primaryToggle) primaryToggle.checked = view.humedales;
  if (secondaryToggle) secondaryToggle.checked = view.establecimientos;

  syncDashboardSummary();
}

// Refleja la selección de una categoría en el aria-pressed de sus chips.
function syncLegendPressed(attribute, selection) {
  document.querySelectorAll(`[data-${attribute}]`).forEach((button) => {
    const value = button.dataset[attribute];
    const pressed = !selection || selection.includes(value);
    button.setAttribute('aria-pressed', pressed ? 'true' : 'false');
  });
}

// Activa o desactiva un valor de categoría desde su chip.
export function toggleLegendValue(key, value) {
  const values = key === 'proceso' ? PRIMARY_PROCESS_VALUES : SECONDARY_TREATMENT_VALUES;
  const current = getFilters()[key];
  let next;
  if (!current) {
    next = values.filter((item) => item !== value);
  } else if (current.includes(value)) {
    next = current.filter((item) => item !== value);
  } else {
    next = [...current, value];
  }
  updateViewerState({ filters: { [key]: next } }, 'legend');
}

// Restablece filtros y visibilidad, y encuadra los resultados.
export function resetFilters() {
  updateViewerState({
    filters: {
      search: '',
      region: '',
      comuna: '',
      proceso: null,
      tratamiento: null,
      rubro: null
    },
    view: { humedales: true, establecimientos: true }
  }, 'reset');
  requestFitToCurrentResults();
}

registerRenderHook(syncControls);
registerRenderHook(updateFilterCount);
registerRenderHook(updateLegendCounts);
registerRegionChangeHook(refreshComunaOptions);
