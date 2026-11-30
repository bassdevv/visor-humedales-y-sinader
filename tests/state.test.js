import { test, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import {
  matchesViewerFilters,
  setDataset,
  getDataset,
  getFilters,
  getView,
  getSnapshot,
  updateViewerState,
  renderViewer,
  registerRenderHook,
  knownRegions,
  knownComunas
} from '../js/core/state.js';

const humedal = (props) => ({ type: 'Feature', geometry: null, properties: props });

const HUMEDALES = {
  type: 'FeatureCollection',
  features: [
    humedal({ cod_humedal: 'HU-1', nombre_humedal: 'Laguna Grande', region: 'Biobío', comuna: 'Concepción', proceso_humedal_urbano: 'Municipal' }),
    humedal({ cod_humedal: 'HU-2', nombre_humedal: 'Estero Chico', region: 'Biobío', comuna: 'Talcahuano', proceso_humedal_urbano: 'de Oficio' }),
    humedal({ cod_humedal: 'HU-3', nombre_humedal: 'Laguna Azul', region: 'Valparaíso', comuna: 'Viña del Mar', proceso_humedal_urbano: 'Municipal' })
  ]
};

const ESTABLECIMIENTOS = {
  type: 'FeatureCollection',
  features: [
    humedal({ id_vu: 1, nombre: 'Planta Norte', razon_social: 'Áridos SpA', region: 'Biobío', comuna: 'Concepción', tratamiento: 'Eliminación', rubro: 'Construcción' }),
    humedal({ id_vu: 2, nombre: 'Planta Sur', razon_social: 'Reciclajes Ltda', region: 'Valparaíso', comuna: 'Viña del Mar', tratamiento: 'Valorización', rubro: 'Minería' })
  ]
};

// El render se agenda con setTimeout cuando no existe requestAnimationFrame.
const nextRender = () => new Promise((resolve) => setTimeout(resolve, 5));

const renders = [];
registerRenderHook((origin) => renders.push(origin));

beforeEach(async () => {
  setDataset('humedales', HUMEDALES);
  setDataset('establecimientos', ESTABLECIMIENTOS);
  updateViewerState({
    filters: { search: '', region: '', comuna: '', proceso: null, tratamiento: null, rubro: null },
    view: { humedales: true, establecimientos: true }
  }, 'reset');
  await nextRender();
  renderViewer('load');
  renders.length = 0;
});

test('matchesViewerFilters: búsqueda en los campos de cada capa', () => {
  const props = HUMEDALES.features[0].properties;
  assert.equal(matchesViewerFilters('humedales', props, undefined, { search: 'laguna' }), true);
  assert.equal(matchesViewerFilters('humedales', props, undefined, { search: 'hu-1' }), true);
  assert.equal(matchesViewerFilters('humedales', props, undefined, { search: 'estero' }), false);
  assert.equal(matchesViewerFilters('establecimientos', ESTABLECIMIENTOS.features[0].properties, undefined, { search: 'áridos' }), true);
});

test('matchesViewerFilters: región y comuna', () => {
  const props = HUMEDALES.features[0].properties;
  assert.equal(matchesViewerFilters('humedales', props, undefined, { region: 'Biobío' }), true);
  assert.equal(matchesViewerFilters('humedales', props, undefined, { region: 'Biobío', comuna: 'Talcahuano' }), false);
});

test('matchesViewerFilters: null es "todas", [] es "ninguna"', () => {
  const props = HUMEDALES.features[0].properties;
  assert.equal(matchesViewerFilters('humedales', props, undefined, { proceso: null }), true);
  assert.equal(matchesViewerFilters('humedales', props, undefined, { proceso: [] }), false);
  assert.equal(matchesViewerFilters('humedales', props, undefined, { proceso: ['Municipal'] }), true);
  assert.equal(matchesViewerFilters('humedales', props, undefined, { proceso: ['de Oficio'] }), false);
});

test('matchesViewerFilters: omitKey ignora esa categoría', () => {
  const props = HUMEDALES.features[0].properties;
  assert.equal(matchesViewerFilters('humedales', props, 'proceso', { proceso: [] }), true);
});

test('matchesViewerFilters: cada capa aplica solo sus categorías', () => {
  const humedalProps = HUMEDALES.features[0].properties;
  assert.equal(matchesViewerFilters('humedales', humedalProps, undefined, { rubro: ['Minería'], tratamiento: [] }), true);
  const estProps = ESTABLECIMIENTOS.features[0].properties;
  assert.equal(matchesViewerFilters('establecimientos', estProps, undefined, { rubro: ['Minería'] }), false);
  assert.equal(matchesViewerFilters('establecimientos', estProps, undefined, { proceso: [] }), true);
});

test('regiones y comunas conocidas salen de ambas capas', () => {
  assert.deepEqual(knownRegions(), ['Biobío', 'Valparaíso']);
  assert.deepEqual(knownComunas('Biobío'), ['Concepción', 'Talcahuano']);
});

test('updateViewerState normaliza búsqueda, región, comuna y categorías', () => {
  updateViewerState({ filters: { search: '  LAGUNA ', region: 'Inexistente', comuna: 'Concepción' } });
  assert.equal(getFilters().search, 'laguna');
  assert.equal(getFilters().region, '');
  assert.equal(getFilters().comuna, 'Concepción');

  updateViewerState({ filters: { region: 'Valparaíso', comuna: 'Concepción' } });
  assert.equal(getFilters().comuna, '', 'una comuna de otra región se descarta');

  updateViewerState({ filters: { proceso: ['Municipal', 'de Oficio', 'Municipal'] } });
  assert.equal(getFilters().proceso, null, 'todas las categorías equivale a sin filtro');

  updateViewerState({ filters: { tratamiento: ['Valorización', 'Desconocido'] } });
  assert.deepEqual(getFilters().tratamiento, ['Valorización']);

  updateViewerState({ filters: { tratamiento: [] } });
  assert.deepEqual(getFilters().tratamiento, [], 'ninguna categoría es un estado válido');
});

test('los filtros y la vista se entregan congelados', () => {
  const filters = getFilters();
  assert.ok(Object.isFrozen(filters));
  assert.ok(Object.isFrozen(getView()));
  updateViewerState({ filters: { rubro: ['Minería'] } });
  assert.ok(Object.isFrozen(getFilters().rubro));
  assert.notEqual(getFilters(), filters, 'cada actualización entrega una copia nueva');
  assert.equal(filters.rubro, null, 'la copia anterior no cambia');
});

test('varias actualizaciones seguidas producen un solo render', async () => {
  updateViewerState({ filters: { search: 'la' } }, 'search');
  updateViewerState({ filters: { search: 'lag' } }, 'search');
  updateViewerState({ filters: { region: 'Biobío' } }, 'region');
  await nextRender();
  assert.equal(renders.length, 1);
  assert.equal(getSnapshot().humedales.filtered.length, 1);
});

test('un estado sin cambios no vuelve a renderizar', async () => {
  updateViewerState({ filters: { region: '' } });
  await nextRender();
  assert.equal(renders.length, 0);
});

test('el snapshot reutiliza la capa cuyos filtros no cambiaron', async () => {
  const before = getSnapshot();
  updateViewerState({ filters: { tratamiento: ['Eliminación'] } });
  await nextRender();
  const after = getSnapshot();
  assert.equal(after.humedales, before.humedales, 'tratamiento no afecta a humedales');
  assert.notEqual(after.establecimientos, before.establecimientos);
  assert.equal(after.establecimientos.filtered.length, 1);
  assert.equal(after.establecimientos.shared.length, 2, 'shared omite la categoría de la leyenda');
});

test('setDataset invalida la derivación de esa capa', () => {
  const before = getSnapshot().humedales;
  setDataset('humedales', { type: 'FeatureCollection', features: HUMEDALES.features.slice(0, 1) });
  renderViewer('load');
  assert.notEqual(getSnapshot().humedales, before);
  assert.equal(getSnapshot().humedales.all.length, 1);
  assert.equal(getDataset('humedales').features.length, 1);
});

test('setDataset rechaza capas desconocidas', () => {
  assert.throws(() => setDataset('otra', {}), /Capa desconocida/);
});

test('la visibilidad no altera los datos filtrados', async () => {
  const before = getSnapshot();
  updateViewerState({ view: { establecimientos: false } });
  await nextRender();
  assert.equal(getView().establecimientos, false);
  assert.equal(getSnapshot().establecimientos, before.establecimientos);
});
