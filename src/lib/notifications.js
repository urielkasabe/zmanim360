import { LocalNotifications } from '@capacitor/local-notifications';
import { computeZmanim } from './zmanim.js';
import { upcomingShabbat } from './calendar.js';
import { addDays, fmtTime, todayCivil } from './time.js';
import { placeName } from './location.js';
import { t } from '../i18n/index.js';
import { alarmNotificationExtras, ensureAlarmChannel } from './alarm.js';

// Rango de IDs propios para poder reemplazarlos sin tocar otras notificaciones.
const ID_BASE = 7000;
const ID_MAX = 7999;
const DAYS_AHEAD = 7; // iOS permite hasta 64 notificaciones pendientes.

export async function ensurePermission() {
  try {
    let p = await LocalNotifications.checkPermissions();
    if (p.display !== 'granted') p = await LocalNotifications.requestPermissions();
    return p.display === 'granted';
  } catch {
    return false;
  }
}

async function cancelOurs() {
  try {
    const { notifications } = await LocalNotifications.getPending();
    const ours = notifications.filter((n) => n.id >= ID_BASE && n.id <= ID_MAX);
    if (ours.length) await LocalNotifications.cancel({ notifications: ours.map((n) => ({ id: n.id })) });
  } catch {
    /* sin soporte en esta plataforma */
  }
}

/**
 * Reprograma los avisos locales de los próximos días según los ajustes.
 * Se llama al abrir la app y cada vez que cambian ubicación, método o preferencias.
 */
export async function rescheduleNotifications(settings) {
  await cancelOurs();
  const n = settings.notify;
  if (!n.enabled) return { scheduled: 0 };

  const granted = await ensurePermission();
  await ensureAlarmChannel(); // recordatorios con sonido y vibración de alarma (Android)
  if (!granted) return { scheduled: 0, denied: true };

  const loc = settings.location;
  const lead = Number(n.leadMins) * 60000;
  const now = Date.now();
  const list = [];
  let id = ID_BASE;
  const today = todayCivil(loc.tz);
  const place = placeName(loc);

  const push = (at, title, body) => {
    if (!(at instanceof Date) || isNaN(at) || at.getTime() <= now + 30000) return;
    list.push({
      id: id++,
      title,
      body,
      largeIcon: 'ic_notification_large',
      schedule: { at, allowWhileIdle: true },
      ...alarmNotificationExtras(),
    });
  };

  for (let i = 0; i < DAYS_AHEAD; i++) {
    const day = computeZmanim(addDays(today, i), loc, settings.method);
    for (const p of day.prayers) {
      if (!n[p.key] || !p.start) continue;
      const when = fmtTime(p.start, loc.tz, settings.hour12);
      push(
        new Date(p.start.getTime() - lead),
        t('notify.prayerTitle', { p: p.name, n: n.leadMins }),
        t('notify.prayerBody', { p: p.name, t: when, place })
      );
    }
  }

  if (n.candles) {
    const seen = new Set();
    for (const offset of [0, 7]) {
      const sh = upcomingShabbat(addDays(today, offset), loc, settings);
      if (sh.candles && !seen.has(sh.candles.getTime())) {
        seen.add(sh.candles.getTime());
        const when = fmtTime(sh.candles, loc.tz, settings.hour12);
        push(
          new Date(sh.candles.getTime() - lead),
          t('notify.candlesTitle', { n: n.leadMins }),
          `${sh.parsha ? sh.parsha + ' · ' : ''}${t('notify.candlesBody', { t: when, place })}`
        );
      }
    }
  }

  if (list.length) {
    try {
      await LocalNotifications.schedule({ notifications: list });
    } catch (e) {
      console.warn('No se pudieron programar las notificaciones', e);
      return { scheduled: 0, error: true };
    }
  }
  return { scheduled: list.length };
}
