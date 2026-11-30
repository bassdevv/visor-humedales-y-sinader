# Especificación: Visor Geoespacial (Geospatial Viewer)

## Purpose
Proveer un visor web geoespacial interactivo, de alto impacto visual y con arquitectura Zero-Server, servido estáticamente desde GitHub Pages sin requerir infraestructura backend ni claves de API propietarias.

## Requirements

### Requirement: Consumo de Capas Geoespaciales Locales/GitHub Pages
The system SHALL fetch GeoJSON datasets using relative URLs (`./data/humedales.geojson`) served directly by the static host, avoiding cross-origin (CORS) complications.

#### Scenario: Carga de la capa principal
- **GIVEN** a valid GeoJSON file located at `./data/humedales.geojson`
- **WHEN** the map finishes its initial style load
- **THEN** the system fetches the GeoJSON, parses its features, adds them to the map canvas, and auto-adjusts viewport bounds (`fitBounds`).

---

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

### Requirement: Interactividad y Popups Atributivos
The system SHALL display informative, styled popups when clicking vector features (points, polygons), presenting all relevant feature properties dynamically.

#### Scenario: Cursor sobre entidades
- **GIVEN** rendered vector elements on the map
- **WHEN** the user hovers over a feature
- **THEN** the cursor changes to `pointer`.

#### Scenario: Popup al hacer clic
- **GIVEN** rendered vector elements on the map
- **WHEN** the user clicks on a feature
- **THEN** a popup opens containing the feature title and key-value properties.

---

### Requirement: Control de Visibilidad y Navegación 3D
The system SHALL allow users to toggle layer visibility on/off and interact with perspective/tilt (`pitch`), zoom, and rotation controls.

#### Scenario: Ocultar una capa
- **GIVEN** the "Humedales" or "SINADER" layer checkbox is checked
- **WHEN** the user unchecks the control
- **THEN** the layer becomes invisible (`visibility: 'none'`) without removing its data source from memory
- **AND** the active filters are not modified.

### Requirement: Instanciación sobre el contenedor existente
The system SHALL initialize MapLibre GL JS using the existing `#map` container, without creating an additional map container or altering the existing interface structure.

#### Scenario: Carga inicial del visor
- **GIVEN** a modern browser loading `index.html` from a static HTTP server or GitHub Pages
- **WHEN** the MapLibre map is instantiated
- **THEN** the map renders inside the existing `#map` element.

---

### Requirement: Vista inicial sobre Chile
The system SHALL initialize the map centered on Chile at zoom level 4.

#### Scenario: Cámara inicial
- **GIVEN** no persisted viewport state
- **WHEN** the map is created
- **THEN** the initial center is approximately `[-71.0, -35.7]` and the initial zoom is `4`.

---

### Requirement: Ocupación del espacio disponible
The system SHALL render the map canvas filling the available viewport space, while preserving the existing floating panel and navigation controls.

#### Scenario: Layout full-screen
- **GIVEN** a browser viewport of any supported size
- **WHEN** `index.html` is displayed
- **THEN** the `#map` canvas occupies the full available width and height
- **AND** the existing panel and controls remain visible without structural changes.

---

### Requirement: Entrega estática y client-side del dataset secundario
The system SHALL fetch the secondary spatial layer from a single static GeoJSON artifact at a relative URL (`./data/sinader_establecimientos.geojson`) and SHALL NOT require a backend, database, API key, or runtime parsing of the source XLSX.

#### Scenario: Carga del artefacto estático
- **GIVEN** a modern browser loading the viewer from a static HTTP server or GitHub Pages
- **WHEN** the secondary layer is requested
- **THEN** the browser downloads only `./data/sinader_establecimientos.geojson`
- **AND** `gi-sinader-2024-ckan.xlsx` is never fetched or parsed by the browser.

#### Scenario: Entorno sin backend
- **GIVEN** an environment with no application server beyond static file hosting
- **WHEN** the viewer initializes and loads the secondary layer
- **THEN** no server-side endpoint, database connection, or secret is required.

---

### Requirement: Ciclo de vida ligado a MapLibre
The system SHALL add the secondary source and layers only after MapLibre has completed its initial load for the active style, and SHALL restore them after any basemap style change without affecting the primary layer.

#### Scenario: Carga inicial
- **GIVEN** the viewer has just loaded and MapLibre has not completed its initial style load
- **WHEN** the page initializes
- **THEN** no secondary source or layer is added before the map `load` event
- **AND** the secondary layer is added once the map is ready.

