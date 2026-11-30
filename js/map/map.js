import maplibregl from 'maplibre-gl';
import { CONFIG } from '../core/config.js';

// Inicialización del mapa

// Instancia única del mapa, centrada en Chile.
export const map = new maplibregl.Map({
  container: 'map',
  style: CONFIG.styles.satellite,
  center: [-71.0, -35.7], // Centro aproximado de Chile continental
  zoom: 4,
  pitch: 0,
  attributionControl: true
});

// Estilo listo para añadir fuentes y capas. A diferencia de isStyleLoaded(),
// no depende de que terminen de cargar las teselas.
let styleReady = false;
map.on('style.load', () => {
  styleReady = true;
});

// Indica si el estilo actual admite añadir fuentes y capas.
export function isStyleReady() {
  return styleReady;
}

// Ejecuta fn de inmediato si el estilo está listo, o en el próximo style.load.
export function whenStyleReady(fn) {
  if (styleReady) fn();
  else map.once('style.load', fn);
}

// Cambia el estilo base. diff: false fuerza una recarga completa, que siempre emite style.load.
export function setMapStyle(style) {
  styleReady = false;
  map.setStyle(style, { diff: false });
}
