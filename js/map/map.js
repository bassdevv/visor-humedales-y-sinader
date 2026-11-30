import { Map as MapLibreMap, setWorkerUrl } from 'maplibre-gl';
import workerUrl from 'maplibre-gl/dist/maplibre-gl-worker.mjs?url';
import { CONFIG } from '../core/config.js';

// Inicialización del mapa

// MapLibre busca su worker junto a su propio módulo, que en el bundle no existe;
// Vite copia el worker como archivo aparte y se le indica su URL.
setWorkerUrl(workerUrl);

// Instancia única del mapa, centrada en Chile.
export const map = new MapLibreMap({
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
