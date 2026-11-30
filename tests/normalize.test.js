import { test, mock } from 'node:test';
import assert from 'node:assert/strict';
import { normalizeSecondaryData, warnDuplicateIds } from '../js/data/normalize.js';

const point = (coordinates, props = {}) => ({ type: 'Feature', geometry: { type: 'Point', coordinates }, properties: props });

test('normalizeSecondaryData descarta geometrías que no son puntos válidos', () => {
  const data = {
    features: [
      point([-73, -36]),
      point(['x', -36]),
      point([-73]),
      { type: 'Feature', geometry: { type: 'Polygon', coordinates: [] }, properties: {} },
      { type: 'Feature', geometry: null, properties: {} },
      null
    ]
  };
  normalizeSecondaryData(data);
  assert.equal(data.features.length, 1);
});

test('normalizeSecondaryData limpia y tipa las propiedades', () => {
  const data = {
    features: [
      point([-73, -36], { nombre: '  Planta  ', region: "Libertador Gral. Bernardo O'Higgins", toneladas: '12.5', id_vu: '42' }),
      point([-73, -36], { toneladas: 'sin dato', id_vu: 'abc' })
    ]
  };
  normalizeSecondaryData(data);
  const [first, second] = data.features.map((feature) => feature.properties);
  assert.equal(first.nombre, 'Planta');
  assert.equal(first.region, "Libertador General Bernardo O'Higgins");
  assert.equal(first.toneladas, 12.5);
  assert.equal(first.id_vu, 42);
  assert.equal(second.toneladas, 0, 'un tonelaje inválido cuenta como 0');
  assert.equal(second.id_vu, 'abc', 'un id no numérico se conserva');
});

test('warnDuplicateIds cuenta repetidos e ignora ids vacíos', (t) => {
  const warn = t.mock.method(console, 'warn', () => {});
  const data = { features: [{ properties: { id: 1 } }, { properties: { id: 1 } }, { properties: { id: 2 } }, { properties: { id: '' } }, { properties: { id: '' } }, { properties: null }] };
  assert.equal(warnDuplicateIds(data, 'id', 'Prueba'), 1);
  assert.equal(warn.mock.callCount(), 1);
  assert.match(warn.mock.calls[0].arguments[0], /1 identificadores repetidos/);
});

test('warnDuplicateIds no avisa si los ids son únicos', (t) => {
  const warn = t.mock.method(console, 'warn', () => {});
  assert.equal(warnDuplicateIds({ features: [{ properties: { id: 1 } }, { properties: { id: 2 } }] }, 'id', 'Prueba'), 0);
  assert.equal(warn.mock.callCount(), 0);
});
