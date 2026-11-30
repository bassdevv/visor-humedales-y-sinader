# Propuesta: Resolver los pendientes de la revisión de arquitectura

## Why

Al cerrar `harden-architecture` quedaron pendientes:

- `npm audit` reporta una vulnerabilidad crítica en MapLibre GL JS 4.7.1 (bypass del sanitizador XSS en `DOM.sanitize()`), corregida solo en la versión 6.
- El botón "Centrar en resultados" considera solo los humedales: si los filtros dejan únicamente establecimientos, no hace nada.
- Las pruebas de navegador usadas durante la revisión no forman parte del repositorio.

Un cuarto pendiente, el texto de fuente del popup, resultó ser un falso positivo: la línea "Fuente: SINADER 2024 · MMA" pertenece al popup de establecimientos y es correcta.

## What Changes

- Actualizar MapLibre GL JS a 6.20.0: importaciones con nombre (el paquete ya no tiene exportación por defecto) y `setWorkerUrl()` para el worker, que ahora es un módulo aparte.
- Unificar el encuadre en `fitToFilteredResults()`, que considera las entidades filtradas de las capas visibles.
- Añadir la suite de Playwright en `e2e/`, el script `npm run test:e2e` y un job no bloqueante en el workflow.

## Capabilities

- `geospatial-viewer`: se precisan las dependencias y el worker de MapLibre, el encuadre en resultados y las pruebas de extremo a extremo.
