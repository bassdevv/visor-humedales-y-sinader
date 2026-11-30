## MODIFIED Requirements

### Requirement: Arquitectura Zero-Server modular sin paso de build
The system SHALL be served as static files with `index.html` as the single entrypoint. `index.html` SHALL only declare the page layout and the interface components as custom elements; each component SHALL be an ES module under `js/components/` that renders its own markup without Shadow DOM, so Tailwind CSS and `css/styles.css` keep applying. The Vanilla JavaScript SHALL be organized into ES modules grouped by layer (`core/`, `data/`, `map/`, `features/`, `ui/`, `components/`) and loaded natively through `<script type="module">`, without requiring a compilation, bundling or backend runtime. Tailwind CSS is loaded via CDN.

#### Scenario: Carga sin bundler
- **GIVEN** an HTTP static server or GitHub Pages environment
- **WHEN** the root `index.html` file is loaded by a modern browser
- **THEN** the browser loads `js/main.js` and resolves the ES module graph under `js/` natively, without a bundler
- **AND** the application initializes completely without server-side rendering or backend dependencies.

#### Scenario: Módulos por dominio
- **GIVEN** the JavaScript is grouped by layer: `core/` (configuración, estado, utilidades), `data/` (carga), `map/` (mapa, mapas base, capas, popups), `features/` (filtros, gráficos, exportación, buffer), `ui/` (eventos) and `components/` (marcado)
- **WHEN** a developer modifies one module
- **THEN** the change is isolated to that module and its public exports, without touching a monolithic script.

#### Scenario: Componentes de interfaz
- **GIVEN** `index.html` declares the panels as custom elements (`<filter-panel>`, `<dashboard-panel>`, `<basemap-switcher>`, `<status-card>`, among others)
- **WHEN** `js/main.js` registers the components before initializing the interface
- **THEN** each element renders its markup once, synchronously and without extra network requests
- **AND** the element ids used by the modules and the stylesheet remain unchanged.

### Requirement: Fuente única de verdad para los filtros

The system SHALL maintain exactly one authoritative in-memory filter state that drives the map, the charts, the counters, the legends, and the export.

#### Scenario: El DOM no es estado
- **GIVEN** the filter controls (inputs, selects, legend toggles) are rendered in the DOM
- **WHEN** the viewer derives filtered data
- **THEN** it uses the central filter state
- **AND** it does not read `aria-pressed` or input values to decide which features pass.

#### Scenario: Punto único de actualización
- **GIVEN** any filter control or chart interaction
- **WHEN** the user changes a filter
- **THEN** the change is applied through a single update entry point
- **AND** exactly one derivation and one render are triggered for that state change.

#### Scenario: Estado de solo lectura
- **GIVEN** any module other than the state module
- **WHEN** it reads the filters, the layer visibility, the loaded datasets or the derived snapshot
- **THEN** it receives frozen, read-only values through accessor functions
- **AND** the only way to change filters or visibility is the single update entry point.

#### Scenario: Sin resultados divergentes
- **GIVEN** any combination of active filters
- **WHEN** the map, counters, charts and export are rendered
- **THEN** all consume the same derived snapshot
- **AND** no view computes its own filtered subset.

### Requirement: Filtrado unificado sin lógica duplicada

The system SHALL define filter semantics once and SHALL feed the map and the charts from the same derived feature collections.

#### Scenario: Paridad mapa–gráficos
- **GIVEN** a filter state that matches a subset of features
- **WHEN** the map data and the chart data are updated
- **THEN** the map sources contain exactly the features in the derived filtered collections
- **AND** the charts aggregate those same collections.

#### Scenario: Sin evaluadores paralelos
- **GIVEN** the existing filter conditions (search, region, comuna, process, treatment, rubro)
- **WHEN** filtering is applied
- **THEN** there is a single predicate that defines their semantics
- **AND** no MapLibre filter expression reimplements those rules.

#### Scenario: Contadores de leyenda preservados
- **GIVEN** a category selection in a legend
- **WHEN** the per-category counts are computed
- **THEN** the count for each category is derived with that category selection omitted
- **AND** the same predicate and snapshot are used.

#### Scenario: Visibilidad separada de filtros
- **GIVEN** a layer group is hidden with its visibility toggle
- **WHEN** the charts are rendered
- **THEN** the charts still reflect the active filters
- **AND** the hidden layer is identified as hidden in the dashboard
- **AND** the visibility change does not alter the filter state.

