// Escapa un valor para insertarlo como texto en HTML.
export function escapeHtml(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

// URL normalizada si usa http o https; si no, null.
export function safeUrl(value) {
  const raw = String(value ?? '').trim();
  if (!raw) return null;
  try {
    const url = new URL(raw);
    return url.protocol === 'http:' || url.protocol === 'https:' ? url.href : null;
  } catch {
    return null;
  }
}

// Recorta los textos de cada entidad y convierte ha a número. Modifica los datos recibidos.
export function normalizeProperties(data) {
  if (!data || !Array.isArray(data.features)) return;
  data.features.forEach((feature) => {
    const props = feature.properties;
    if (!props) return;
    Object.keys(props).forEach((key) => {
      if (typeof props[key] === 'string') {
        props[key] = props[key].trim();
      }
    });
    const area = Number(props.ha);
    if (Number.isFinite(area)) props.ha = area;
  });
}

// Textos no vacíos y sin repetir, en orden alfabético español.
export function getUniqueSorted(values) {
  return [...new Set(values.filter((value) => typeof value === 'string' && value.length > 0))]
    .sort((a, b) => a.localeCompare(b, 'es'));
}

// Cuenta entidades por valor de una propiedad; ignora valores vacíos.
export function countBy(features, key) {
  return features.reduce((counts, feature) => {
    const value = feature.properties ? feature.properties[key] : null;
    if (value) counts[value] = (counts[value] || 0) + 1;
    return counts;
  }, {});
}

// Hectáreas en formato es-CL, o '—' si el valor no es numérico.
export function formatArea(value) {
  const area = Number(value);
  if (!Number.isFinite(area)) return '—';
  return `${area.toLocaleString('es-CL', { maximumFractionDigits: 2 })} ha`;
}

// Toneladas en formato es-CL, o '—' si el valor no es numérico.
export function formatTonnage(value) {
  const tonnage = Number(value);
  if (!Number.isFinite(tonnage)) return '—';
  return `${tonnage.toLocaleString('es-CL', { maximumFractionDigits: 3 })} t`;
}

// Indica si el usuario pidió reducir las animaciones.
export function prefersReducedMotion() {
  return typeof window.matchMedia === 'function' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

// Extiende bounds con todas las posiciones de coordenadas GeoJSON, a cualquier profundidad.
export function extendBounds(bounds, coordinates) {
  if (!Array.isArray(coordinates)) return;
  if (typeof coordinates[0] === 'number') {
    bounds.extend(coordinates);
    return;
  }
  coordinates.forEach((coordinate) => extendBounds(bounds, coordinate));
}

// Copia de la entidad con la propiedad capa; no modifica la original.
export function withCapa(feature, capa) {
  return {
    type: 'Feature',
    geometry: feature.geometry,
    properties: { ...(feature.properties || {}), capa }
  };
}

// Descarga un Blob con el nombre de archivo indicado.
export function downloadBlob(blob, filename) {
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

// Asigna el texto de un elemento por id, si existe.
export function setText(id, value) {
  const el = document.getElementById(id);
  if (el) el.textContent = value;
}
