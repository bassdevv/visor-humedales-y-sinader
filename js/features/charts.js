import { SECONDARY_STYLE, SECONDARY_TREATMENT_VALUES } from '../core/config.js';
import {
  getFilters,
  getSnapshot,
  updateViewerState,
  requestFitToCurrentResults,
  syncDashboardSummary,
  registerRenderHook,
  registerChartDataBuilder
} from '../core/state.js';
import { highlightMatching, clearHighlight } from '../map/layers.js';
import { buildChartData } from './chart-data.js';

let chartJsPromise = null;
let charts = {};
let chartsReady = false;
let chartError = false;
let hoverTimer = null;

// Plugin de Chart.js que dibuja las medianas del gráfico de comunas.
const medianLinesPlugin = {
  id: 'medianLines',
  // Traza líneas punteadas en las medianas de X e Y.
  afterDatasetsDraw(chart) {
    const medians = chart.$medians;
    if (!medians) return;
    const { ctx, chartArea, scales } = chart;
    ctx.save();
    ctx.strokeStyle = chart.$medianColor || 'rgba(148, 163, 184, 0.65)';
    ctx.setLineDash([4, 4]);
    ctx.lineWidth = 1;
    if (Number.isFinite(medians.x) && scales.x) {
      const px = scales.x.getPixelForValue(medians.x);
      ctx.beginPath();
      ctx.moveTo(px, chartArea.top);
      ctx.lineTo(px, chartArea.bottom);
      ctx.stroke();
    }
    if (Number.isFinite(medians.y) && scales.y) {
      const py = scales.y.getPixelForValue(medians.y);
      ctx.beginPath();
      ctx.moveTo(chartArea.left, py);
      ctx.lineTo(chartArea.right, py);
      ctx.stroke();
    }
    ctx.restore();
  }
};

// Número en formato es-CL, o '—' si no es válido.
function formatChartNumber(value, digits = 0) {
  const num = Number(value);
  if (!Number.isFinite(num)) return '—';
  return num.toLocaleString('es-CL', { maximumFractionDigits: digits });
}

// Color del tratamiento según la simbología del mapa.
function treatmentColor(treatment) {
  return SECONDARY_STYLE.colors[treatment] || SECONDARY_STYLE.fallbackColor;
}

// Indica si la entidad tiene el tratamiento; 'Sin clasificar' agrupa los valores desconocidos.
function matchesTreatment(props, treatment) {
  if (!treatment) return true;
  const value = props.tratamiento;
  const known = SECONDARY_TREATMENT_VALUES.includes(value);
  if (treatment === 'Sin clasificar') return !known;
  return value === treatment;
}

// Descarga Chart.js como chunk aparte la primera vez que se necesita.
function loadChartJs() {
  if (!chartJsPromise) {
    chartJsPromise = import('chart.js/auto')
      .then((module) => module.default)
      .catch(() => {
        throw new Error('No se pudo cargar Chart.js');
      });
  }
  return chartJsPromise;
}

// Muestra un mensaje de estado bajo el título del dashboard.
function setDashboardStatus(message, kind) {
  const el = document.getElementById('dashboard-status');
  if (!el) return;
  el.textContent = message || '';
  const classes = {
    idle: 'text-slate-500 dark:text-slate-400',
    error: 'text-rose-600 dark:text-rose-300'
  };
  el.className = `mt-1 min-h-[0.85rem] text-[10px] leading-tight ${classes[kind] || classes.idle}`;
}

// Colores de texto, grilla y tooltip según el tema claro u oscuro.
function chartPalette() {
  const dark = typeof document !== 'undefined' && document.documentElement.classList.contains('dark');
  return dark
    ? {
        text: '#e2e8f0',
        muted: '#cbd5e1',
        grid: 'rgba(148, 163, 184, 0.28)',
        median: 'rgba(226, 232, 240, 0.75)',
        tooltipBg: 'rgba(15, 23, 42, 0.94)',
        tooltipText: '#e2e8f0',
        tooltipBorder: 'rgba(148, 163, 184, 0.35)'
      }
    : {
        text: '#1e293b',
        muted: '#475569',
        grid: 'rgba(71, 85, 105, 0.22)',
        median: 'rgba(51, 65, 85, 0.6)',
        tooltipBg: 'rgba(255, 255, 255, 0.97)',
        tooltipText: '#1e293b',
        tooltipBorder: 'rgba(100, 116, 139, 0.35)'
      };
}

