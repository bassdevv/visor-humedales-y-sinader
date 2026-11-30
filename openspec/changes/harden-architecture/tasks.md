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
