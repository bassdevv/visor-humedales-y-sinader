import { defineComponent } from './define.js';

// Interruptores de capa y chips de categoría con sus contadores.
defineComponent('layer-legend', {
  attributes: {
    class: 'block space-y-2'
  },
  template: `
  <div>
    <label for="toggle-primary" class="flex items-center justify-between gap-2 cursor-pointer select-none">
      <span class="flex items-center gap-1.5 font-medium">
        <input
          id="toggle-primary"
          type="checkbox"
          checked
          class="h-3.5 w-3.5 accent-sky-500 cursor-pointer"
        />
        <span>Humedales</span>
      </span>
      <span id="legend-primary" class="text-[10px] tabular-nums text-slate-500 dark:text-slate-400">0</span>
    </label>
    <div class="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 text-[10px] text-slate-500 dark:text-slate-400">
      <button type="button" data-process="Municipal" aria-pressed="true" class="legend-toggle inline-flex items-center gap-1">
        <span class="w-2 h-2 rounded-full" style="background:#0ea5e9"></span>
        Municipal
        <span id="legend-municipal" class="tabular-nums">0</span>
      </button>
      <button type="button" data-process="de Oficio" aria-pressed="true" class="legend-toggle inline-flex items-center gap-1">
        <span class="w-2 h-2 rounded-full" style="background:#f59e0b"></span>
        de Oficio
        <span id="legend-oficio" class="tabular-nums">0</span>
      </button>
    </div>
  </div>

  <div>
    <label for="toggle-secondary" class="flex items-center justify-between gap-2 cursor-pointer select-none">
      <span class="flex items-center gap-1.5 font-medium">
        <input
          id="toggle-secondary"
          type="checkbox"
          checked
          class="h-3.5 w-3.5 accent-sky-500 cursor-pointer"
        />
        <span>Establecimientos SINADER</span>
      </span>
      <span id="legend-secondary" class="text-[10px] tabular-nums text-slate-500 dark:text-slate-400">0</span>
    </label>
    <div id="secondary-legend" class="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 text-[10px] text-slate-500 dark:text-slate-400">
      <button type="button" data-treatment="Eliminación" aria-pressed="true" class="legend-toggle inline-flex items-center gap-1">
        <span class="w-2 h-2 rounded-full" style="background:#ef4444"></span>
        Eliminación
        <span id="legend-sec-eliminacion" class="tabular-nums">0</span>
      </button>
      <button type="button" data-treatment="Valorización" aria-pressed="true" class="legend-toggle inline-flex items-center gap-1">
        <span class="w-2 h-2 rounded-full" style="background:#10b981"></span>
        Valorización
        <span id="legend-sec-valorizacion" class="tabular-nums">0</span>
      </button>
      <button type="button" data-treatment="Recepción y Almacenamiento" aria-pressed="true" class="legend-toggle inline-flex items-center gap-1">
        <span class="w-2 h-2 rounded-full" style="background:#8b5cf6"></span>
        Recepción
        <span id="legend-sec-recepcion" class="tabular-nums">0</span>
      </button>
    </div>
    <div class="mt-1.5 text-[9px] text-slate-400 dark:text-slate-500">
      Fuente: SINADER 2024 · MMA
    </div>
  </div>
`
});