// Aplica a los gráficos existentes los colores del tema vigente.
export function applyChartTheme() {
  if (!chartsReady) return;
  const p = chartPalette();
  Object.values(charts).forEach((chart) => {
    if (!chart || !chart.options) return;
    const scales = chart.options.scales || {};
    Object.values(scales).forEach((scale) => {
      if (scale.ticks) scale.ticks.color = p.muted;
      if (scale.title) scale.title.color = p.text;
      if (scale.grid) scale.grid.color = p.grid;
      if (scale.pointLabels) scale.pointLabels.color = p.text;
    });
    const plugins = chart.options.plugins || (chart.options.plugins = {});
    if (plugins.legend && plugins.legend.labels) plugins.legend.labels.color = p.text;
    if (plugins.tooltip) {
      plugins.tooltip.backgroundColor = p.tooltipBg;
      plugins.tooltip.titleColor = p.tooltipText;
      plugins.tooltip.bodyColor = p.tooltipText;
      plugins.tooltip.footerColor = p.muted;
      plugins.tooltip.borderColor = p.tooltipBorder;
      plugins.tooltip.borderWidth = 1;
    }
    chart.$medianColor = p.median;
    chart.update('none');
  });
}

// Crea las tres instancias de Chart.js; se reutilizan en cada actualización.
function createCharts(Chart) {
  const palette = chartPalette();
  const legendConfig = {
    position: 'bottom',
    labels: { boxWidth: 10, boxHeight: 10, font: { size: 10 }, color: palette.text }
  };
  const gridColor = palette.grid;
  const tooltipBase = {
    backgroundColor: palette.tooltipBg,
    titleColor: palette.tooltipText,
    bodyColor: palette.tooltipText,
    footerColor: palette.muted,
    borderColor: palette.tooltipBorder,
    borderWidth: 1
  };

  const regionCanvas = document.getElementById('chart-region');
  if (regionCanvas) {
    charts.region = new Chart(regionCanvas, {
      type: 'bar',
      data: { labels: [], datasets: [] },
      options: {
        indexAxis: 'y',
        responsive: true,
        maintainAspectRatio: false,
        animation: false,
        scales: {
          x: { stacked: true, beginAtZero: true, ticks: { font: { size: 9 }, color: palette.muted }, grid: { color: gridColor } },
          y: { stacked: true, ticks: { font: { size: 9 }, color: palette.text }, grid: { display: false } }
        },
        plugins: {
          legend: legendConfig,
          tooltip: {
            ...tooltipBase,
            callbacks: {
              label: (ctx) => {
                const total = ctx.chart.data.datasets.reduce((sum, dataset) => sum + (Number(dataset.data[ctx.dataIndex]) || 0), 0);
                const percent = total > 0 ? (ctx.parsed.x / total) * 100 : 0;
                return `${ctx.dataset.label}: ${formatChartNumber(ctx.parsed.x)} t (${percent.toFixed(1)}%)`;
              },
              footer: (items) => {
                if (!items.length) return '';
                const total = items[0].chart.data.datasets.reduce((sum, dataset) => sum + (Number(dataset.data[items[0].dataIndex]) || 0), 0);
                return `Total: ${formatChartNumber(total)} t`;
              }
            }
          }
        },
        onClick: (event, elements, chart) => handleChartClick('region', elements, chart),
        onHover: (event, elements, chart) => handleChartHover('region', elements, chart)
      }
    });
    regionCanvas.addEventListener('mouseleave', clearHighlight);
  }

  const comunaCanvas = document.getElementById('chart-comuna');
  if (comunaCanvas) {
    charts.comuna = new Chart(comunaCanvas, {
      type: 'bubble',
      data: { datasets: [{ label: 'Comunas', data: [] }] },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        animation: false,
        scales: {
          x: {
            type: 'logarithmic',
            title: { display: true, text: 'Superficie humedales (ha)', font: { size: 9 }, color: palette.text },
            ticks: { font: { size: 9 }, color: palette.muted },
            grid: { color: gridColor }
          },
          y: {
            type: 'logarithmic',
            title: { display: true, text: 'Toneladas declaradas (t)', font: { size: 9 }, color: palette.text },
            ticks: { font: { size: 9 }, color: palette.muted },
            grid: { color: gridColor }
          }
        },
        plugins: {
          legend: { display: false },
          tooltip: {
            ...tooltipBase,
            callbacks: {
              label: (ctx) => {
                const point = ctx.raw || {};
                return [
                  `${point.comuna} (${point.region})`,
                  `${formatChartNumber(point.x, 2)} ha`,
                  `${formatChartNumber(point.y)} t`,
                  `${formatChartNumber(point.count)} establecimientos`
                ];
              }
            }
          }
        },
        onClick: (event, elements, chart) => handleChartClick('comuna', elements, chart),
        onHover: (event, elements, chart) => handleChartHover('comuna', elements, chart)
      },
      plugins: [medianLinesPlugin]
    });
    comunaCanvas.addEventListener('mouseleave', clearHighlight);
  }

  const rubroCanvas = document.getElementById('chart-rubro');
  if (rubroCanvas) {
    charts.rubro = new Chart(rubroCanvas, {
      type: 'bar',
      data: { labels: [], datasets: [] },
      options: {
        indexAxis: 'y',
        responsive: true,
        maintainAspectRatio: false,
        animation: false,
        scales: {
          x: {
            stacked: true,
            beginAtZero: true,
            max: 100,
            ticks: { font: { size: 9 }, color: palette.muted, callback: (value) => `${value}%` },
            grid: { color: gridColor }
          },
          y: { stacked: true, ticks: { font: { size: 9 }, color: palette.text }, grid: { display: false } }
        },
        plugins: {
          legend: legendConfig,
          tooltip: {
            ...tooltipBase,
            callbacks: {
              label: (ctx) => {
                const rows = ctx.chart.$rows || [];
                const row = rows[ctx.dataIndex];
                const absolute = row && row.values ? Number(row.values[ctx.dataset.label]) || 0 : 0;
                return `${ctx.dataset.label}: ${Number(ctx.parsed.x).toFixed(1)}% (${formatChartNumber(absolute)} t)`;
              },
              footer: (items) => {
                if (!items.length) return '';
                const rows = items[0].chart.$rows || [];
                const row = rows[items[0].dataIndex];
                return row ? `Total: ${formatChartNumber(row.total)} t` : '';
              }
            }
          }
        },
        onClick: (event, elements, chart) => handleChartClick('rubro', elements, chart),
        onHover: (event, elements, chart) => handleChartHover('rubro', elements, chart)
      }
    });
    rubroCanvas.addEventListener('mouseleave', clearHighlight);
  }
}