#### Scenario: Cambio de mapa base
- **GIVEN** the secondary layer is visible
- **WHEN** the user switches between Satélite, Claro and Oscuro
- **THEN** the secondary source and layers are restored on the new style
- **AND** the primary layer, basemap controls and popups continue to work.

#### Scenario: Error de carga aislado
- **GIVEN** the secondary GeoJSON request fails or returns invalid data
- **WHEN** the error is handled
- **THEN** the primary layer, basemap switching, existing filters and popups remain fully functional
- **AND** the viewer reports the secondary layer as unavailable without throwing an unhandled error.

---

### Requirement: Separación entre datos y simbología
The system SHALL keep secondary data acquisition and normalization separate from secondary symbology, so that fetch/validation/transform logic and map styling can change independently.

#### Scenario: Cambio de simbología sin tocar datos
- **GIVEN** the secondary data module fetches and normalizes the GeoJSON
- **WHEN** a developer changes point color, radius or legend labels
- **THEN** only the symbology definition changes
- **AND** no fetch, validation, deduplication or normalization logic is modified.

#### Scenario: Cambio de fuente sin tocar simbología
- **GIVEN** the secondary style definition consumes normalized features
- **WHEN** the data source or normalization rules change
- **THEN** the layer definitions, paint expressions and legend remain unchanged.

---

### Requirement: Integración con filtros y resúmenes existentes
The system SHALL apply shared filters to both layers and SHALL keep wetland-specific filters scoped to the primary layer.

#### Scenario: Filtro de región o comuna
- **GIVEN** both layers are loaded
- **WHEN** the user selects a region or comuna
- **THEN** the primary and secondary layers are filtered by the same normalized value
- **AND** region and comuna options include the union of values from both datasets.

#### Scenario: Búsqueda de texto
- **GIVEN** both layers are loaded
- **WHEN** the user types in the search field
- **THEN** wetlands match by name or code
- **AND** establishments match by establishment name, business name (`razon_social`) or `id_vu`.

#### Scenario: Filtros específicos de humedales
- **GIVEN** the secondary layer is visible
- **WHEN** the user selects a process or a surface range
- **THEN** only the primary layer is filtered
- **AND** the secondary layer remains visible under the shared filters.

#### Scenario: Resúmenes y gráficos
- **GIVEN** the existing counters and legend, or any chart subscribed to the filter update event
- **WHEN** filters change
- **THEN** the visible counts for both layers are updated in the same update cycle
- **AND** the filtered features of both layers are exposed to chart consumers without an additional fetch.

---

### Requirement: Control de visibilidad y popups propios
The system SHALL provide an independent visibility control for the secondary layer and SHALL display secondary-specific popups when a point is clicked.

#### Scenario: Alternar visibilidad
- **GIVEN** the secondary layer is loaded and visible
- **WHEN** the user turns off the secondary layer control
- **THEN** only the secondary layers become invisible
- **AND** the primary layer and its controls remain unchanged.

#### Scenario: Popup de establecimiento
- **GIVEN** a rendered secondary point
- **WHEN** the user hovers over it
- **THEN** the cursor changes to `pointer`
- **WHEN** the user clicks it
- **THEN** a popup shows at least establishment name, business name, `rubro`, region, comuna and aggregated tonnage
- **AND** all displayed values are HTML-escaped.

---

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

### Requirement: Exportación íntegramente en el cliente

The system SHALL generate export files entirely in the browser from the already-loaded data, without a backend, database, API key, or an additional data download.

#### Scenario: Sin backend
- **GIVEN** the viewer is served from a static host (local HTTP server or GitHub Pages)
- **WHEN** the user requests an export
- **THEN** the file is produced in the browser
- **AND** no server-side endpoint, database, or secret is involved.

#### Scenario: Reutilización de datos cargados
- **GIVEN** the primary and secondary datasets are already loaded
- **WHEN** the user requests an export
- **THEN** the export reuses the in-memory filtered features
- **AND** no additional request for the source GeoJSON files is made.

---

### Requirement: Exportación del estado de filtros actual

The system SHALL export only the entities that satisfy the currently active filters, and SHALL exclude layers hidden through their group toggle.

#### Scenario: Subconjunto filtrado
- **GIVEN** active filters on both layers
- **WHEN** the user exports
- **THEN** the file contains only the features that pass those filters
- **AND** the dataset is never exported in full.

