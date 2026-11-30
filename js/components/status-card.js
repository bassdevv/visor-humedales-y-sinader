import { defineComponent } from './define.js';

// Tarjeta con título, fuente y estado de carga de las capas.
defineComponent('status-card', {
  attributes: {
    id: 'status-card',
    class: 'absolute bottom-12 right-16 z-10 flex flex-col gap-1 w-[210px] max-w-[calc(100vw-2rem)] pointer-events-none'
  },
  template: `
  <div class="pointer-events-auto glass-panel p-2 rounded-2xl">
    <div class="flex items-start justify-between gap-1.5">
      <h1 class="text-[10px] leading-tight font-semibold text-slate-800 dark:text-slate-100">Humedales Urbanos y SINADER</h1>
      <span class="shrink-0 whitespace-nowrap inline-flex items-center px-1 py-0.5 rounded-md text-[8px] font-medium text-slate-500 dark:text-slate-400 bg-white/40 dark:bg-white/5 border border-white/50 dark:border-white/10 backdrop-blur-sm">
        Zero-Server
      </span>
    </div>
    <p class="text-[8px] text-slate-400 dark:text-slate-500 mt-0.5" title="Sistema de Humedales Urbanos (SIMBIO) y Establecimientos SINADER (MMA)">
      Fuente: MMA · SIMBIO + SINADER
    </p>
    <div id="layer-status" class="mt-1 text-[9px] flex items-center gap-1 text-slate-600 dark:text-slate-300">
      <span class="w-1.5 h-1.5 rounded-full bg-amber-400 animate-pulse"></span>
      <span>Cargando humedales...</span>
    </div>
    <div id="secondary-status" class="mt-0.5 text-[8px] flex items-center gap-1 text-slate-500 dark:text-slate-400">
      <span class="w-1.5 h-1.5 rounded-full bg-slate-400 animate-pulse"></span>
      <span>Capa SINADER: cargando...</span>
    </div>
  </div>
`
});
