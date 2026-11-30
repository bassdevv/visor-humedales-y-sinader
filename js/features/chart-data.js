import { SECONDARY_TREATMENT_VALUES } from '../core/config.js';

// Agregaciones de los gráficos: funciones puras sobre el snapshot derivado.

// Toneladas por región y tratamiento, de mayor a menor total.
export function aggregateRegionTreatment(features) {
  const grouped = new Map();
  features.forEach((feature) => {
    const props = feature.properties || {};
    const region = props.region || 'Sin región';
    const treatment = SECONDARY_TREATMENT_VALUES.includes(props.tratamiento) ? props.tratamiento : 'Sin clasificar';
    const value = Number(props.toneladas) || 0;
    if (!grouped.has(region)) grouped.set(region, { region, total: 0, values: {} });
    const entry = grouped.get(region);
    entry.values[treatment] = (entry.values[treatment] || 0) + value;
    entry.total += value;
  });
  return [...grouped.values()].sort((a, b) => b.total - a.total);
}

// Superficie de humedales y toneladas por región y comuna. Incluye solo comunas con
// ambos valores y calcula las medianas de cada eje.
export function aggregateComunaPressure(snapshot) {
  // Clave compuesta: el mismo nombre de comuna puede existir en regiones distintas.
  const keyOf = (props) => `${props.region || ''}\u0000${props.comuna || ''}`;
  const haMap = new Map();
  const tonMap = new Map();
  const countMap = new Map();

  snapshot.humedales.filtered.forEach((feature) => {
    const props = feature.properties || {};
    const key = keyOf(props);
    haMap.set(key, (haMap.get(key) || 0) + (Number(props.ha) || 0));
  });
  snapshot.establecimientos.filtered.forEach((feature) => {
    const props = feature.properties || {};
    const key = keyOf(props);
    tonMap.set(key, (tonMap.get(key) || 0) + (Number(props.toneladas) || 0));
    countMap.set(key, (countMap.get(key) || 0) + 1);
  });

  const points = [];
  haMap.forEach((ha, key) => {
    const ton = tonMap.get(key) || 0;
    if (ha > 0 && ton > 0) {
      const [region, comuna] = key.split('\u0000');
      const count = countMap.get(key) || 0;
      points.push({
        x: ha,
        y: ton,
        r: Math.max(4, Math.min(20, Math.sqrt(count) * 1.8)),
        region,
        comuna,
        count
      });
    }
  });

  // Mediana de una lista; NaN si está vacía.
  const median = (values) => {
    if (!values.length) return NaN;
    const sorted = [...values].sort((a, b) => a - b);
    const mid = Math.floor(sorted.length / 2);
    return sorted.length % 2 ? sorted[mid] : (sorted[mid - 1] + sorted[mid]) / 2;
  };

  return {
    points,
    medians: { x: median(points.map((p) => p.x)), y: median(points.map((p) => p.y)) }
  };
}

// Toneladas y porcentaje por rubro y tratamiento: los 10 rubros con más toneladas y el
// resto agrupado en "Otros".
export function aggregateRubroTreatment(features) {
  const grouped = new Map();
  features.forEach((feature) => {
    const props = feature.properties || {};
    const rubro = props.rubro || 'Sin rubro';
    const treatment = SECONDARY_TREATMENT_VALUES.includes(props.tratamiento) ? props.tratamiento : 'Sin clasificar';
    const value = Number(props.toneladas) || 0;
    if (!grouped.has(rubro)) grouped.set(rubro, { rubro, total: 0, values: {} });
    const entry = grouped.get(rubro);
    entry.values[treatment] = (entry.values[treatment] || 0) + value;
    entry.total += value;
  });

  const sorted = [...grouped.values()].sort((a, b) => b.total - a.total);
  const rows = sorted.slice(0, 10).map((entry) => ({ rubro: entry.rubro, total: entry.total, values: { ...entry.values } }));
  const rest = sorted.slice(10);
  if (rest.length) {
    const other = { rubro: 'Otros', total: 0, values: {} };
    rest.forEach((entry) => {
      other.total += entry.total;
      Object.entries(entry.values).forEach(([treatment, value]) => {
        other.values[treatment] = (other.values[treatment] || 0) + value;
      });
    });
    rows.push(other);
  }

  return {
    labels: rows.map((row) => row.rubro),
    rows: rows.map((row) => ({
      rubro: row.rubro,
      total: row.total,
      values: { ...row.values },
      percent: Object.fromEntries(
        SECONDARY_TREATMENT_VALUES.map((treatment) => [
          treatment,
          row.total > 0 ? ((row.values[treatment] || 0) / row.total) * 100 : 0
        ])
      )
    }))
  };
}

// Datos de los tres gráficos a partir del snapshot.
export function buildChartData(snapshot) {
  return {
    regionTreatment: aggregateRegionTreatment(snapshot.establecimientos.filtered),
    comunaPressure: aggregateComunaPressure(snapshot),
    rubroTreatment: aggregateRubroTreatment(snapshot.establecimientos.filtered)
  };
}
