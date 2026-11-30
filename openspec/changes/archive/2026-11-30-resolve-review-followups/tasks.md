# Tareas: Resolver los pendientes de la revisión

## 1. MapLibre 6

- [x] Actualizar `maplibre-gl` a 6.20.0 con versión exacta; `npm audit` sin hallazgos.
- [x] Reemplazar la importación por defecto por importaciones con nombre (`Map`, `NavigationControl`, `LngLatBounds`, `Popup`).
- [x] Indicar la URL del worker con `setWorkerUrl()` y `?url` de Vite.
- [x] Verificar que la interfaz (514 elementos) y los controles del mapa (23 elementos) no cambian respecto de MapLibre 4.7.1.
- [x] Verificar filtros, gráficos, mapa en movimiento, mapas base, exportaciones y buffer.

## 2. Encuadre

- [x] Unificar `fitToFilteredResults()` y `fitToCurrentResultsNow()`: entidades filtradas de las capas visibles.
- [x] Usar la misma función en el botón, la búsqueda y el encuadre tras selects y gráficos.

## 3. Pruebas de extremo a extremo

- [x] Añadir `@playwright/test`, `playwright.config.js` y 19 pruebas en `e2e/`.
- [x] Añadir `npm run test:e2e` y el job `e2e` del workflow, sin bloquear el despliegue.
- [x] Verificar que la suite detecta la regresión del mapa en movimiento.

## 4. Revisión del popup

- [x] Confirmar que "Fuente: SINADER 2024 · MMA" corresponde al popup de establecimientos; no requiere cambios.
