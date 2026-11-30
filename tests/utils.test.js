import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  escapeHtml,
  safeUrl,
  normalizeProperties,
  getUniqueSorted,
  countBy,
  formatArea,
  formatTonnage,
  extendBounds,
  withCapa
} from '../js/core/utils.js';

test('escapeHtml escapa los caracteres especiales de HTML', () => {
  assert.equal(escapeHtml(`<a href="x">'&'</a>`), '&lt;a href=&quot;x&quot;&gt;&#39;&amp;&#39;&lt;/a&gt;');
  assert.equal(escapeHtml(null), '');
  assert.equal(escapeHtml(42), '42');
});

test('safeUrl acepta solo http y https', () => {
  assert.equal(safeUrl('https://example.org/a'), 'https://example.org/a');
  assert.equal(safeUrl('  http://example.org  '), 'http://example.org/');
  assert.equal(safeUrl('javascript:alert(1)'), null);
  assert.equal(safeUrl('no es una url'), null);
  assert.equal(safeUrl(''), null);
});

test('normalizeProperties recorta textos y convierte ha a número', () => {
  const data = { features: [{ properties: { nombre: '  Laguna  ', ha: '12.5' } }, { properties: null }] };
  normalizeProperties(data);
  assert.deepEqual(data.features[0].properties, { nombre: 'Laguna', ha: 12.5 });
});

test('getUniqueSorted deduplica, descarta vacíos y ordena en español', () => {
  assert.deepEqual(getUniqueSorted(['Ñuble', 'Biobío', '', null, 'Araucanía', 'Biobío']), ['Araucanía', 'Biobío', 'Ñuble']);
});

test('countBy cuenta por propiedad e ignora valores vacíos', () => {
  const features = [{ properties: { t: 'A' } }, { properties: { t: 'A' } }, { properties: { t: 'B' } }, { properties: {} }];
  assert.deepEqual(countBy(features, 't'), { A: 2, B: 1 });
});

test('formatArea y formatTonnage usan formato chileno', () => {
  assert.equal(formatArea(1234.567), '1.234,57 ha');
  assert.equal(formatTonnage(1500), '1.500 t');
  assert.equal(formatArea('x'), '—');
  assert.equal(formatTonnage(undefined), '—');
});

test('extendBounds recorre coordenadas anidadas', () => {
  const points = [];
  const bounds = { extend: (point) => points.push(point) };
  extendBounds(bounds, [[[[1, 2], [3, 4]]], [[[5, 6]]]]);
  assert.deepEqual(points, [[1, 2], [3, 4], [5, 6]]);
});

test('withCapa agrega la capa sin mutar la entidad original', () => {
  const feature = { type: 'Feature', geometry: null, properties: { id: 1 } };
  const result = withCapa(feature, 'humedales');
  assert.deepEqual(result.properties, { id: 1, capa: 'humedales' });
  assert.deepEqual(feature.properties, { id: 1 });
});
