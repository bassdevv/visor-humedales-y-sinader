import './components/index.js';
import { map } from './map/map.js';
import { loadDatasets } from './data/loader.js';
import { initUi } from './ui/ui.js';
import './map/popups.js';

// Arranca la interfaz y las capas cuando el estilo base está listo.
initUi();

map.on('load', loadDatasets);
