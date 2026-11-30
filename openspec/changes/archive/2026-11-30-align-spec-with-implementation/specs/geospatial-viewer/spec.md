## MODIFIED Requirements

### Requirement: Modos de Mapa Base (Satélite, Claro y Oscuro)
The system SHALL provide seamless switching between at least three basemap styles:
1. High-resolution Satellite imagery (Esri World Imagery + Labels overlay).
2. Light mode (Carto Positron).
3. Dark mode (Carto Dark Matter).

#### Scenario: Cambio de mapa base
- **GIVEN** the user selects a new basemap style button (e.g., "Claro" or "Oscuro")
- **WHEN** the new style is applied via `map.setStyle()`
- **THEN** the underlying map tiles update
- **AND** once the new style is idle, the data sources, layers, highlight and buffer are restored with the current filters and visibility.

### Requirement: Control de Visibilidad y Navegación 3D
The system SHALL allow users to toggle layer visibility on/off and interact with perspective/tilt (`pitch`), zoom, and rotation controls.

#### Scenario: Ocultar una capa
- **GIVEN** the "Humedales" or "SINADER" layer checkbox is checked
- **WHEN** the user unchecks the control
- **THEN** the layer becomes invisible (`visibility: 'none'`) without removing its data source from memory
- **AND** the active filters are not modified.

## REMOVED Requirements

### Requirement: Mapa base oscuro por defecto
**Reason**: El visor publicado inicia en Satélite.
**Migration**: Reemplazado por "Mapa base satelital por defecto".

### Requirement: Estado visual coherente del selector
**Reason**: El botón activo al iniciar es "Satélite".
**Migration**: Reemplazado por "Selector de estilo coherente con el mapa inicial".

## ADDED Requirements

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
