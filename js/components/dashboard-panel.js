import { defineComponent } from './define.js';

// Tarjeta de análisis cruzado con los tres gráficos.
defineComponent('dashboard-panel', {
  attributes: {
    class: 'glass-panel w-full shrink-0 rounded-2xl p-2.5'
  },
  template: `
  <div class="flex flex-wrap items-baseline justify-between gap-x-2 gap-y-0.5">
    <h2 class="text-xs font-semibold text-slate-800 dark:text-slate-100">Análisis cruzado</h2>
    <span id="dashboard-summary" class="text-[10px] text-slate-500 dark:text-slate-400"></span>
  </div>
  <p id="dashboard-status" role="status" aria-live="polite" class="mt-1 min-h-[0.85rem] text-[10px] leading-tight text-slate-500 dark:text-slate-400"></p>

  <div class="mt-2 grid gap-2 min-w-0">
    <section class="min-w-0 rounded-xl bg-white/55 dark:bg-slate-900/45 border border-white/40 dark:border-white/10 p-2">
      <h3 class="text-[10px] font-semibold text-slate-700 dark:text-slate-200">Tonelaje por región y tratamiento</h3>
      <p class="text-[9px] text-slate-400 dark:text-slate-500 mb-1">Clic en una barra para filtrar la región</p>
      <div class="relative h-[200px] w-full min-w-0">
        <canvas id="chart-region" role="img" aria-label="Tonelaje por región y tratamiento"></canvas>
      </div>
      <p id="chart-region-summary" class="sr-only"></p>
    </section>

    <section class="min-w-0 rounded-xl bg-white/55 dark:bg-slate-900/45 border border-white/40 dark:border-white/10 p-2">
      <h3 class="text-[10px] font-semibold text-slate-700 dark:text-slate-200">Humedales vs. presión industrial</h3>
      <p class="text-[9px] text-slate-400 dark:text-slate-500 mb-1">Clic en una burbuja para filtrar la comuna</p>
      <div class="relative h-[200px] w-full min-w-0">
        <canvas id="chart-comuna" role="img" aria-label="Superficie de humedales y tonelaje por comuna"></canvas>
      </div>
      <p id="chart-comuna-summary" class="sr-only"></p>
    </section>

    <section class="min-w-0 rounded-xl bg-white/55 dark:bg-slate-900/45 border border-white/40 dark:border-white/10 p-2">
      <h3 class="text-[10px] font-semibold text-slate-700 dark:text-slate-200">Rubros y tratamiento</h3>
      <p class="text-[9px] text-slate-400 dark:text-slate-500 mb-1">Clic en un rubro para filtrarlo</p>
      <div class="relative h-[200px] w-full min-w-0">
        <canvas id="chart-rubro" role="img" aria-label="Tonelaje por rubro y tratamiento"></canvas>
      </div>
      <p id="chart-rubro-summary" class="sr-only"></p>
    </section>
  </div>
`
});
