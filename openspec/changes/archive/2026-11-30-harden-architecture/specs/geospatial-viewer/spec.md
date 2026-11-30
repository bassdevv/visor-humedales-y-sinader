## MODIFIED Requirements

### Requirement: Feedback y estado de los controles de exportación

The system SHALL provide generation feedback and SHALL disable the export controls when there are no results.

#### Scenario: Sin resultados
- **GIVEN** the active filters match zero entities
- **WHEN** the filter state is applied
- **THEN** both export controls are disabled.

#### Scenario: Generando
- **GIVEN** there is at least one filtered feature
- **WHEN** the user triggers an export
- **THEN** the control shows an in-progress state
- **AND** further export clicks are prevented until it finishes.

#### Scenario: Resultado correcto
- **GIVEN** an export finishes successfully
- **WHEN** the file download starts
- **THEN** the panel shows a success message
- **AND** the controls return to their normal state.

#### Scenario: Fallo de la dependencia
- **GIVEN** the Shapefile library chunk cannot be downloaded
- **WHEN** the user requests the Shapefile export
- **THEN** an error message is shown
- **AND** the filters, layers, popups and GeoJSON export keep working.

### Requirement: Chart.js íntegramente en el cliente

The system SHALL render the charts with Chart.js installed as a pinned npm dependency and downloaded on demand as a separate chunk of the bundle, without a backend, API key, or additional data download.

#### Scenario: Carga asíncrona
- **GIVEN** the viewer is loading from a static host
- **WHEN** the map initializes
- **THEN** the map is usable before Chart.js finishes loading
- **AND** the chart library is loaded once and reused.

#### Scenario: Actualización sin recrear
- **GIVEN** the charts are already instantiated
- **WHEN** filters change
- **THEN** the existing chart instances update their datasets
- **AND** they are not destroyed and recreated on every update.

#### Scenario: Fallo de la CDN
- **GIVEN** the Chart.js chunk cannot be downloaded
- **WHEN** the dashboard initialization fails
- **THEN** the dashboard shows a controlled error message
- **AND** the map, filters, popups, basemaps and export remain fully functional.

### Requirement: Feedback y estado de los controles

The system SHALL provide generation feedback and SHALL keep the viewer responsive during errors.

#### Scenario: Generando
- **GIVEN** there is at least one entity to buffer
- **WHEN** the user triggers generation
- **THEN** the controls show an in-progress state
- **AND** further generations are prevented until it finishes.

#### Scenario: Éxito
- **GIVEN** the buffer finishes successfully
- **WHEN** the result is rendered
- **THEN** the panel reports the number of generated areas
- **AND** the clear control becomes available.

#### Scenario: Fallo de la dependencia
- **GIVEN** the Turf.js chunk cannot be downloaded
- **WHEN** the user requests a buffer
- **THEN** an error message is shown
- **AND** the filters, layers, popups and exports keep working.

### Requirement: Modos de Mapa Base (Satélite, Claro y Oscuro)
The system SHALL provide seamless switching between at least three basemap styles:
1. High-resolution Satellite imagery (Esri World Imagery + Labels overlay).
2. Light mode (Carto Positron).
3. Dark mode (Carto Dark Matter).

#### Scenario: Cambio de mapa base
- **GIVEN** the user selects a new basemap style button (e.g., "Claro" or "Oscuro")
- **WHEN** the new style is applied via `map.setStyle()`
- **THEN** the underlying map tiles update
- **AND** as soon as the new style is loaded (`style.load`), without waiting for its tiles, the data sources, layers, highlight and buffer are restored with the current filters and visibility.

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
- **AND** a layer is derived again only when one of the filters that affect it changed
- **AND** a map source receives `setData` only when its filtered subset changed, so a change in `tratamiento` or `rubro` does not resend the wetlands.

#### Scenario: Cambio de filtro con el mapa en movimiento
- **GIVEN** the map is panning, zooming or loading tiles
- **WHEN** a filter changes
- **THEN** the map sources are updated in the same render as counters and charts
- **AND** the map shows the same features as the derived snapshot.

#### Scenario: Centroides precalculados
- **GIVEN** the wetland centroids used at low zoom
- **WHEN** the filters change
- **THEN** each centroid is computed once per wetland and reused.

#### Scenario: Sin regresiones
- **GIVEN** the new dashboard is active
- **WHEN** the user interacts with existing features
- **THEN** search, filters, legends, visibility toggles, popups, basemaps, navigation and export behave as before.

### Requirement: Calidad de datos y rendimiento
The derived secondary artifact SHALL contain only valid, deduplicated features and SHALL keep the initial load non-blocking.

