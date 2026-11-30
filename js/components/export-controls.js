import { defineComponent } from './define.js';

// Botones de descarga en GeoJSON y Shapefile.
defineComponent('export-controls', {
  attributes: {
    class: 'block border-t border-white/40 dark:border-white/10 pt-2'
  },
  template: `
  <div class="flex items-center gap-1.5">
    <button id="btn-export-geojson" type="button" disabled class="export-btn" title="Descargar entidades filtradas en GeoJSON">
      <svg viewBox="0 0 24 24" class="w-3.5 h-3.5" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
        <path d="M12 3v12"></path>
        <path d="M7 10l5 5 5-5"></path>
        <path d="M5 21h14"></path>
      </svg>
      <span data-export-label>GeoJSON</span>
    </button>
    <button id="btn-export-shp" type="button" disabled class="export-btn" title="Descargar entidades filtradas como Shapefile (ZIP)">
      <svg viewBox="0 0 24 24" class="w-3.5 h-3.5" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
        <path d="M21 8v11a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V8"></path>
        <path d="M3 4h18v4H3z"></path>
        <path d="M10 12h4"></path>
      </svg>
      <span data-export-label>Shapefile</span>
    </button>
  </div>
  <p id="export-status" role="status" aria-live="polite" class="mt-1 min-h-[0.85rem] text-[10px] leading-tight text-slate-500 dark:text-slate-400"></p>
`
});