// Carga Chart.js y crea los gráficos una sola vez. Devuelve false si falló.
async function ensureCharts() {
  if (chartsReady) return true;
  if (chartError) return false;
  try {
    const Chart = await loadChartJs();
    createCharts(Chart);
    chartsReady = true;
    applyChartTheme();
    setDashboardStatus('', 'idle');
    return true;
  } catch (error) {
    chartError = true;
    setDashboardStatus((error && error.message) || 'No se pudo inicializar el dashboard', 'error');
    return false;
  }
}

// Ajusta los gráficos al ancho actual de su contenedor, por ejemplo al abrir el panel.
export function resizeCharts() {
  Object.values(charts).forEach((chart) => {
    if (chart && typeof chart.resize === 'function') chart.resize();
  });
}

// Actualiza los datos de los gráficos desde el snapshot, sin animación.
function updateCharts() {
  const snapshot = getSnapshot();
  if (!chartsReady || !snapshot || !snapshot.charts) return;
  const data = snapshot.charts;

  const regions = data.regionTreatment || [];
  if (charts.region) {
    charts.region.data.labels = regions.map((entry) => entry.region);
    charts.region.data.datasets = SECONDARY_TREATMENT_VALUES.map((treatment) => ({
      label: treatment,
      data: regions.map((entry) => entry.values[treatment] || 0),
      backgroundColor: treatmentColor(treatment),
      borderRadius: 2
    }));
    charts.region.update('none');
  }

  const pressure = data.comunaPressure || { points: [], medians: {} };
  if (charts.comuna) {
    charts.comuna.data.datasets = [{
      label: 'Comunas',
      data: pressure.points,
      backgroundColor: 'rgba(56, 189, 248, 0.45)',
      borderColor: '#0284c7',
      borderWidth: 1
    }];
    charts.comuna.$medians = pressure.medians;
    charts.comuna.update('none');
  }

  const rubro = data.rubroTreatment || { labels: [], rows: [] };
  if (charts.rubro) {
    charts.rubro.$rows = rubro.rows;
    charts.rubro.data.labels = rubro.labels;
    charts.rubro.data.datasets = SECONDARY_TREATMENT_VALUES.map((treatment) => ({
      label: treatment,
      data: rubro.rows.map((row) => row.percent[treatment] || 0),
      backgroundColor: treatmentColor(treatment),
      borderRadius: 2
    }));
    charts.rubro.update('none');
  }

  if (!chartError) {
    const empty = snapshot.establecimientos.filtered.length === 0
      && snapshot.humedales.filtered.length === 0;
    setDashboardStatus(empty ? 'Sin resultados para los filtros actuales' : '', 'idle');
  }

  updateChartSummaries();
}

