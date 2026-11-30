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
