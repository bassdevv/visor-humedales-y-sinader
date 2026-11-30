import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  aggregateRegionTreatment,
  aggregateComunaPressure,
  aggregateRubroTreatment,
  buildChartData
} from '../js/features/chart-data.js';

const est = (region, comuna, tratamiento, toneladas, rubro = 'Construcción') => ({
  properties: { region, comuna, tratamiento, toneladas, rubro }
});
const hum = (region, comuna, ha) => ({ properties: { region, comuna, ha } });

test('aggregateRegionTreatment suma por región y tratamiento, de mayor a menor', () => {
  const rows = aggregateRegionTreatment([
    est('Biobío', 'Concepción', 'Eliminación', 10),
    est('Biobío', 'Concepción', 'Valorización', 5),
    est('Valparaíso', 'Viña del Mar', 'Eliminación', 40),
    est('Valparaíso', 'Viña del Mar', 'Otro', 2),
    est(undefined, undefined, 'Eliminación', 1)
  ]);
  assert.deepEqual(rows.map((row) => row.region), ['Valparaíso', 'Biobío', 'Sin región']);
  assert.deepEqual(rows[0].values, { 'Eliminación': 40, 'Sin clasificar': 2 });
  assert.equal(rows[1].total, 15);
});

test('aggregateComunaPressure cruza ambas capas por región y comuna', () => {
  const { points, medians } = aggregateComunaPressure({
    humedales: { filtered: [hum('Biobío', 'Concepción', 10), hum('Biobío', 'Concepción', 5), hum('Biobío', 'Talcahuano', 3), hum('Valparaíso', 'Concepción', 8)] },
    establecimientos: { filtered: [est('Biobío', 'Concepción', 'Eliminación', 100), est('Biobío', 'Concepción', 'Eliminación', 50), est('Valparaíso', 'Concepción', 'Eliminación', 7)] }
  });
  const byKey = Object.fromEntries(points.map((p) => [`${p.region}/${p.comuna}`, p]));
  assert.deepEqual(Object.keys(byKey).sort(), ['Biobío/Concepción', 'Valparaíso/Concepción'], 'sin toneladas no hay punto');
  assert.equal(byKey['Biobío/Concepción'].x, 15);
  assert.equal(byKey['Biobío/Concepción'].y, 150);
  assert.equal(byKey['Biobío/Concepción'].count, 2);
  assert.equal(medians.x, (15 + 8) / 2);
  assert.equal(medians.y, (150 + 7) / 2);
});

test('aggregateComunaPressure acota el radio de las burbujas', () => {
  const many = Array.from({ length: 500 }, () => est('Biobío', 'Concepción', 'Eliminación', 1));
  const { points } = aggregateComunaPressure({
    humedales: { filtered: [hum('Biobío', 'Concepción', 1), hum('Biobío', 'Talcahuano', 1)] },
    establecimientos: { filtered: [...many, est('Biobío', 'Talcahuano', 'Eliminación', 1)] }
  });
  const radii = points.map((p) => p.r);
  assert.equal(Math.max(...radii), 20);
  assert.equal(Math.min(...radii), 4);
});

test('aggregateComunaPressure sin datos devuelve medianas NaN', () => {
  const { points, medians } = aggregateComunaPressure({ humedales: { filtered: [] }, establecimientos: { filtered: [] } });
  assert.equal(points.length, 0);
  assert.ok(Number.isNaN(medians.x) && Number.isNaN(medians.y));
});

test('aggregateRubroTreatment muestra 10 rubros y agrupa el resto en "Otros"', () => {
  const features = Array.from({ length: 13 }, (_, i) => est('Biobío', 'Concepción', i % 2 ? 'Eliminación' : 'Valorización', 100 - i, `Rubro ${i}`));
  const { labels, rows } = aggregateRubroTreatment(features);
  assert.equal(labels.length, 11);
  assert.equal(labels[10], 'Otros');
  assert.equal(rows[10].total, 90 + 89 + 88);
  rows.forEach((row) => {
    const sum = Object.values(row.percent).reduce((a, b) => a + b, 0);
    assert.ok(Math.abs(sum - 100) < 1e-9, `${row.rubro} suma 100 %`);
  });
});

test('los totales de los gráficos coinciden con los establecimientos filtrados', () => {
  const establecimientos = [
    est('Biobío', 'Concepción', 'Eliminación', 10.5, 'A'),
    est('Valparaíso', 'Viña del Mar', 'Valorización', 4, 'B'),
    est('Valparaíso', 'Viña del Mar', 'Recepción y Almacenamiento', 1.25, 'C')
  ];
  const data = buildChartData({ humedales: { filtered: [] }, establecimientos: { filtered: establecimientos } });
  const expected = 15.75;
  assert.equal(data.regionTreatment.reduce((sum, row) => sum + row.total, 0), expected);
  assert.equal(data.rubroTreatment.rows.reduce((sum, row) => sum + row.total, 0), expected);
});
