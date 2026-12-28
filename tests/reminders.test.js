import { beforeEach, describe, expect, it } from 'vitest';
import { settings as appSettings } from '../src/lib/settings.js';
import { eventsBetween } from '../src/lib/calendar.js';
import { restWindows } from '../src/lib/calendar.js';
import { planReminders } from '../src/lib/reminders.js';
import { allOn, ba, local, place } from './helpers.js';

const TZ = 'America/Argentina/Buenos_Aires';
const DAY = 86400000;
beforeEach(() => { appSettings.language = 'es'; });
const candleTimes = (list, tz = TZ) => list.filter((r) => r.kind === 'candles').map((r) => local(r.at, tz));

describe('silencio en Shabat y Iom Tov', () => {
  it('no suena nada entre las velas y la Havdalá de un Shabat común', () => {
    const list = planReminders(allOn(), ba(2026, 12, 30));
    const start = ba(2027, 1, 1, 19, 52);
    const end = ba(2027, 1, 2, 20, 53);
    expect(list.length).toBeGreaterThan(5);
    expect(list.filter((r) => r.at >= start && r.at < end)).toEqual([]);
  });

  it('sigue sonando el viernes antes de Shabat y el domingo', () => {
    const days = planReminders(allOn(), ba(2026, 12, 30)).map((r) => local(r.at, TZ).slice(0, 10));
    expect(days).toContain('2027-01-01');
    expect(days).toContain('2027-01-03');
  });

  it('abrir la app en pleno Shabat no programa nada hasta la Havdalá', () => {
    const list = planReminders(allOn(), ba(2027, 1, 2, 10));
    expect(list[0].at >= ba(2027, 1, 2, 20, 53)).toBe(true);
  });

  it('Pésaj en la diáspora: tres días seguidos en silencio', () => {
    const list = planReminders(allOn(), ba(2027, 4, 20));
    const days = new Set(list.map((r) => local(r.at, TZ).slice(0, 10)));
    expect(days.has('2027-04-22')).toBe(false);
    expect(days.has('2027-04-23')).toBe(false);
    expect(days.has('2027-04-24')).toBe(false);
    expect(days.has('2027-04-25')).toBe(true); // Jol Hamoed: suena normal
  });

  it('Israel guarda un solo día: el segundo ya suena', () => {
    const days = planReminders(allOn('jerusalem'), new Date(Date.UTC(2027, 3, 20, 9)))
      .map((r) => local(r.at, 'Asia/Jerusalem').slice(0, 10));
    expect(days).not.toContain('2027-04-22');
    expect(days).toContain('2027-04-23');
  });

  it('Iom Kipur también es silencioso', () => {
    const list = planReminders(allOn(), ba(2027, 10, 8)); // Iom Kipur: lunes 11/10/2027
    expect(list.map((r) => local(r.at, TZ).slice(0, 10))).not.toContain('2027-10-11');
  });

  it('en el norte, donde en verano no llega el tzet de 8,5°, Shabat igual es silencioso', () => {
    const s = allOn();
    s.location = { source: 'manual', cityId: null, name: 'Estocolmo', lat: 59.3293, lng: 18.0686, tz: 'Europe/Stockholm', il: false };
    const list = planReminders(s, new Date(Date.UTC(2027, 5, 17, 9))); // jueves; Shabat 19/6
    expect(list.length).toBeGreaterThan(0);
    expect(list.map((r) => local(r.at, 'Europe/Stockholm').slice(0, 10))).not.toContain('2027-06-19');
  });

  it.each(['buenos-aires', 'jerusalem', 'new-york'])('cubre todas las velas y Havdalot del calendario en 2027 (%s)', (city) => {
    const loc = place(city);
    const s = allOn(city);
    const windows = restWindows(new Date(2027, 0, 3), new Date(2027, 11, 30), loc, s);
    for (const items of eventsBetween(new Date(2027, 0, 8), new Date(2027, 11, 25), loc, s).values()) {
      for (const e of items) {
        if (e.desc === 'Candle lighting') {
          expect(windows.some((w) => e.time >= w.start - 60000 && e.time < w.end), `velas ${e.time.toISOString()}`).toBe(true);
        } else if (e.desc === 'Havdalah') {
          expect(windows.some((w) => Math.abs(w.end - e.time) <= 60000), `havdalá ${e.time.toISOString()}`).toBe(true);
        }
      }
    }
  });
});

describe('encendido de velas', () => {
  it('avisa en la víspera de Pésaj y no durante Iom Tov', () => {
    expect(candleTimes(planReminders(allOn(), ba(2027, 4, 20)))).toEqual([
      '2027-04-21 17:49', '2027-04-27 17:42', '2027-04-30 17:39',
    ]);
  });

  it('avisa en la víspera del 7.º día y el viernes siguiente', () => {
    const times = candleTimes(planReminders(allOn(), ba(2027, 4, 25)));
    expect(times.slice(0, 2)).toEqual(['2027-04-27 17:42', '2027-04-30 17:39']);
    expect(times[2]).toMatch(/^2027-05-07 /);
  });

  it('nombra la festividad', () => {
    const [first] = planReminders(allOn(), ba(2027, 4, 20)).filter((r) => r.kind === 'candles');
    expect(first.body).toContain('Pésaj');
  });
});

describe('ventana (tefilot 7 días, velas 14) y último aviso', () => {
  it('tefilot 7 días, velas 14, y sólo hacia adelante', () => {
    const now = ba(2027, 2, 7, 12);
    const list = planReminders(allOn(), now);
    const prayers = list.filter((r) => r.kind !== 'candles');
    expect(prayers.every((r) => r.at > now && r.at - now <= 7 * DAY)).toBe(true);
    expect(prayers.at(-1).at - now).toBeGreaterThan(5 * DAY);
    expect(candleTimes(list).map((x) => x.slice(0, 10))).toEqual(['2027-02-12', '2027-02-19']);
  });

  it('piden abrir la app sólo la última tefilá y las últimas velas', () => {
    for (const day of [3, 4, 5, 6, 7, 8, 9]) {
      const list = planReminders(allOn(), ba(2027, 2, day));
      const last = (f) => list.filter(f).at(-1).at;
      expect(list.filter((r) => r.body.includes('Abrí Zmanim 360')).map((r) => r.at)).toEqual([
        last((r) => r.kind !== 'candles'),
        last((r) => r.kind === 'candles'),
      ]);
    }
  });

  it('respeta los recordatorios que el usuario apagó', () => {
    const list = planReminders(allOn('buenos-aires', { notify: { shajrit: false, arvit: false } }), ba(2027, 2, 7));
    expect(new Set(list.map((r) => r.kind))).toEqual(new Set(['minja', 'candles']));
  });

  it('sólo velas: cubre dos viernes y el primero no pide abrir la app', () => {
    const only = { notify: { shajrit: false, minja: false, arvit: false } };
    const list = planReminders(allOn('buenos-aires', only), ba(2026, 12, 27, 22));
    expect(candleTimes(list).map((x) => x.slice(0, 10))).toEqual(['2027-01-01', '2027-01-08']);
    expect(list.map((r) => r.body.includes('Abrí Zmanim 360'))).toEqual([false, true]);
  });

  it('entra en el límite de 64 avisos de iPhone', () => {
    expect(planReminders(allOn(), ba(2027, 2, 7)).length).toBeLessThanOrEqual(64);
  });
});
