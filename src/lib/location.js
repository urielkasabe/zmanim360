import { Capacitor } from '@capacitor/core';
import { Geolocation } from '@capacitor/geolocation';
import { cityById, cityName, countryName, isInIsrael, nearestCity } from './cities.js';
import { loadWorldCities, nearestWorldCity, regionName, worldCityToLocation } from './worldCities.js';
import { lang, t } from '../i18n/index.js';

/** Texto que corresponde a cada error del plugin de ubicación (códigos OS-PLUG-GLOC-xxxx). */
function gpsErrorKey(e) {
  if (/-(0007|0009|0017)$/.test(e?.code)) return 'location.off'; // apagada, o no quiso activarla
  if (/denied|permission/i.test(String(e?.message || e))) return 'location.denied';
  return 'location.failed';
}

/**
 * Obtiene la ubicación actual por GPS. Los datos se procesan sólo en el dispositivo.
 * Lanza un Error con mensaje traducido si no se puede obtener.
 *
 * ask: true sólo cuando el usuario lo pidió con un toque. getCurrentPosition pide el permiso y,
 * si el GPS está apagado, muestra el cartel de Android para activarlo. Sin `ask` (al abrir la
 * app) se revisa antes, para no mostrar carteles que nadie pidió.
 */
export async function getGpsLocation({ ask = false } = {}) {
  let pos;
  try {
    if (!ask && Capacitor.isNativePlatform()) {
      const perm = await Geolocation.checkPermissions();
      if (perm.location !== 'granted' && perm.coarseLocation !== 'granted') throw new Error('permission');
    }
    pos = await Geolocation.getCurrentPosition({ enableHighAccuracy: false, timeout: 15000, maximumAge: 10 * 60 * 1000 });
  } catch (e) {
    throw new Error(t(gpsErrorKey(e)));
  }

  const { latitude: lat, longitude: lng } = pos.coords;
  // Con GPS el usuario está físicamente en el lugar: usamos la zona horaria del dispositivo.
  const base = {
    source: 'gps',
    lat,
    lng,
    tz: Intl.DateTimeFormat().resolvedOptions().timeZone,
    il: isInIsrael(lat, lng),
    updatedAt: Date.now(),
  };

  // Nombre del lugar: primero una ciudad destacada (nombres traducidos), luego la lista mundial.
  const featured = nearestCity(lat, lng);
  if (featured.city && featured.km < 25) {
    return { ...base, cityId: featured.city.id, name: featured.city.name, country: featured.city.country };
  }
  try {
    await loadWorldCities();
    const w = nearestWorldCity(lat, lng);
    if (w && w.km < 25) {
      const { cityId, name, nameHe, cc, st } = worldCityToLocation(w.city);
      return { ...base, cityId, name, nameHe, cc, st, country: null };
    }
  } catch {
    /* sin lista: se muestra "Mi ubicación" */
  }
  return { ...base, cityId: null, name: null, country: null };
}

/** Nombre del lugar en el idioma actual. */
export function placeName(loc) {
  if (!loc) return '';
  if (loc.cityId && cityById(loc.cityId)) return cityName(loc.cityId, lang());
  if (loc.name) return lang() === 'he' && loc.nameHe ? loc.nameHe : loc.name;
  if (loc.source === 'gps') return t('location.mine');
  return '';
}

/** País (o coordenadas) en el idioma actual. */
export function placeCountry(loc) {
  if (!loc) return '';
  if (loc.cc) return loc.st ? `${loc.st}, ${regionName(loc.cc)}` : regionName(loc.cc);
  if (loc.country) return countryName(loc.country, lang());
  return `${loc.lat.toFixed(2)}°, ${loc.lng.toFixed(2)}°`;
}

export function locationLabel(loc) {
  if (!loc) return '';
  return loc.cityId || loc.cc ? `${placeName(loc)}, ${placeCountry(loc)}` : placeName(loc);
}

export function sameLocation(a, b) {
  if (!a || !b) return false;
  return Math.abs(a.lat - b.lat) < 0.01 && Math.abs(a.lng - b.lng) < 0.01;
}
