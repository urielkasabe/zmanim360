import { describe, expect, it } from 'vitest';
import { computeZmanim, METHOD_IDS, nextPrayer } from '../src/lib/zmanim.js';
import { addDays } from '../src/lib/time.js';
import { ba, place } from './helpers.js';

// Referencia independiente (api.sunrise-sunset.org, consultada el 27/12/2026), en UTC.
const REFERENCE = [
  ['buenos-aires', '2027-01-15', '2027-01-15T08:56:34Z', '2027-01-15T23:09:13Z'],
  ['buenos-aires', '2027-06-21', '2027-06-21T11:00:16Z', '2027-06-21T20:50:24Z'],
  ['buenos-aires', '2027-09-23', '2027-09-23T09:41:20Z', '2027-09-23T21:50:29Z'],
  ['jerusalem', '2027-01-15', '2027-01-15T04:39:22Z', '2027-01-15T14:57:28Z'],
  ['jerusalem', '2027-06-21', '2027-06-21T02:34:06Z', '2027-06-21T16:47:42Z'],
  ['jerusalem', '2027-09-23', '2027-09-23T03:27:46Z', '2027-09-23T15:35:28Z'],
  ['miami', '2027-01-15', '2027-01-15T12:08:53Z', '2027-01-15T22:51:26Z'],
  ['miami', '2027-06-21', '2027-06-21T10:30:05Z', '2027-06-22T00:15:05Z'],
  ['miami', '2027-09-23', '2027-09-23T11:09:43Z', '2027-09-23T23:16:32Z'],
  ['new-york', '2027-01-15', '2027-01-15T12:17:46Z', '2027-01-15T21:53:03Z'],
  ['new-york', '2027-06-21', '2027-06-21T09:24:58Z', '2027-06-22T00:30:43Z'],
  ['new-york', '2027-09-23', '2027-09-23T10:44:31Z', '2027-09-23T22:52:15Z'],
  ['melbourne', '2027-01-15', '2027-01-14T19:14:25Z', '2027-01-15T09:44:13Z'],
  ['melbourne', '2027-06-21', '2027-06-20T21:35:31Z', '2027-06-21T07:08:08Z'],
  ['melbourne', '2027-09-23', '2027-09-22T20:08:36Z', '2027-09-23T08:16:51Z'],
];
const civil = (ymd) => { const [y, m, d] = ymd.split('-').map(Number); return new Date(y, m - 1, d); };
const minutesApart = (a, b) => Math.abs(a - b) / 60000;

describe('netz y shkiá coinciden con una fuente independiente (±2 min)', () => {
  it.each(REFERENCE)('%s %s', (city, day, rise, set) => {
    const { byKey } = computeZmanim(civil(day), place(city), 'gra');
    expect(minutesApart(byKey.netz, new Date(rise))).toBeLessThanOrEqual(2);
    expect(minutesApart(byKey.shkia, new Date(set))).toBeLessThanOrEqual(2);
  });
});

describe('ventanas de tefilá', () => {
  it.each(METHOD_IDS)('cada tefilá termina después de empezar, todo el año (%s)', (method) => {
    for (const city of ['buenos-aires', 'jerusalem', 'moscu']) {
      for (let i = 0; i < 365; i += 3) {
        for (const p of computeZmanim(addDays(new Date(2027, 0, 1), i), place(city), method).prayers) {
          expect(p.end > p.start, `${city} día ${i} ${p.key}`).toBe(true);
        }
      }
    }
  });

  it('Rabenu Tam: tzet es 72 minutos después de la shkiá', () => {
    const { byKey } = computeZmanim(new Date(2027, 0, 15), place('buenos-aires'), 'rt');
    expect(minutesApart(byKey.tzeit, byKey.shkia)).toBeCloseTo(72, 1);
  });

  it('Magen Avraham adelanta el límite del Shemá respecto del GRA', () => {
    const at = (m) => computeZmanim(new Date(2027, 0, 15), place('buenos-aires'), m).byKey.shma;
    expect(at('mga') < at('gra')).toBe(true);
  });
});

describe('tefilá en curso (errores de Arvit corregidos)', () => {
  const loc = place('buenos-aires');
  const at = (d, h, m) => nextPrayer(new Date(2026, 11, d), loc, 'gra', ba(2026, 12, d, h, m));
  it('19:00 → Minjá en curso', () => expect(at(3, 19, 0)).toMatchObject({ key: 'minja', status: 'current' }));
  it('21:30 → Arvit en curso', () => expect(at(3, 21, 30)).toMatchObject({ key: 'arvit', status: 'current', dayOffset: 0 }));
  it('00:20 → sigue el Arvit de la noche anterior', () =>
    expect(at(4, 0, 20)).toMatchObject({ key: 'arvit', status: 'current', dayOffset: -1 }));
  it('01:00 → próxima: Shajrit', () => expect(at(4, 1, 0)).toMatchObject({ key: 'shajrit', status: 'upcoming' }));
});