### Requirement: Sincronización bidireccional entre gráficos y mapa

The system SHALL update the charts when viewer filters change and SHALL update the map and controls when a chart selection is made.

#### Scenario: Filtros del visor actualizan los gráficos
- **GIVEN** the dashboard is visible
- **WHEN** the user changes search, region, comuna, process, treatment or rubro
- **THEN** all three charts are recomputed from the new filtered snapshot
- **AND** no additional data request is made.

#### Scenario: Selección de región desde el gráfico
- **GIVEN** the first chart is rendered
- **WHEN** the user clicks a region bar or segment
- **THEN** the shared state applies that region and clears any previous comuna
- **AND** the map, counters, controls and all charts reflect the new filter.

#### Scenario: Selección de comuna desde el gráfico
- **GIVEN** the second chart is rendered
- **WHEN** the user clicks a bubble
- **THEN** the shared state applies that region and comuna
- **AND** the map, counters, controls and all charts reflect the new filter.

#### Scenario: Selección de rubro desde el gráfico
- **GIVEN** the third chart is rendered
- **WHEN** the user clicks a rubro bar or segment
- **THEN** the shared state applies that rubro
- **AND** the map, counters, controls and all charts reflect the new filter.

#### Scenario: Toggle y limpieza
- **GIVEN** a chart-controlled filter is already active
- **WHEN** the user clicks the same chart element again
- **THEN** only the dimensions controlled by that chart are cleared
- **AND** filters controlled by other controls remain active
- **AND** a visible summary allows clearing the active filters.

#### Scenario: Resaltado sin filtrar
- **GIVEN** the dashboard is visible
- **WHEN** the user hovers over a chart element
- **THEN** the corresponding features are highlighted on the map
- **AND** the filter state, counters and charts do not change.

#### Scenario: Sin ciclos de actualización
- **GIVEN** a chart-triggered filter update
- **WHEN** the charts are programmatically re-rendered
- **THEN** no new filter update or click event is emitted
- **AND** repeated equal selections are idempotent.

### Requirement: Accesibilidad y rendimiento del dashboard

The system SHALL provide accessible chart summaries and SHALL keep filter updates responsive.

#### Scenario: Alternativa accesible
- **GIVEN** a chart is rendered on a canvas
- **WHEN** it is exposed to assistive technology
- **THEN** it has a meaningful accessible label and a text/table equivalent
- **AND** every filter dimension remains operable through native controls or keyboard-accessible elements.

#### Scenario: Actualización eficiente
- **GIVEN** the full datasets (107 wetlands and 9,103 establishments)
- **WHEN** a filter changes
- **THEN** filtering and aggregation run in a single pass over the in-memory data
- **AND** render updates are coalesced per frame
- **AND** chart and map updates are skipped when the derived data did not change.

#### Scenario: Sin regresiones
- **GIVEN** the new dashboard is active
- **WHEN** the user interacts with existing features
- **THEN** search, filters, legends, visibility toggles, popups, basemaps, navigation and export behave as before.


## ADDED Requirements

### Requirement: Carga inicial coordinada
The system SHALL download both datasets in parallel, wait for both results, and then populate the controls, add the map layers and render the viewer exactly once.

#### Scenario: Render inicial único
- **GIVEN** the map style has loaded
- **WHEN** both datasets finish downloading
- **THEN** the filter controls are populated once
- **AND** the derived snapshot is computed and rendered once with both layers.

#### Scenario: Falla parcial
- **GIVEN** one of the two datasets cannot be downloaded or is not a valid FeatureCollection
- **WHEN** the initial load completes
- **THEN** the other layer is loaded and fully operable
- **AND** the status card shows the error for the failed layer.

#### Scenario: Identificadores únicos
- **GIVEN** the sources use `cod_humedal` and `id_vu` as `promoteId`
- **WHEN** a dataset is loaded
- **THEN** the identifiers are checked for uniqueness
- **AND** a console warning reports how many are repeated, if any.

#### Scenario: Restauración tras cambio de estilo
- **GIVEN** the user switches the basemap
- **WHEN** the new style is ready
- **THEN** sources and layers are re-added and filled from the current snapshot
- **AND** the snapshot is not derived again.