#### Scenario: Capa oculta
- **GIVEN** a layer group is switched off with its visibility toggle
- **WHEN** the user exports
- **THEN** the features of that hidden group are excluded from the file.

#### Scenario: Discriminante de capa
- **GIVEN** the export includes features from both layers
- **WHEN** the file is generated
- **THEN** every exported feature carries a `capa` property identifying `humedales` or `establecimientos`.

---

### Requirement: Descarga en GeoJSON

The system SHALL allow downloading the filtered entities as a valid GeoJSON `FeatureCollection`.

#### Scenario: Archivo GeoJSON
- **GIVEN** there is at least one filtered feature
- **WHEN** the user chooses the GeoJSON export
- **THEN** a `FeatureCollection` file is downloaded
- **AND** it contains the filtered features with their original properties plus `capa`.

---

### Requirement: Descarga en Shapefile comprimido en ZIP

The system SHALL allow downloading the filtered entities as Shapefile inside a ZIP archive, producing one shapefile per geometry type present and including its projection file.

#### Scenario: Contenido del ZIP
- **GIVEN** the filtered set contains polygon and/or point geometries
- **WHEN** the user chooses the Shapefile export
- **THEN** the ZIP contains, per geometry type, the `.shp`, `.shx`, `.dbf` and `.prj` files
- **AND** no shapefile mixes different geometry types.

#### Scenario: Proyección declarada
- **GIVEN** the source data is in WGS84 (EPSG:4326)
- **WHEN** the Shapefile is generated
- **THEN** the `.prj` file declares WGS84
- **AND** attribute field names respect the DBF 10-character limit.

#### Scenario: Dependencia cargada bajo demanda
- **GIVEN** the viewer has just loaded
- **WHEN** the user has not requested the Shapefile export
- **THEN** the Shapefile library is not downloaded
- **AND** it is fetched only when the Shapefile export is requested.

---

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

### Requirement: Dashboard analítico de tres gráficos

The system SHALL provide a dashboard with three client-side charts built from the filtered data.

#### Scenario: Presión territorial por región y tratamiento
- **GIVEN** one or more filtered establishments
- **WHEN** the first chart is rendered
- **THEN** it shows the sum of `toneladas` per `region` grouped by `tratamiento` as horizontal stacked bars
- **AND** regions are ordered by total tonnage in descending order
- **AND** the tooltip shows absolute tonnage and the regional percentage.

#### Scenario: Humedales versus presión industrial por comuna
- **GIVEN** filtered wetlands and filtered establishments
- **WHEN** the second chart is rendered
- **THEN** it joins both layers by the composite key `region` + `comuna`
- **AND** it plots the summed `ha` on a logarithmic X axis against the summed `toneladas` on a logarithmic Y axis
- **AND** bubble size represents the number of establishments
- **AND** only comunas with both values greater than zero are plotted
- **AND** the tooltip identifies the comuna, region, hectares, tonnage and establishment count.

#### Scenario: Rubros y tratamiento
- **GIVEN** one or more filtered establishments
- **WHEN** the third chart is rendered
- **THEN** it shows the sum of `toneladas` per `rubro` grouped by `tratamiento` as 100 % horizontal stacked bars
- **AND** it displays the top 10 rubros by total tonnage plus an aggregated "Otros" category
- **AND** the tooltip shows absolute tonnage and the percentage per treatment.

---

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

### Requirement: Dimensión de filtro `rubro`

The system SHALL expose `rubro` as a visible, resettable filter that applies only to establishments and stays synchronized with the third chart.

#### Scenario: Control visible y accesible
- **GIVEN** the secondary layer is available
- **WHEN** the filter panel is rendered
- **THEN** a `rubro` select with a "Todos los rubros" option is available
- **AND** selecting a rubro updates the central filter state.

#### Scenario: Sincronización con el gráfico
- **GIVEN** the third chart is visible
- **WHEN** the user clicks a rubro or changes the `rubro` select
- **THEN** both controls show the same active value.

#### Scenario: Alcance y reset
- **GIVEN** a rubro is active
- **WHEN** the viewer filters wetlands or resets all filters
- **THEN** the rubro does not restrict wetlands
- **AND** the reset clears the rubro together with the other filter dimensions.

#### Scenario: Exportación coherente
- **GIVEN** a rubro filter is active
- **WHEN** the user exports filtered features
- **THEN** the exported subset respects the rubro filter
- **AND** the export metadata records the active rubro.

