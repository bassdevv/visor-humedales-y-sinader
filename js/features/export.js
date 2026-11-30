import { EXPORT_CONFIG } from '../core/config.js';
import { getFilters, getView, getSnapshot, registerRenderHook } from '../core/state.js';
import { withCapa, downloadBlob } from '../core/utils.js';

let shpWritePromise = null;
let exportInProgress = false;

// Entidades filtradas de las capas visibles, con su capa en las propiedades.
export function getExportableFeatures() {
  const snapshot = getSnapshot();
  const view = getView();
  const features = [];
  if (!snapshot) return features;
  if (view.humedales) {
    snapshot.humedales.filtered.forEach((feature) => features.push(withCapa(feature, 'humedales')));
  }
  if (view.establecimientos) {
    snapshot.establecimientos.filtered.forEach((feature) => features.push(withCapa(feature, 'establecimientos')));
  }
  return features;
}

// Nombre del archivo con prefijo y fecha.
function exportFilename(extension) {
  const date = new Date().toISOString().slice(0, 10);
  return `${EXPORT_CONFIG.filenamePrefix}_${date}.${extension}`;
}

// Metadatos del GeoJSON exportado: fecha, fuente, conteos y filtros aplicados.
function buildExportMetadata(features) {
  const filters = getFilters();
  const view = getView();
  return {
    generado: new Date().toISOString(),
    fuente: 'Humedales Urbanos y Establecimientos SINADER (MMA · SIMBIO + SINADER 2024)',
    conteo: {
      humedales: features.filter((f) => f.properties.capa === 'humedales').length,
      establecimientos: features.filter((f) => f.properties.capa === 'establecimientos').length
    },
    filtros: {
      busqueda: filters.search || null,
      region: filters.region || null,
      comuna: filters.comuna || null,
      proceso: filters.proceso,
      tratamiento: filters.tratamiento,
      rubro: filters.rubro,
      grupoHumedalesVisible: view.humedales,
      grupoSinaderVisible: view.establecimientos
    }
  };
}

// Descarga shp-write la primera vez que se exporta a Shapefile.
function loadShpWrite() {
  if (!shpWritePromise) {
    shpWritePromise = import('@mapbox/shp-write')
      .then((module) => module.default || module)
      .catch(() => {
        shpWritePromise = null;
        throw new Error('No se pudo cargar la librería de Shapefile');
      });
  }
  return shpWritePromise;
}

// Propiedades con los nombres y tipos de campo del Shapefile de su capa.
function toShapefileProperties(properties, capa) {
  const fieldMap = EXPORT_CONFIG.shpFields[capa] || [];
  const out = {};
  fieldMap.forEach(([source, target]) => {
    const value = properties[source];
    if (value === undefined || value === null || value === '') {
      out[target] = '';
    } else if (EXPORT_CONFIG.numericFields.includes(target)) {
      out[target] = Number(value);
    } else {
      out[target] = String(value);
    }
  });
  return out;
}

// Colección con las propiedades adaptadas al Shapefile.
function buildShapefileGeojson(features) {
  return {
    type: 'FeatureCollection',
    features: features.map((feature) => ({
      type: 'Feature',
      geometry: feature.geometry,
      properties: toShapefileProperties(feature.properties || {}, feature.properties && feature.properties.capa)
    }))
  };
}

// Muestra un mensaje de estado de la exportación.
function setExportStatus(kind, message) {
  const el = document.getElementById('export-status');
  if (!el) return;
  el.textContent = message || '';
  el.className = `mt-1 min-h-[0.85rem] text-[10px] leading-tight ${EXPORT_CONFIG.statusClasses[kind] || EXPORT_CONFIG.statusClasses.idle}`;
}

// Habilita o deshabilita los botones de exportación.
function setExportButtonsDisabled(disabled) {
  ['btn-export-geojson', 'btn-export-shp'].forEach((id) => {
    const btn = document.getElementById(id);
    if (btn) btn.disabled = disabled;
  });
}

// Cambia la etiqueta del botón mientras se genera el archivo.
function setExportLabel(id, busy) {
  const label = document.querySelector(`#${id} [data-export-label]`);
  if (!label) return;
  if (!label.dataset.idle) label.dataset.idle = label.textContent;
  label.textContent = busy ? 'Generando…' : label.dataset.idle;
}

// Habilita la exportación solo si hay entidades.
function updateExportControls() {
  if (exportInProgress) return;
  const total = getExportableFeatures().length;
  setExportButtonsDisabled(total === 0);
  setExportStatus('idle', total === 0 ? 'Sin resultados para exportar' : '');
}

// Genera y descarga las entidades exportables. kind: 'geojson' o 'shp'.
export async function runExport(kind) {
  if (exportInProgress) return;
  const features = getExportableFeatures();
  if (!features.length) {
    updateExportControls();
    return;
  }

  exportInProgress = true;
  setExportButtonsDisabled(true);
  const buttonId = kind === 'shp' ? 'btn-export-shp' : 'btn-export-geojson';
  setExportLabel(buttonId, true);
  setExportStatus('generating', kind === 'shp' ? 'Generando Shapefile…' : 'Generando GeoJSON…');

  try {
    let blob;
    let filename;
    if (kind === 'shp') {
      const shpwrite = await loadShpWrite();
      const geojson = buildShapefileGeojson(features);
      blob = await shpwrite.zip(geojson, {
        outputType: 'blob',
        types: EXPORT_CONFIG.shpTypeNames,
        compression: 'DEFLATE'
      });
      filename = exportFilename('zip');
    } else {
      const collection = {
        type: 'FeatureCollection',
        metadata: buildExportMetadata(features),
        features
      };
      blob = new Blob([JSON.stringify(collection, null, 2)], { type: 'application/geo+json' });
      filename = exportFilename('geojson');
    }
    downloadBlob(blob, filename);
    setExportStatus('success', `Descargado: ${filename}`);
  } catch (error) {
    setExportStatus('error', (error && error.message) || 'No se pudo generar la exportación');
  } finally {
    setExportLabel(buttonId, false);
    exportInProgress = false;
    setExportButtonsDisabled(getExportableFeatures().length === 0);
  }
}

registerRenderHook(updateExportControls);
