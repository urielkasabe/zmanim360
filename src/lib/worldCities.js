// Lista mundial de ciudades (GeoNames, CC BY 4.0), incluida en la app y usada sin conexión.
// Se carga la primera vez que se busca una ciudad o se usa el GPS.
// Archivo generado por scripts/build-cities.mjs → public/data/cities.txt
import { CITIES, distanceKm, isInIsrael } from './cities.js';
import { intlLocale, lang } from '../i18n/index.js';

let loading = null;
let list = [];

export const normalize = (s) =>
  String(s || '')
    .normalize('NFD')
    .replace(/[̀-֑ͯ-ׇ]/g, '') // acentos latinos y nikud hebreo
    .replace(/[‘’'`´״׳"]/g, '')
    .toLowerCase()
    .replace(/q/g, 'k'); // Qiryat = Kiryat

/** Carga y prepara la lista (una sola vez). */
export function loadWorldCities() {
  if (!loading) {
    loading = fetch('/data/cities.txt')
      .then((r) => r.text())
      .then((text) => {
        const lines = text.split('\n');
        const tzs = lines[0].split('|');
        const out = [];
        for (let i = 1; i < lines.length; i++) {
          const line = lines[i];
          if (!line) continue;
          const [id, name, he, cc, lat, lng, tzi, pop, st] = line.split('|');
          const c = { id: `gn:${id}`, name, he, cc, st: st || '', lat: Number(lat), lng: Number(lng), tz: tzs[Number(tzi)], pop: Number(pop) };
          // No repetir las ciudades destacadas (ya tienen nombres traducidos).
          if (
            CITIES.some((f) => {
              if (Math.abs(f.lat - c.lat) > 0.2 || Math.abs(f.lng - c.lng) > 0.2) return false;
              const km = distanceKm(f.lat, f.lng, c.lat, c.lng);
              // misma ciudad: casi el mismo punto, o cerca y con el mismo comienzo de nombre
              return km < 3 || (km < 12 && normalize(f.name).slice(0, 3) === normalize(c.name).slice(0, 3));
            })
          )
            continue;
          c.key = normalize(`${c.name} ${c.he} ${c.cc} ${c.st}`);
          out.push(c);
        }
        list = out; // ya viene ordenada por población
        return list;
      })
      .catch((e) => {
        loading = null;
        throw e;
      });
  }
  return loading;
}

/** Busca por nombre (en cualquier idioma/escritura disponible). Devuelve las más pobladas primero. */
export function searchWorldCities(query, limit = 40) {
  const q = normalize(query.trim());
  if (q.length < 2) return [];
  const starts = [];
  const contains = [];
  for (const c of list) {
    const i = c.key.indexOf(q);
    if (i === 0 || (i > 0 && c.key[i - 1] === ' ')) starts.push(c);
    else if (i > 0) contains.push(c);
    if (starts.length >= limit) break;
  }
  return starts.concat(contains).slice(0, limit);
}

/** Ciudad más cercana a unas coordenadas (o null si la lista no está cargada). */
export function nearestWorldCity(lat, lng) {
  let best = null;
  let bestD = Infinity;
  for (const c of list) {
    if (Math.abs(c.lat - lat) > 1 || Math.abs(c.lng - lng) > 1.5) continue;
    const d = distanceKm(lat, lng, c.lat, c.lng);
    if (d < bestD) {
      bestD = d;
      best = c;
    }
  }
  return best ? { city: best, km: bestD } : null;
}

/** Nombre del país en el idioma actual a partir del código ISO ("AR" → "Argentina"/"ארגנטינה"). */
export function regionName(cc) {
  try {
    return new Intl.DisplayNames([intlLocale()], { type: 'region' }).of(cc) || cc;
  } catch {
    return cc;
  }
}

/** "NJ, Estados Unidos" / "Argentina" */
export function regionLabel(c) {
  return c.st ? `${c.st}, ${regionName(c.cc)}` : regionName(c.cc);
}

/** Nombre de la ciudad mundial en el idioma actual. */
export function worldCityName(c) {
  return lang() === 'he' && c.he ? c.he : c.name;
}

export function worldCityToLocation(c, source = 'manual') {
  return {
    source,
    cityId: c.id,
    name: c.name,
    nameHe: c.he || '',
    cc: c.cc,
    st: c.st || '',
    country: null,
    lat: c.lat,
    lng: c.lng,
    tz: c.tz,
    il: (c.cc === 'IL' || c.cc === 'PS') && isInIsrael(c.lat, c.lng),
  };
}
