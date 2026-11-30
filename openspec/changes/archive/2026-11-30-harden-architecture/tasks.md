# Tareas: Endurecer la arquitectura del visor

## 1. Código muerto

- [x] Eliminar `dispatchFilteredData()` y el evento `viewer:filtered`.
- [x] Eliminar `version` y `origin` del snapshot derivado.
- [x] Quitar `export` de funciones y constantes usadas solo en su módulo.
- [x] Actualizar los requisitos que mencionan `viewer:filtered`.

## 2. Encapsulación del estado

- [x] Dejar de exportar `viewerState`, `filters` y `store` desde `state.js`.
- [x] Exponer `getFilters()`, `getView()`, `getSnapshot()` y `getDataset()` con valores congelados.
- [x] Registrar los datasets cargados con `setDataset()`.
- [x] Eliminar los alias `filteredFeatures` y `filteredSecondaryFeatures`; leer siempre el snapshot.
- [x] Migrar `charts`, `export`, `filters`, `layers` y `data` a las funciones de acceso.

## 3. Carga inicial coordinada

- [x] Reemplazar `loadGeoJsonData()` y `loadSecondaryLayer()` por `loadDatasets()` con `Promise.allSettled`.
- [x] Poblar controles, añadir capas y renderizar una sola vez al terminar ambas descargas.
- [x] Validar la unicidad de `cod_humedal` e `id_vu` al cargar.
- [x] Unificar `applyDataToMap()` y `applySecondaryToMap()` en `ensureMapLayers()`, sin derivar de nuevo el snapshot al cambiar de estilo.
- [x] Verificar la carga con una de las dos capas no disponible.

## 4. Organización, componentes y build

- [x] Agrupar los módulos en `core/`, `data/`, `map/`, `features/` y `ui/`; renombrar `data.js` a `data/loader.js`.
- [x] Extraer el marcado de `index.html` a archivos `components/*.html`.
- [x] Incorporar Vite para importar los componentes (`import.meta.glob` con `?raw`) y compilar a `dist/`.
- [x] Montar los componentes en `main.js` antes de inicializar la interfaz.
- [x] Mover los datos a `public/data/` y eliminar `.nojekyll`.
- [x] Publicar en GitHub Pages con un workflow de GitHub Actions.
- [x] Verificar que el layout del build es idéntico al anterior en escritorio y móvil (49 elementos, 0 diferencias).
- [x] Verificar el build servido desde una subruta, como en GitHub Pages.

## 5. Rendimiento

- [x] Medir `setData` frente a `setFilter` sobre la fuente completa: `setData` del subconjunto termina antes (443 ms frente a 804 ms hasta `idle`), por lo que se mantiene.
- [x] Medir el costo por cambio de filtro: ~30 ms de JS en el hilo principal; no se requiere debounce en la búsqueda.
- [x] Reutilizar la derivación de cada capa cuando no cambian sus filtros y omitir `setData` de fuentes sin cambios.
- [x] Calcular cada centroide de humedal una sola vez.
- [x] Corregir la actualización del mapa durante el movimiento: usar `style.load` (`isStyleReady`) en lugar de `isStyleLoaded()`, que es falso mientras cargan teselas.
- [x] Restaurar las capas tras cambiar el mapa base en `style.load`, sin esperar `idle` ni el respaldo de 2,5 s.
- [x] Redondear las coordenadas de humedales a 6 decimales (3,69 MB a 1,93 MB; 0,49 MB comprimido).

## 6. Producción

- [x] Instalar MapLibre GL JS, Chart.js, Turf.js (solo `circle`, `buffer`, `dissolve`, `flatten`) y shp-write como dependencias npm con versión exacta; shp-write deja de usar `@latest`.
- [x] Cargar Chart.js, Turf.js y shp-write con `import()` dinámico como chunks separados.
- [x] Separar MapLibre en un chunk propio para aprovechar la caché del navegador.
- [x] Compilar Tailwind con PostCSS en lugar del Play CDN, conservando el orden de la cascada.
- [x] Eliminar los prefijos `-webkit-backdrop-filter` manuales: el minificador descartaba la propiedad estándar y se perdía el efecto vidrio.
- [x] Añadir favicon.
- [x] Verificar estilos calculados de 522 elementos de la interfaz y 16 controles del mapa contra la versión original (sin diferencias).
- [x] Verificar que el build no pide scripts ni hojas de estilo a CDNs externos.

## 7. Pruebas

- [x] Extraer las agregaciones de gráficos a `features/chart-data.js` y la normalización de datos a `data/normalize.js`, sin dependencias de DOM ni MapLibre.
- [x] Añadir 32 pruebas con `node:test` para utilidades, estado (predicado, normalización, congelado, coalescencia, caché por capa), agregaciones y normalización.
- [x] Añadir `npm test` y ejecutarlo en el workflow antes del build.
- [x] Verificar que las pruebas detectan errores introducidos a propósito (5 de 5 mutaciones detectadas).

## 8. Documentación

- [x] Documentar cada función con un comentario breve en español (141 funciones).
- [x] Reemplazar los separadores de bloque por una línea `// Zona`.
- [x] Documentar las constantes exportadas de `config.js`.
