// Decide QUÉ recordatorios corresponden (sin tocar el teléfono, para poder probarlo).
// notifications.js los programa en Android/iOS. Pruebas: tests/reminders.test.js
import { computeZmanim } from './zmanim.js';
import { restWindows } from './calendar.js';
import { addDays, civilDate, fmtTime, ymdInTz } from './time.js';
import { placeName } from './location.js';
import { t } from '../i18n/index.js';

// Las velas se programan más lejos: quien sólo usa ese aviso no debe perder un Shabat
// por no abrir la app una semana.
export const PRAYER_DAYS = 7;
export const CANDLE_DAYS = 14;

/**
 * Recordatorios próximos (tefilot 7 días, velas 14), ordenados: [{ at, kind, title, body }].
 *  • Nada suena desde el encendido de velas hasta la Havdalá (Shabat y Iom Tov).
 *  • Las velas se avisan antes de cada Shabat y de cada víspera de Iom Tov.
 *  • La última tefilá y las últimas velas piden abrir la app: al abrirla se programan los siguientes.
 */
export function planReminders(settings, now = new Date()) {
  const n = settings.notify;
  const loc = settings.location;
  const lead = Number(n.leadMins) * 60000;
  const place = placeName(loc);
  const today = civilDate(ymdInTz(now, loc.tz));
  const limitFor = (kind) => now.getTime() + (kind === 'candles' ? CANDLE_DAYS : PRAYER_DAYS) * 86400000;
  // Desde unos días antes, por si ahora mismo es Shabat o Iom Tov.
  const rest = restWindows(addDays(today, -4), addDays(today, CANDLE_DAYS + 4), loc, settings);
  const isRest = (d) => rest.some((w) => d >= w.start && d < w.end);

  const list = [];
  const add = (event, kind, title, body) => {
    if (!(event instanceof Date) || isNaN(event)) return;
    const at = new Date(event.getTime() - lead);
    if (at.getTime() <= now.getTime() + 30000 || at.getTime() > limitFor(kind) || isRest(at)) return;
    list.push({ at, kind, title, body });
  };

  for (let i = 0; i <= PRAYER_DAYS; i++) {
    for (const p of computeZmanim(addDays(today, i), loc, settings.method).prayers) {
      if (!n[p.key]) continue;
      add(
        p.start,
        p.key,
        t('notify.prayerTitle', { p: p.name, n: n.leadMins }),
        t('notify.prayerBody', { p: p.name, t: fmtTime(p.start, loc.tz, settings.hour12), place })
      );
    }
  }

  if (n.candles) {
    for (const w of rest) {
      const when = fmtTime(w.start, loc.tz, settings.hour12);
      add(
        w.start,
        'candles',
        t('notify.candlesTitle', { n: n.leadMins }),
        `${w.title ? w.title + ' · ' : ''}${t('notify.candlesBody', { t: when, place })}`
      );
    }
  }

  list.sort((a, b) => a.at - b.at);
  for (const isKind of [(r) => r.kind !== 'candles', (r) => r.kind === 'candles']) {
    const last = list.filter(isKind).pop();
    if (last) last.body = `${t('notify.openApp')}\n${last.body}`;
  }
  return list;
}