---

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

### Requirement: El mapa sigue siendo el elemento principal

The system SHALL present the dashboard as a collapsible overlay that does not resize or replace the map.

#### Scenario: Panel superpuesto
- **GIVEN** a supported viewport
- **WHEN** the dashboard is opened
- **THEN** the map canvas keeps its full viewport size
- **AND** at least the majority of the map remains visible
- **AND** the dashboard does not call `map.resize()`.

#### Scenario: Comportamiento responsivo
- **GIVEN** a viewport narrower than 1024 px
- **WHEN** the viewer loads
- **THEN** the dashboard starts collapsed
- **AND** it can be expanded to a bounded height without covering the map controls.

#### Scenario: Encuadre con el panel abierto
- **GIVEN** a filter change caused by a chart selection
- **WHEN** the map fits the filtered features
- **THEN** the padding accounts for the open dashboard
- **AND** the selected features are not hidden behind it.

---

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

### Requirement: Generación de buffer íntegramente en el cliente

The system SHALL generate buffer geometries in the browser from the already-loaded data, using Turf.js loaded on demand, without a backend, database, API key, or additional data download.

#### Scenario: Sin backend
- **GIVEN** the viewer is served from a static host (local HTTP server or GitHub Pages)
- **WHEN** the user generates a buffer
- **THEN** the geometry is produced in the browser
- **AND** no server-side endpoint, database, or secret is involved.

#### Scenario: Dependencia cargada bajo demanda
- **GIVEN** the viewer has just loaded
- **WHEN** the user has not generated a buffer
- **THEN** Turf.js is not downloaded
- **AND** it is fetched only when the buffer is generated.

#### Scenario: Reutilización de datos cargados
- **GIVEN** the primary and secondary datasets are already loaded
- **WHEN** the user generates a buffer
- **THEN** the computation reuses the in-memory features
- **AND** no additional request for the source GeoJSON files is made.

---

### Requirement: Distancia y unidades configurables

The system SHALL let the user choose the buffer distance and its unit, and SHALL produce geometries at that distance.

#### Scenario: Distancia en metros
- **GIVEN** the user enters a distance of 500 and selects meters
- **WHEN** the buffer is generated
- **THEN** each geometry is expanded by 500 meters.

#### Scenario: Distancia en kilómetros
- **GIVEN** the user enters a distance of 1 and selects kilometers
- **WHEN** the buffer is generated
- **THEN** each geometry is expanded by 1 kilometer.

#### Scenario: Distancia inválida
- **GIVEN** the distance is empty, zero or negative
- **WHEN** the user tries to generate the buffer
- **THEN** no buffer is generated
- **AND** an explanatory message is shown.

---

### Requirement: Alcance filtrado y visible

The system SHALL generate the buffer only for the entities that are currently filtered and visible.

#### Scenario: Entidades filtradas
- **GIVEN** filters or hidden groups are active
- **WHEN** the user generates the buffer
- **THEN** only the filtered and visible entities are buffered.

#### Scenario: Grupo oculto
- **GIVEN** the wetlands or establishments group is hidden
- **WHEN** the user generates the buffer
- **THEN** the hidden group is not buffered.

#### Scenario: Sin entidades
- **GIVEN** the current filters and visibility yield zero entities
- **WHEN** the filter state is applied
- **THEN** the generate control is disabled.

---

### Requirement: Buffer para puntos y polígonos

The system SHALL buffer both point and polygon geometries, preserving the layer each buffer originates from.

#### Scenario: Establecimientos
- **GIVEN** establishments (points) are filtered and visible
- **WHEN** the buffer is generated
- **THEN** each point is expanded into a circular polygon at the chosen distance.

#### Scenario: Humedales
- **GIVEN** wetlands (multipolygons) are filtered and visible
- **WHEN** the buffer is generated
- **THEN** each polygon is expanded by the chosen distance.

#### Scenario: Discriminante de capa
- **GIVEN** the buffer includes both layers
- **WHEN** it is rendered
- **THEN** the buffer originating from each layer is visually distinguishable by its `capa` property.

---

### Requirement: Disolución opcional de solapamientos

The system SHALL optionally dissolve overlapping buffers, separately per layer.

#### Scenario: Disolver activado
- **GIVEN** the dissolve option is enabled
- **WHEN** the buffer is generated
- **THEN** overlapping buffers are merged topologically
- **AND** wetlands and establishments remain separate from each other.

