import { mountComponents } from './ui/components.js';
import { map } from './map/map.js';
import { loadDatasets } from './data/loader.js';
import { initUi } from './ui/ui.js';
import './map/popups.js';

// Monta los componentes antes de enlazar los eventos de la interfaz.
mountComponents();
initUi();

map.on('load', loadDatasets);