#### Scenario: Registros inválidos
- **GIVEN** the source XLSX contains malformed coordinates, out-of-Chile coordinates or duplicate establishment records
- **WHEN** the artifact is generated offline
- **THEN** malformed and out-of-Chile records are excluded
- **AND** records are deduplicated by `id_vu` with aggregated tonnage and record count.

#### Scenario: Región y comuna canónicas
- **GIVEN** the source XLSX contains rows whose `region`/`comuna` values do not match the official territorial code
- **WHEN** the artifact is generated offline
- **THEN** `region` is derived from `codigo_unico_territorial`
- **AND** `comuna` is derived from the modal comuna of that code
- **AND** the number of corrected rows is recorded in the artifact metadata.

#### Scenario: Presupuesto de carga
- **GIVEN** a standard broadband connection
- **WHEN** the viewer loads the secondary artifact
- **THEN** the artifact is at most 5 MiB uncompressed
- **AND** the primary map remains interactive while the secondary layer loads.

#### Scenario: Precisión de coordenadas
- **GIVEN** the wetlands artifact `humedales.geojson`
- **WHEN** it is published
- **THEN** coordinates are stored with at most 6 decimal places (~11 cm)
- **AND** consecutive duplicate vertices are removed while every ring keeps at least four positions.

## REMOVED Requirements

### Requirement: Arquitectura Zero-Server modular sin paso de build
**Reason**: El proyecto incorpora Vite para importar los componentes HTML y compilar el sitio estático.
**Migration**: Reemplazado por "Arquitectura Zero-Server con build estático".

## ADDED Requirements

### Requirement: Arquitectura Zero-Server con build estático
The system SHALL be published as static files generated by Vite (`npm run build` into `dist/`) and deployed to GitHub Pages by a GitHub Actions workflow, without a backend, database or API keys. The JavaScript SHALL be Vanilla ES modules grouped by layer.

#### Scenario: Sitio estático en GitHub Pages
- **GIVEN** a push to `main`
- **WHEN** the deploy workflow runs `npm ci` and `npm run build`
- **THEN** `dist/` is published to GitHub Pages
- **AND** the site works from the repository subpath because asset and data URLs are relative.

#### Scenario: Módulos por capa
- **GIVEN** the JavaScript is grouped as `core/` (configuración, estado, utilidades), `data/` (carga), `map/` (mapa, mapas base, capas, popups), `features/` (filtros, gráficos, exportación, buffer) and `ui/` (eventos y montaje de componentes)
- **WHEN** a developer modifies one module
- **THEN** the change is isolated to that module and its public exports.

#### Scenario: Dependencias empaquetadas
- **GIVEN** the production build
- **WHEN** the site loads
- **THEN** MapLibre GL JS, Chart.js, Turf.js and shp-write come from the bundle, installed as npm dependencies with exact versions
- **AND** Chart.js, Turf.js and shp-write are separate chunks downloaded only when first used
- **AND** no script or stylesheet is requested from a third-party CDN.

#### Scenario: Tailwind compilado
- **GIVEN** the Tailwind classes used in `index.html`, `components/` and `js/`
- **WHEN** the site is built
- **THEN** Tailwind CSS is compiled into the stylesheet instead of being generated in the browser
- **AND** the cascade order is MapLibre, then `css/styles.css`, then Tailwind.

### Requirement: Interfaz en componentes HTML
`index.html` SHALL only declare the page layout and the interface components. Each component SHALL be an HTML file under `components/` that is imported into the bundle and mounted before the interface is initialized.

#### Scenario: Componentes HTML
- **GIVEN** `index.html` declares the panels with custom tags (`<filter-panel>`, `<dashboard-panel>`, `<basemap-switcher>`, `<status-card>`, among others)
- **WHEN** `js/main.js` mounts the components
- **THEN** each tag is replaced by the content of `components/<tag>.html`, including nested components
- **AND** the markup is part of the bundle, so no extra network requests are made
- **AND** adding a component only requires a new file in `components/` and its tag in the HTML.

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

### Requirement: Pruebas automatizadas de la lógica
The system SHALL cover the pure logic (filter predicate and normalization, derived snapshot, chart aggregations, data normalization and utilities) with unit tests that run in Node without a browser, and the deploy workflow SHALL run them before building.

#### Scenario: Ejecución local
- **GIVEN** a developer with the dependencies installed
- **WHEN** they run `npm test`
- **THEN** the tests under `tests/` run with `node:test`, without additional test dependencies.

#### Scenario: Bloqueo del despliegue
- **GIVEN** a push to `main`
- **WHEN** a unit test fails
- **THEN** the workflow stops before `npm run build`
- **AND** the site is not published.

#### Scenario: Lógica separada del DOM y del mapa
- **GIVEN** the chart aggregations and the data normalization
- **WHEN** they are imported by the tests
- **THEN** they live in modules without DOM or MapLibre dependencies (`features/chart-data.js`, `data/normalize.js`).

