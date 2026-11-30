import { defineComponent } from './define.js';

// Controles del área de influencia (buffer).
defineComponent('buffer-controls', {
  attributes: {
    class: 'block border-t border-white/40 dark:border-white/10 pt-2'
  },
  template: `
  <button
    id="buffer-toggle"
    type="button"
    aria-expanded="false"
    aria-controls="buffer-body"
    class="flex w-full items-center justify-between gap-2 text-[11px] font-medium text-slate-700 dark:text-slate-200"
  >
    <span class="flex items-center gap-1.5">
      <svg viewBox="0 0 24 24" class="w-3.5 h-3.5 text-sky-600 dark:text-sky-300" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
        <circle cx="12" cy="12" r="3"></circle>
        <circle cx="12" cy="12" r="8" stroke-dasharray="2 3"></circle>
      </svg>
      <span>Área de influencia <span class="font-normal text-slate-400 dark:text-slate-500">(buffer)</span></span>
    </span>
    <svg id="buffer-chevron" viewBox="0 0 24 24" class="w-3.5 h-3.5 transition-transform" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
      <path d="M6 9l6 6 6-6"></path>
    </svg>
  </button>

  <div id="buffer-body" class="hidden mt-2 space-y-2">
    <p class="text-[10px] leading-tight text-slate-500 dark:text-slate-400">
      Dibuja un área alrededor de cada humedal o establecimiento filtrado y visible, a la distancia que elijas.
    </p>

    <div>
      <span class="block text-[10px] font-medium uppercase tracking-wide text-slate-500 dark:text-slate-400 mb-0.5">Distancia alrededor</span>
      <div class="flex items-center gap-1.5">
        <input id="buffer-distance" type="number" min="1" step="10" value="100" inputmode="decimal" aria-label="Distancia alrededor" class="glass-field" />
        <select id="buffer-unit" class="glass-field buffer-field-auto" aria-label="Unidad de distancia">
          <option value="meters">metros</option>
          <option value="kilometers">km</option>
        </select>
      </div>
    </div>

    <label class="flex items-start gap-1.5 cursor-pointer select-none">
      <input id="buffer-dissolve" type="checkbox" class="mt-0.5 h-3.5 w-3.5 accent-sky-500 cursor-pointer" />
      <span class="text-[10px] leading-tight text-slate-600 dark:text-slate-300">
        <span class="font-medium">Unir áreas superpuestas</span>
        <span class="block text-[9px] text-slate-400 dark:text-slate-500">Evita que las zonas que se cruzan se vean más oscuras.</span>
      </span>
    </label>

    <div class="flex items-center gap-1.5">
      <button id="btn-buffer-generate" type="button" class="export-btn">Generar áreas</button>
      <button id="btn-buffer-clear" type="button" disabled class="export-btn">Quitar</button>
    </div>
    <p id="buffer-status" role="status" aria-live="polite" class="min-h-[0.85rem] text-[10px] leading-tight text-slate-500 dark:text-slate-400"></p>
    <p class="text-[9px] leading-tight text-slate-400 dark:text-slate-500">Celeste: humedales · Violeta: establecimientos.</p>
  </div>
`
});
