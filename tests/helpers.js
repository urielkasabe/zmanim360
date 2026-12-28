import { defaults } from '../src/lib/settings.js';
import { cityById, cityToLocation } from '../src/lib/cities.js';

export const place = (id) => cityToLocation(cityById(id));

/** Ajustes con todos los recordatorios activados (15 min antes). */
export function allOn(cityId = 'buenos-aires', extra = {}) {
  const s = defaults();
  return {
    ...s,
    location: place(cityId),
    ...extra,
    notify: { enabled: true, leadMins: 15, shajrit: true, minja: true, arvit: true, candles: true, ...extra.notify },
  };
}

/** Instante a partir de una hora de Buenos Aires (UTC-3 todo el año). */
export const ba = (y, m, d, h = 12, min = 0) => new Date(Date.UTC(y, m - 1, d, h + 3, min));

/** "2027-04-21 18:04" en la zona indicada. */
export function local(date, tz) {
  const p = Object.fromEntries(
    new Intl.DateTimeFormat('en-CA', {
      timeZone: tz, year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hourCycle: 'h23',
    }).formatToParts(date).map((x) => [x.type, x.value])
  );
  return `${p.year}-${p.month}-${p.day} ${p.hour}:${p.minute}`;
}
