import { defineComponent } from './define.js';

// Botón que abre el panel de filtros en pantallas angostas.
defineComponent('panel-toggle', {
  attributes: {
    class: 'contents'
  },
  template: `
  <button
    id="panel-toggle"
    type="button"
    aria-controls="panel-column"
    aria-expanded="false"
    title="Abrir filtros"
    class="glass-panel items-center gap-1.5 rounded-xl px-3 h-9 text-[11px] font-semibold text-slate-700 dark:text-slate-200 shadow-lg focus:outline-none focus-visible:ring-2 focus-visible:ring-sky-500"
  >
    <svg viewBox="0 0 24 24" class="w-4 h-4 text-sky-600 dark:text-sky-300" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
      <path d="M3 5h18l-7 8v5l-4 2v-7L3 5z"></path>
    </svg>
    <span>Filtros</span>
  </button>
`
});
