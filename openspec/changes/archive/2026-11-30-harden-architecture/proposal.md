# Propuesta: Endurecer la arquitectura del visor

## Why

Una revisión de arquitectura del visor terminado encontró puntos débiles que no son estructurales, pero sí afectan la mantenibilidad, el rendimiento y la preparación para producción:

- Código muerto: el evento `viewer:filtered` se emite en cada render y ningún módulo lo escucha; el snapshot guarda `version` y `origin` que nadie lee; varios módulos exportan funciones que solo usan internamente.
- El estado central (`viewerState`, `store`) se exporta como objetos mutables, por lo que cualquier módulo podría saltarse `updateViewerState()`.
- Las dos capas se cargan en paralelo sin coordinación y cada una dispara su propio render y su propio poblado de controles.
- Cada cambio de filtro recalcula los centroides de los humedales y reenvía con `setData` todo el GeoJSON filtrado; los GeoJSON fuente pesan ~7 MB sin simplificar.
- Tailwind se carga desde el Play CDN, que compila en el navegador y no está pensado para producción; las librerías externas no tienen SRI.
- No hay pruebas automatizadas de la lógica pura de filtrado y normalización.
- La documentación de funciones es irregular.
- `index.html` concentra todo el marcado de la interfaz y los módulos JS están en una sola carpeta.

## What Changes

- Eliminar el evento `viewer:filtered`, los campos sin uso del snapshot y los `export` innecesarios.
- Encapsular el estado: lectura mediante funciones de acceso y mutación solo a través de `updateViewerState()`.
- Coordinar la carga inicial con `Promise.all`, validar identificadores únicos y hacer un único render inicial.
- Precalcular centroides y filtrar en el mapa sin reenviar el GeoJSON completo; reducir el peso de los datos.
- Reemplazar el Play CDN de Tailwind por CSS precompilado y añadir SRI a las dependencias de CDN.
- Añadir pruebas unitarias con `node:test`, sin dependencias.
- Agrupar los módulos por capa, extraer la interfaz a componentes HTML e incorporar Vite como build estático, publicado con GitHub Actions.
- Documentar cada función en español.

## Capabilities

- `geospatial-viewer`: se elimina el contrato del evento `viewer:filtered` y se precisan los requisitos de estado, carga, rendimiento y entrega estática.
