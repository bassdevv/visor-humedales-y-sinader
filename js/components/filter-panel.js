import { defineComponent } from './define.js';

// Tarjeta de filtros: búsqueda, región, comuna, rubro, leyenda, exportación y buffer.
defineComponent('filter-panel', {
  attributes: {
    class: 'glass-panel w-full shrink-0 flex flex-col rounded-2xl p-2.5'
  },
  template: `
  <div class="flex items-center justify-between gap-2 shrink-0">
    <span class="text-xs font-semibold text-slate-800 dark:text-slate-100">Filtros</span>
    <div class="flex items-center gap-1">
      <span id="filter-count" class="text-[10px] font-medium tabular-nums text-slate-500 dark:text-slate-400">—</span>
      <button
        id="btn-fit-bounds"
        type="button"
        title="Centrar en resultados"
        aria-label="Centrar en resultados"
        class="inline-flex items-center justify-center w-7 h-7 rounded-md text-sky-700 dark:text-sky-300 bg-sky-500/10 dark:bg-sky-400/10 hover:bg-sky-500/20 dark:hover:bg-sky-400/20 border border-sky-500/20 dark:border-sky-400/20 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-sky-500"
      >
        <svg viewBox="0 0 24 24" class="w-3.5 h-3.5" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
          <circle cx="12" cy="12" r="9"></circle>
          <line x1="22" y1="12" x2="18" y2="12"></line>
          <line x1="6" y1="12" x2="2" y2="12"></line>
          <line x1="12" y1="6" x2="12" y2="2"></line>
          <line x1="12" y1="22" x2="12" y2="18"></line>
        </svg>
      </button>
      <button
        id="btn-reset-filters"
        type="button"
        title="Limpiar filtros"
        aria-label="Limpiar filtros"
        class="inline-flex items-center justify-center w-7 h-7 rounded-md text-slate-600 dark:text-slate-300 bg-white/35 dark:bg-white/5 hover:bg-white/55 dark:hover:bg-white/10 border border-white/40 dark:border-white/10 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-sky-500"
      >
        <svg viewBox="0 0 24 24" class="w-3.5 h-3.5" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
          <path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"></path>
          <path d="M3 3v5h5"></path>
        </svg>
      </button>
      <button
        id="panel-close"
        type="button"
        title="Cerrar filtros"
        aria-label="Cerrar filtros"
        class="inline-flex items-center justify-center w-7 h-7 rounded-md text-slate-600 dark:text-slate-300 bg-white/35 dark:bg-white/5 hover:bg-white/55 dark:hover:bg-white/10 border border-white/40 dark:border-white/10 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-sky-500"
      >
        <svg viewBox="0 0 24 24" class="w-3.5 h-3.5" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true">
          <path d="M6 6l12 12M18 6L6 18"></path>
        </svg>
      </button>
    </div>
  </div>

  <div class="mt-1.5 space-y-2">
    <label class="block">
      <span class="sr-only">Buscar humedal</span>
      <input
        id="filter-search"
        type="search"
        placeholder="Nombre o código..."
        class="glass-field"
      />
    </label>

    <label class="block">
      <span class="block text-[10px] font-medium uppercase tracking-wide text-slate-500 dark:text-slate-400 mb-0.5">Región</span>
      <select id="filter-region" class="glass-field">
        <option value="">Todas las regiones</option>
      </select>
    </label>

    <label class="block">
      <span class="block text-[10px] font-medium uppercase tracking-wide text-slate-500 dark:text-slate-400 mb-0.5">Comuna</span>
      <select id="filter-comuna" class="glass-field">
        <option value="">Todas las comunas</option>
      </select>
    </label>

    <label class="block">
      <span class="block text-[10px] font-medium uppercase tracking-wide text-slate-500 dark:text-slate-400 mb-0.5">Rubro (SINADER)</span>
      <select id="filter-rubro" class="glass-field">
        <option value="">Todos los rubros</option>
      </select>
    </label>
  </div>

  <div class="border-t border-white/40 dark:border-white/10 mt-2 pt-2 text-[11px] text-slate-700 dark:text-slate-200 space-y-2">
    <layer-legend></layer-legend>
    <export-controls></export-controls>
    <buffer-controls></buffer-controls>
  </div>
`
});