// Actualiza la etiqueta accesible y el texto alternativo de un gráfico.
function setChartSummary(canvasId, text) {
  const canvas = document.getElementById(canvasId);
  if (canvas) canvas.setAttribute('aria-label', text);
  const summary = document.getElementById(`${canvasId}-summary`);
  if (summary) summary.textContent = text;
}

// Redacta el resumen accesible de cada gráfico.
function updateChartSummaries() {
  const snapshot = getSnapshot();
  if (!snapshot || !snapshot.charts) return;
  const totalTonnage = snapshot.establecimientos.filtered
    .reduce((sum, feature) => sum + (Number((feature.properties || {}).toneladas) || 0), 0);
  const regionCount = (snapshot.charts.regionTreatment || []).length;
  const pressureCount = snapshot.charts.comunaPressure ? snapshot.charts.comunaPressure.points.length : 0;
  const rubroCount = snapshot.charts.rubroTreatment ? snapshot.charts.rubroTreatment.rows.length : 0;

  setChartSummary('chart-region', `Tonelaje por región y tratamiento: ${formatChartNumber(totalTonnage)} t en ${regionCount} regiones.`);
  setChartSummary('chart-comuna', `Superficie de humedales y tonelaje por comuna: ${pressureCount} comunas con ambas capas.`);
  setChartSummary('chart-rubro', `Tonelaje por rubro y tratamiento: ${rubroCount} categorías mostradas.`);
}

// Vista del pipeline: actualiza el resumen de filtros y los gráficos.
async function renderDashboard() {
  syncDashboardSummary();
  const ready = await ensureCharts();
  if (ready) updateCharts();
}

// Aplica o limpia el filtro del elemento clicado: región, región y comuna, o rubro.
function handleChartClick(key, elements, chart) {
  if (!elements || !elements.length) return;
  const element = elements[0];
  const filters = getFilters();

  if (key === 'region') {
    const region = chart.data.labels[element.index];
    if (!region) return;
    if (filters.region === region && !filters.comuna) {
      updateViewerState({ filters: { region: '', comuna: '' } }, 'chart');
    } else {
      updateViewerState({ filters: { region, comuna: '' } }, 'chart');
    }
    requestFitToCurrentResults();
    return;
  }

  if (key === 'comuna') {
    const point = chart.data.datasets[element.datasetIndex].data[element.index];
    if (!point || !point.region) return;
    if (filters.region === point.region && filters.comuna === point.comuna) {
      updateViewerState({ filters: { region: '', comuna: '' } }, 'chart');
    } else {
      updateViewerState({ filters: { region: point.region, comuna: point.comuna } }, 'chart');
    }
    requestFitToCurrentResults();
    return;
  }

  if (key === 'rubro') {
    const label = chart.data.labels[element.index];
    if (!label || label === 'Otros') return;
    if (filters.rubro && filters.rubro.length === 1 && filters.rubro[0] === label) {
      updateViewerState({ filters: { rubro: null } }, 'chart');
    } else {
      updateViewerState({ filters: { rubro: [label] } }, 'chart');
    }
    requestFitToCurrentResults();
  }
}

// Resalta en el mapa las entidades del elemento bajo el cursor, con un breve retardo.
function handleChartHover(key, elements, chart) {
  if (hoverTimer) {
    clearTimeout(hoverTimer);
    hoverTimer = null;
  }
  if (!elements || !elements.length) {
    hoverTimer = setTimeout(clearHighlight, 80);
    return;
  }
  const element = elements[0];
  hoverTimer = setTimeout(() => {
    if (key === 'region') {
      const region = chart.data.labels[element.index];
      const treatment = chart.data.datasets[element.datasetIndex] ? chart.data.datasets[element.datasetIndex].label : null;
      if (region) highlightMatching((props) => props.region === region && matchesTreatment(props, treatment));
    } else if (key === 'comuna') {
      const point = chart.data.datasets[element.datasetIndex].data[element.index];
      if (point) highlightMatching((props) => props.region === point.region && props.comuna === point.comuna);
    } else if (key === 'rubro') {
      const label = chart.data.labels[element.index];
      const treatment = chart.data.datasets[element.datasetIndex] ? chart.data.datasets[element.datasetIndex].label : null;
      if (label && label !== 'Otros') highlightMatching((props) => props.rubro === label && matchesTreatment(props, treatment));
    }
  }, 90);
}

registerChartDataBuilder(buildChartData);
registerRenderHook(renderDashboard);
