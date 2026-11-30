import { REGION_ALIASES } from '../core/config.js';

// Normalización y validación de los datasets: funciones puras, sin DOM.

// Cuenta identificadores repetidos en un campo y avisa en consola si hay alguno.
export function warnDuplicateIds(data, field, label) {
  const seen = new Set();
  let duplicates = 0;
  data.features.forEach((feature) => {
    const id = feature.properties ? feature.properties[field] : undefined;
    if (id === undefined || id === null || id === '') return;
    if (seen.has(id)) duplicates += 1;
    else seen.add(id);
  });
  if (duplicates > 0) {
    console.warn(`${label}: ${duplicates} identificadores repetidos en "${field}"; el resaltado por id puede ser inexacto.`);
  }
  return duplicates;
}

// Descarta entidades sin un punto válido y normaliza las propiedades: textos recortados,
// región oficial, toneladas e id_vu numéricos. Modifica los datos recibidos.
export function normalizeSecondaryData(data) {
  data.features = data.features.filter((feature) => {
    if (!feature || !feature.geometry || feature.geometry.type !== 'Point') return false;
    const coordinates = feature.geometry.coordinates;
    return Array.isArray(coordinates)
      && Number.isFinite(Number(coordinates[0]))
      && Number.isFinite(Number(coordinates[1]));
  });

  data.features.forEach((feature) => {
    const props = feature.properties || {};

    Object.keys(props).forEach((key) => {
      if (typeof props[key] === 'string') {
        props[key] = props[key].trim();
      }
    });

    if (props.region && REGION_ALIASES[props.region]) {
      props.region = REGION_ALIASES[props.region];
    }

    const tonnage = Number(props.toneladas);
    props.toneladas = Number.isFinite(tonnage) ? tonnage : 0;

    const establishmentId = Number(props.id_vu);
    if (Number.isFinite(establishmentId)) {
      props.id_vu = establishmentId;
    }
  });

  return data;
}
