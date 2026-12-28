// Dirección de tefilá.
//
// Reglas aplicadas:
//  • En Ierushalaim: hacia el lugar del Mikdash (Har Habait / Kodesh Hakodashim).
//  • En Eretz Israel: directamente hacia Ierushalaim.
//  • En jutz laáretz: el cuerpo se orienta hacia Eretz Israel y el corazón hacia
//    Ierushalaim y el Mikdash. Ej.: quien está al oeste de Israel reza hacia el este,
//    quien está al este reza hacia el oeste. Por eso, por defecto se usa el rumbo
//    "según el mapa" (loxodrómico, rumbo constante). Opcionalmente puede elegirse la
//    ruta más corta sobre el globo (círculo máximo).
import { distanceKm, isInIsrael } from './cities.js';
import { t, tv } from '../i18n/index.js';
import magvarPkg from 'magvar';

/**
 * Declinación magnética (grados; positiva = este, negativa = oeste) según el
 * Modelo Magnético Mundial WMM 2025 (válido 2025–2030). Se calcula sin conexión.
 * La brújula del teléfono mide el norte magnético: norte verdadero = magnético + declinación.
 */
export function declination(lat, lng, date = new Date()) {
  try {
    const d = magvarPkg.magvar(lat, lng, 0, date);
    return Number.isFinite(d) ? d : 0;
  } catch {
    return 0;
  }
}

// Lugar aproximado del Kodesh Hakodashim (Har Habait).
export const HAR_HABAIT = { lat: 31.7781, lng: 35.2354 };

// Radio aproximado de Ierushalaim para el mensaje "estás en Ierushalaim".
const JERUSALEM_RADIUS_KM = 8;

export const DIRECTION_IDS = ['eretz', 'greatCircle'];

/** { label, short, description } del criterio en el idioma actual. */
export function directionInfo(id) {
  const m = DIRECTION_IDS.includes(id) ? id : 'eretz';
  return {
    label: t(`directionMethods.${m}.label`),
    short: t(`directionMethods.${m}.short`),
    description: t(`directionMethods.${m}.description`),
  };
}

const toRad = (d) => (d * Math.PI) / 180;
const toDeg = (r) => (r * 180) / Math.PI;
const norm360 = (d) => ((d % 360) + 360) % 360;

/** Rumbo inicial por círculo máximo (ruta más corta). */
export function greatCircleBearing(lat, lng, target = HAR_HABAIT) {
  const φ1 = toRad(lat);
  const φ2 = toRad(target.lat);
  const Δλ = toRad(target.lng - lng);
  const y = Math.sin(Δλ) * Math.cos(φ2);
  const x = Math.cos(φ1) * Math.sin(φ2) - Math.sin(φ1) * Math.cos(φ2) * Math.cos(Δλ);
  return norm360(toDeg(Math.atan2(y, x)));
}

/** Rumbo loxodrómico (constante, "según el mapa"). */
export function rhumbBearing(lat, lng, target = HAR_HABAIT) {
  const φ1 = toRad(lat);
  const φ2 = toRad(target.lat);
  let Δλ = toRad(target.lng - lng);
  if (Math.abs(Δλ) > Math.PI) Δλ = Δλ > 0 ? -(2 * Math.PI - Δλ) : 2 * Math.PI + Δλ;
  const Δψ = Math.log(Math.tan(Math.PI / 4 + φ2 / 2) / Math.tan(Math.PI / 4 + φ1 / 2));
  return norm360(toDeg(Math.atan2(Δλ, Δψ)));
}

/**
 * Dirección de tefilá para una ubicación.
 * Devuelve { bearing, zone: 'jerusalem' | 'israel' | 'abroad', method, distance }
 */
export function prayerDirection(loc, method = 'eretz') {
  const distance = distanceKm(loc.lat, loc.lng, HAR_HABAIT.lat, HAR_HABAIT.lng);
  const inIsrael = !!loc.il || isInIsrael(loc.lat, loc.lng);

  if (distance <= JERUSALEM_RADIUS_KM) {
    return { bearing: greatCircleBearing(loc.lat, loc.lng), zone: 'jerusalem', method: 'direct', distance };
  }
  if (inIsrael) {
    return { bearing: greatCircleBearing(loc.lat, loc.lng), zone: 'israel', method: 'direct', distance };
  }
  const m = DIRECTION_IDS.includes(method) ? method : 'eretz';
  const bearing = m === 'greatCircle' ? greatCircleBearing(loc.lat, loc.lng) : rhumbBearing(loc.lat, loc.lng);
  return { bearing, zone: 'abroad', method: m, distance };
}

// Compatibilidad: rumbo por defecto.
export function bearingToJerusalem(lat, lng) {
  return greatCircleBearing(lat, lng);
}



export function cardinalName(deg) {
  return tv('mizraj.points')[Math.round(norm360(deg) / 22.5) % 16];
}

/** Diferencia firmada más corta entre dos ángulos (-180..180). */
export function angleDelta(target, current) {
  return norm360(target - current + 180) - 180;
}

/**
 * Ángulo para dibujar, sin saltos: sigue sumando (361°, 362°…) al cruzar el norte en vez de
 * volver a 0°, porque la animación recorre los números y si no daría la vuelta entera.
 */
export function continuousAngle(shown, next) {
  return shown + angleDelta(next, shown);
}
