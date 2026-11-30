import maplibregl from 'maplibre-gl';
import { CONFIG } from '../core/config.js';

// ==========================================
// INICIALIZACIÓN DEL MAPA
// ==========================================
export const map = new maplibregl.Map({
  container: 'map',
  style: CONFIG.styles.satellite,
  center: [-71.0, -35.7], // Centro aproximado de Chile continental
  zoom: 4,
  pitch: 0,
  attributionControl: true
});

// Añadir controles de navegación nativos (zoom, rotación, inclinación)
map.addControl(new maplibregl.NavigationControl({ visualizePitch: true }), 'bottom-right');

// Estilo listo para añadir fuentes y capas. A diferencia de isStyleLoaded(),
// no depende de que terminen de cargar las teselas.
let styleReady = false;
map.on('style.load', () => {
  styleReady = true;
});

export function isStyleReady() {
  return styleReady;
}

export function whenStyleReady(fn) {
  if (styleReady) fn();
  else map.once('style.load', fn);
}

// diff: false fuerza una recarga completa, que siempre emite style.load.
export function setMapStyle(style) {
  styleReady = false;
  map.setStyle(style, { diff: false });
}
