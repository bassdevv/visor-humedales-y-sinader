# Propuesta: Alinear la especificación con la implementación

## Why

Al revisar la arquitectura se detectaron requisitos de la especificación principal que ya no describen el visor publicado:

- El Requirement 7 exige Carto Dark Matter como mapa base inicial, pero el visor arranca en Satélite (Esri World Imagery), con la interfaz en tema oscuro.
- El Requirement 10 exige que el botón "Oscuro" aparezca activo al iniciar; el activo es "Satélite".
- El Requirement 3 indica que las capas se restauran en `style.load`; la implementación espera a `idle` para restaurar datos, simbología y buffer.
- El Requirement 5 menciona un control "Ver Capa GitHub" que ya no existe; hoy hay un control de visibilidad por capa.

## What Changes

- Reemplazar el Requirement 7 por "Mapa base satelital por defecto".
- Reemplazar el Requirement 10 para que el indicador activo sea "Satélite".
- Ajustar los escenarios de los Requirements 3 y 5 a la implementación vigente.

No hay cambios de código: la implementación ya cumple el comportamiento descrito.

## Capabilities

- `geospatial-viewer`: se corrigen requisitos del mapa base inicial, del selector de estilos, de la restauración tras cambio de estilo y del control de visibilidad.
