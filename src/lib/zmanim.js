import { Location, Zmanim } from '@hebcal/core';
import { addDays } from './time.js';
import { t } from '../i18n/index.js';

// Perfiles halájicos disponibles. Todos calculan al nivel del mar (sin elevación).
// IMPORTANTE: los perfiles deben ser validados por el asesor rabínico antes de publicar.
export const METHOD_IDS = ['gra', 'mga', 'rt', 'ovadia'];

/** { label, short, description } del método en el idioma actual. */
export function methodInfo(id) {
  const m = METHOD_IDS.includes(id) ? id : 'gra';
  return {
    label: t(`methods.${m}.label`),
    short: t(`methods.${m}.short`),
    description: t(`methods.${m}.description`),
  };
}

const MS_MIN = 60000;

export function makeHebcalLocation(loc) {
  return new Location(loc.lat, loc.lng, !!loc.il, loc.tz, loc.name || 'GPS', undefined, undefined, 0);
}

const valid = (d) => d instanceof Date && !isNaN(d.getTime());
const plus = (d, ms) => (valid(d) ? new Date(d.getTime() + ms) : new Date(NaN));

/**
 * Calcula los zmanim de una fecha civil para una ubicación.
 * Devuelve { list: [{key,label,hint,time}], byKey, prayers, polar }
 * (label/hint/name ya traducidos al idioma actual).
 */