#### Scenario: Disolver desactivado
- **GIVEN** the dissolve option is disabled
- **WHEN** the buffer is generated
- **THEN** one buffer geometry is produced per source entity.

#### Scenario: Disolución estable con muchas entidades
- **GIVEN** the dissolve option is enabled and many entities are visible
- **WHEN** the buffer is generated
- **THEN** the result is produced without an internal error
- **AND** the boundaries use a reduced detail to keep the operation stable.

#### Scenario: Fallo de disolución
- **GIVEN** the dissolve operation cannot complete
- **WHEN** the buffer is generated
- **THEN** an explanatory message is shown
- **AND** the viewer remains operational.

---

### Requirement: Visualización y limpieza del buffer

The system SHALL render the result in dedicated map layers, separately from the source data, and SHALL allow removing it.

#### Scenario: Render dedicado
- **GIVEN** a buffer has been generated
- **WHEN** it is added to the map
- **THEN** it is rendered in its own source and layers
- **AND** the original datasets, filters, popups and exports are not modified.

#### Scenario: Limpiar buffer
- **GIVEN** a buffer is visible
- **WHEN** the user clears it
- **THEN** the buffer layers and source are removed
- **AND** the rest of the viewer stays unchanged.

#### Scenario: Cambio de mapa base
- **GIVEN** a buffer is visible
- **WHEN** the user switches the basemap
- **THEN** the buffer is restored on top of the new style
- **AND** it remains visually consistent.

---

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

### Requirement: Mapa base satelital por defecto
The system SHALL use the Satellite style (Esri World Imagery + labels) as the initial basemap, with the interface in dark theme, using public tiles that do not require an API key or backend service.

#### Scenario: Estilo inicial
- **GIVEN** the viewer has just loaded
- **WHEN** the map style is applied
- **THEN** the visible basemap corresponds to Esri World Imagery with the labels overlay
- **AND** the interface uses the dark theme.

### Requirement: Selector de estilo coherente con el mapa inicial
The system SHALL display the Satellite style option as active when the map initializes.

#### Scenario: Indicador de estilo activo
- **GIVEN** the map initializes with the Satellite style
- **WHEN** the viewer finishes loading
- **THEN** the "Satélite" button is shown as active and the other style buttons remain inactive.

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

#### Scenario: Sin vulnerabilidades conocidas
- **GIVEN** the runtime dependencies installed from npm
- **WHEN** `npm audit` runs
- **THEN** it reports no known vulnerabilities
- **AND** MapLibre GL JS is at version 6 or later, which fixes the `DOM.sanitize()` XSS bypass of version 4.

#### Scenario: Worker de MapLibre
- **GIVEN** MapLibre GL JS 6 loads its worker from a separate module file
- **WHEN** the site runs in development or from the production build
- **THEN** the worker URL is set explicitly with `setWorkerUrl()` to the file emitted by Vite.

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

### Requirement: Encuadre en los resultados
The system SHALL provide a "Centrar en resultados" button inside the map navigation control group that fits the map to the filtered features of the visible layers.

#### Scenario: Botón junto al zoom
- **GIVEN** the viewer is loaded
- **WHEN** the map controls are rendered
- **THEN** the fit button is part of the same control group as zoom and compass
- **AND** it is not part of the filter panel.

#### Scenario: Resultados de cualquier capa visible
- **GIVEN** a search that only matches establishments
- **WHEN** the user presses the fit button
- **THEN** the map fits those establishments
- **AND** hidden layers are not considered.

#### Scenario: Encuadre automático
- **GIVEN** a filter change from a select, a chart click or the search box
- **WHEN** the map fits the results
- **THEN** it uses the same visible-layers rule as the fit button.

### Requirement: Pruebas de extremo a extremo
The system SHALL include browser tests with Playwright under `e2e/` that run against the Vite development server and cover loading, charts, map synchronization, basemaps, exports, buffer, error isolation and the mobile drawer.

#### Scenario: Ejecución local
- **GIVEN** a developer with Chrome installed
- **WHEN** they run `npm run test:e2e`
- **THEN** Playwright starts the development server and runs the suite in Chrome.

#### Scenario: Ejecución en CI
- **GIVEN** a push to `main`
- **WHEN** the workflow runs
- **THEN** the end-to-end suite runs in Playwright's Chromium in its own job
- **AND** the deploy does not wait for it, because it depends on external tile and style services.
