import { NavigationControl } from 'maplibre-gl';
import { map } from './map.js';

const FIT_ICON = `
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
    <circle cx="12" cy="12" r="9"></circle>
    <line x1="22" y1="12" x2="18" y2="12"></line>
    <line x1="6" y1="12" x2="2" y2="12"></line>
    <line x1="12" y1="6" x2="12" y2="2"></line>
    <line x1="12" y1="22" x2="12" y2="18"></line>
  </svg>`;

// Control de navegación de MapLibre con un botón extra para centrar en los resultados.
class NavigationWithFitControl extends NavigationControl {
  // onFit se ejecuta al pulsar el botón de centrar.
  constructor(options, onFit) {
    super(options);
    this.onFit = onFit;
  }

  // Crea el grupo de navegación nativo y le agrega el botón de centrar.
  onAdd(mapInstance) {
    const container = super.onAdd(mapInstance);
    const button = document.createElement('button');
    button.type = 'button';
    button.id = 'btn-fit-bounds';
    button.className = 'maplibregl-ctrl-fit';
    button.title = 'Centrar en resultados';
    button.setAttribute('aria-label', 'Centrar en resultados');
    button.innerHTML = FIT_ICON;
    button.addEventListener('click', this.onFit);
    container.appendChild(button);
    return container;
  }
}

// Agrega los controles del mapa en la esquina inferior derecha.
export function addMapControls({ onFit }) {
  map.addControl(new NavigationWithFitControl({ visualizePitch: true }, onFit), 'bottom-right');
}