export function computeZmanim(civil, loc, method = 'gra') {
  const gloc = makeHebcalLocation(loc);
  const zm = new Zmanim(gloc, civil, false);

  const sunrise = zm.sunrise();
  const sunset = zm.sunset();
  const shaah = valid(sunrise) && valid(sunset) ? (sunset - sunrise) / 12 : NaN;

  const chatzot = zm.chatzot();
  // Jatzot halaila que cierra Arvit: hebcal devuelve, para cada fecha, la medianoche del
  // COMIENZO de esa fecha; la que sigue a esta noche es la de la fecha siguiente.
  const chatzotNight = new Zmanim(gloc, addDays(civil, 1), false).chatzotNight();
  const minchaGedola = zm.minchaGedola();
  const minchaKetana = zm.minchaKetana();
  const plag = zm.plagHaMincha();

  // [clave, clave de nombre, clave de aclaración, hora]
  let rows;
  if (method === 'ovadia') {
    const alot = plus(sunrise, -1.2 * shaah);
    const tzet72z = plus(sunset, 1.2 * shaah);
    const mgaHour = valid(alot) && valid(tzet72z) ? (tzet72z - alot) / 12 : NaN;
    rows = [
      ['alot', 'alot', 'min72z', alot],
      ['netz', 'netz', 'sunrise', sunrise],
      ['shmaMGA', 'shma', 'mga', plus(alot, 3 * mgaHour)],
      ['shma', 'shma', 'gra', zm.sofZmanShma()],
      ['tefila', 'tefila', 'gra', zm.sofZmanTfilla()],
      ['chatzot', 'chatzot', 'midday', chatzot],
      ['minchaGedola', 'minchaGedola', null, minchaGedola],
      ['minchaKetana', 'minchaKetana', null, minchaKetana],
      ['plag', 'plag', null, plag],
      ['shkia', 'shkia', 'sunset', sunset],
      ['tzeit', 'tzeit', 'min135z', plus(sunset, 0.225 * shaah)],
      ['tzeitRT', 'tzeitRT', 'min72z', tzet72z],
    ];
  } else if (method === 'mga') {
    rows = [
      ['alot', 'alot', 'min72', plus(sunrise, -72 * MS_MIN)],
      ['misheyakir', 'misheyakir', 'misheyakir', zm.misheyakir()],
      ['netz', 'netz', 'sunrise', sunrise],
      ['shma', 'shma', 'mga', zm.sofZmanShmaMGA()],
      ['tefila', 'tefila', 'mga', zm.sofZmanTfillaMGA()],
      ['chatzot', 'chatzot', 'midday', chatzot],
      ['minchaGedola', 'minchaGedola', null, minchaGedola],
      ['minchaKetana', 'minchaKetana', null, minchaKetana],
      ['plag', 'plag', null, plag],
      ['shkia', 'shkia', 'sunset', sunset],
      ['tzeit', 'tzeit', 'deg85', zm.tzeit(8.5)],
      ['tzeitRT', 'tzeitRT', 'min72', plus(sunset, 72 * MS_MIN)],
    ];
  } else if (method === 'rt') {
    // Rabenu Tam: el día según el GRA; la noche (tzet) 72 minutos después de la shkiá.
    // Arvit y el cambio de fecha hebrea usan este tzet.
    rows = [
      ['alot', 'alot', 'deg161', zm.alotHaShachar()],
      ['misheyakir', 'misheyakir', 'misheyakir', zm.misheyakir()],
      ['netz', 'netz', 'sunrise', sunrise],
      ['shma', 'shma', 'gra', zm.sofZmanShma()],
      ['tefila', 'tefila', 'gra', zm.sofZmanTfilla()],
      ['chatzot', 'chatzot', 'midday', chatzot],
      ['minchaGedola', 'minchaGedola', null, minchaGedola],
      ['minchaKetana', 'minchaKetana', null, minchaKetana],
      ['plag', 'plag', null, plag],
      ['shkia', 'shkia', 'sunset', sunset],
      ['tzeitGeonim', 'tzeit', 'geonim', zm.tzeit(8.5)],
      ['tzeit', 'tzeitRT', 'min72', plus(sunset, 72 * MS_MIN)],
    ];
  } else {
    rows = [
      ['alot', 'alot', 'deg161', zm.alotHaShachar()],
      ['misheyakir', 'misheyakir', 'misheyakir', zm.misheyakir()],
      ['netz', 'netz', 'sunrise', sunrise],
      ['shma', 'shma', 'gra', zm.sofZmanShma()],
      ['tefila', 'tefila', 'gra', zm.sofZmanTfilla()],
      ['chatzot', 'chatzot', 'midday', chatzot],
      ['minchaGedola', 'minchaGedola', null, minchaGedola],
      ['minchaKetana', 'minchaKetana', null, minchaKetana],
      ['plag', 'plag', null, plag],
      ['shkia', 'shkia', 'sunset', sunset],
      ['tzeit', 'tzeit', 'deg85', zm.tzeit(8.5)],
    ];
  }

  const list = rows.map(([key, labelKey, hintKey, time]) => ({
    key,
    label: t(`zmanim.${labelKey}`),
    hint: hintKey ? t(`hints.${hintKey}`) : '',
    time,
  }));
  const byKey = Object.fromEntries(list.map((r) => [r.key, r.time]));

  // Ventanas de tefilá derivadas de los zmanim (no son horarios de minián comunitario).
  const prayers = [
    { key: 'shajrit', icon: 'sunrise', period: 'morning', start: byKey.netz, end: byKey.tefila },
    { key: 'minja', icon: 'sun', period: 'afternoon', start: byKey.minchaGedola, end: byKey.shkia },
    { key: 'arvit', icon: 'moon', period: 'night', start: byKey.tzeit, end: chatzotNight },
  ].map((p) => ({ ...p, name: t(`prayers.${p.key}`), periodLabel: t(`periods.${p.period}`) }));

  const polar = !valid(sunrise) || !valid(sunset);

  return { list, byKey, prayers, polar };
}

/**
 * Determina la próxima tefilá (o la que está en curso) respecto de `now`.
 * Mira ayer (Arvit sigue vigente después de medianoche, hasta jatzot halaila), hoy y mañana.
 */
export function nextPrayer(todayCivil, loc, method, now = new Date()) {
  for (const offset of [-1, 0, 1]) {
    const day = computeZmanim(addDays(todayCivil, offset), loc, method);
    for (const p of day.prayers) {
      if (!valid(p.start)) continue;
      if (now < p.start) return { ...p, status: 'upcoming', dayOffset: offset };
      if (valid(p.end) && now < p.end) return { ...p, status: 'current', dayOffset: offset };
    }
  }
  return null;
}
