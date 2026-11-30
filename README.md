<p align="center">
  <img src="public/favicon.svg" width="88" alt="Ícono del visor" />
</p>

<h1 align="center">Visor Geoespacial: Humedales Urbanos y Establecimientos SINADER</h1>

<p align="center">
  <img src="https://img.shields.io/badge/HTML5-E34F26?style=flat-square&logo=html5&logoColor=white" alt="HTML5" />
  <img src="https://img.shields.io/badge/JavaScript-ES_Modules-F7DF1E?style=flat-square&logo=javascript&logoColor=black" alt="JavaScript con ES Modules" />
  <img src="https://img.shields.io/badge/Tailwind_CSS-3-06B6D4?style=flat-square&logo=tailwindcss&logoColor=white" alt="Tailwind CSS 3" />
  <img src="https://img.shields.io/badge/MapLibre_GL_JS-6-396CB2?style=flat-square&logo=maplibre&logoColor=white" alt="MapLibre GL JS 6" />
  <img src="https://img.shields.io/badge/Chart.js-4-FF6384?style=flat-square&logo=chartdotjs&logoColor=white" alt="Chart.js 4" />
  <img src="https://img.shields.io/badge/Turf.js-7-3BB2D0?style=flat-square" alt="Turf.js 7" />
  <img src="https://img.shields.io/badge/Vite-8-646CFF?style=flat-square&logo=vite&logoColor=white" alt="Vite 8" />
  <img src="https://img.shields.io/badge/Playwright-tests-2EAD33?style=flat-square" alt="Playwright" />
  <img src="https://img.shields.io/badge/GitHub_Pages-deploy-222222?style=flat-square&logo=githubpages&logoColor=white" alt="GitHub Pages" />
  <img src="https://img.shields.io/badge/OpenSpec-SDD-0EA5E9?style=flat-square" alt="OpenSpec" />
</p>

<p align="center">
  Visor web geoespacial <strong>Zero-Server</strong> que cruza los <strong>Humedales Urbanos</strong> (SIMBIO · MMA)
  con los <strong>establecimientos SINADER 2024</strong> para explorar, filtrar, analizar y exportar ambas capas
  directamente en el navegador, sin backend ni claves de API.
</p>

<p align="center">
  <a href="https://bassdevv.github.io/visor-humedales-y-sinader/"><strong>Ver el sitio en vivo</strong></a>
</p>

---

> Proyecto desarrollado en el bootcamp **“Desarrollo de aplicaciones web territoriales con IA”**,
> bajo la metodología **Spec-Driven Development (SDD)** con **OpenSpec**.

## Características

- **Mapa base conmutable**: Satélite (Esri World Imagery + etiquetas), Claro (Carto Positron)
  y Oscuro (Carto Dark Matter), con paleta oscura ajustada.
- **Dos capas de datos**: Humedales Urbanos (polígonos) y Establecimientos SINADER (puntos),
  con simbología por tipo de proceso y tratamiento.
- **Filtros enlazados**: búsqueda por texto, región, comuna, rubro, proceso del humedal y
  tratamiento del establecimiento.
- **Leyendas interactivas**: contadores por categoría y chips que activan o desactivan cada categoría.
- **Análisis cruzado**: tres gráficos clickeables que filtran el mapa:
  - Tonelaje por región y tratamiento (barras apiladas).
  - Humedales vs. presión industrial por comuna (burbujas log-log con medianas).
  - Rubros y tratamiento (barras 100 % apiladas).
- **Área de influencia (buffer)**: zonas a una distancia configurable alrededor de las entidades
  filtradas, con opción de unir áreas superpuestas.
- **Exportación en el navegador**: descarga de las entidades filtradas en **GeoJSON** o
  **Shapefile (.zip)**.
- **Popups** con los atributos de cada humedal y establecimiento.
- **Responsive**: panel de filtros como *drawer* en tablet y móvil.

## Tecnologías

| Uso | Tecnología |
| --- | --- |
| Estructura | HTML5 con componentes en `components/*.html` |
| Lógica | Vanilla JS con ES Modules, agrupado en `core/`, `data/`, `map/`, `features/` y `ui/` |
| Estilos | [Tailwind CSS 3](https://tailwindcss.com/) compilado con PostCSS + `css/styles.css` |
| Mapas | [MapLibre GL JS 6.20.0](https://maplibre.org/) |
| Gráficos | [Chart.js 4.4.7](https://www.chartjs.org/), carga bajo demanda |
| Geoespacial | [Turf.js 7.0](https://turfjs.org/), carga bajo demanda |
| Shapefile | [@mapbox/shp-write 0.4.3](https://github.com/mapbox/shp-write), carga bajo demanda |
| Build | [Vite 8](https://vite.dev/), genera el sitio estático en `dist/` |
| Pruebas | `node:test` (unitarias) y [Playwright](https://playwright.dev/) (navegador) |
| Datos | GeoJSON estático en `public/data/` |
| Hosting | GitHub Pages, publicado con GitHub Actions |

## Desarrollo

```bash
npm install        # dependencias
npm run dev        # servidor local con recarga en caliente
npm test           # pruebas unitarias
npm run test:e2e   # pruebas de navegador (requiere Chrome)
npm run build      # sitio estático en dist/
```

Cada Pull Request hacia `main` ejecuta las pruebas y el build; cada push a `main` además publica
el sitio en GitHub Pages.

## Metodología: Spec-Driven Development con OpenSpec

Cada capacidad se especificó antes de implementarse, manteniendo la trazabilidad entre requisito,
diseño y código.

- `openspec/specs/geospatial-viewer/spec.md`: especificación vigente (requisitos y escenarios).
- `openspec/changes/archive/`: cambios implementados, cada uno con `proposal.md`, `tasks.md`,
  deltas de especificación y, cuando aplica, `design.md`.

Los cambios cubren el visor base, la capa secundaria, el dashboard cruzado, la exportación, el
análisis de buffer y la revisión de arquitectura.

## Datos y fuentes

> [!IMPORTANT]
> Los datos se usan solo con fines educativos y no se encuentran actualizados. No deben usarse
> para análisis, decisiones ni trámites; para información vigente, consulta las fuentes oficiales.

- **Humedales Urbanos**: Sistema de Información de Humedales (SIMBIO) · Ministerio del Medio
  Ambiente (MMA).
- **Establecimientos SINADER 2024**: establecimientos que declaran transferencias de residuos
  (Ventanilla Única · MMA).

Los datos se incluyen como GeoJSON minificados en `public/data/`; el navegador nunca procesa
archivos XLSX.

## Licencia y créditos

Proyecto educativo desarrollado en el bootcamp **“Desarrollo de aplicaciones web territoriales con IA”**.
Los datos tienen fines educativos, no están actualizados y su titularidad corresponde a sus fuentes
(MMA · SIMBIO + SINADER).
