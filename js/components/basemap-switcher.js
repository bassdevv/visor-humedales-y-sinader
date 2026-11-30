import { defineComponent } from './define.js';

// Selector de mapa base: satélite, claro y oscuro.
defineComponent('basemap-switcher', {
  attributes: {
    id: 'view-modes',
    class: 'absolute top-4 right-4 z-10 pointer-events-auto glass-panel p-1 rounded-2xl flex items-center gap-0.5'
  },
  template: `
  <button
    id="btn-satellite"
    type="button"
    title="Vista satelital"
    aria-label="Vista satelital"
    class="inline-flex items-center justify-center w-8 h-8 rounded-xl transition-all bg-sky-500/90 text-white shadow-md shadow-sky-500/25"
  >
    <svg viewBox="0 0 24 24" class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
      <circle cx="12" cy="12" r="9"></circle>
      <path d="M3 12h18"></path>
      <path d="M12 3a15 15 0 0 1 0 18a15 15 0 0 1 0-18"></path>
    </svg>
  </button>
  <button
    id="btn-light"
    type="button"
    title="Modo claro"
    aria-label="Modo claro"
    class="inline-flex items-center justify-center w-8 h-8 rounded-xl transition-all text-slate-600 dark:text-slate-300 hover:bg-white/50 dark:hover:bg-white/10"
  >
    <svg viewBox="0 0 24 24" class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
      <circle cx="12" cy="12" r="4"></circle>
      <path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"></path>
    </svg>
  </button>
  <button
    id="btn-dark"
    type="button"
    title="Modo oscuro"
    aria-label="Modo oscuro"
    class="inline-flex items-center justify-center w-8 h-8 rounded-xl transition-all text-slate-600 dark:text-slate-300 hover:bg-white/50 dark:hover:bg-white/10"
  >
    <svg viewBox="0 0 24 24" class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
      <path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"></path>
    </svg>
  </button>
`
});
