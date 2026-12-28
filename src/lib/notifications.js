import { LocalNotifications } from '@capacitor/local-notifications';
import { planReminders } from './reminders.js';
import { alarmNotificationExtras, ensureAlarmChannel } from './alarm.js';

// Rango de IDs propios para poder reemplazarlos sin tocar otras notificaciones.
const ID_BASE = 7000;
const ID_MAX = 7999;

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

  const list = planReminders(settings).map((r, i) => ({
    id: ID_BASE + i,
    title: r.title,
    body: r.body,
    largeBody: r.body, // texto completo al expandir (Android)
    largeIcon: 'ic_notification_large',
    schedule: { at: r.at, allowWhileIdle: true },
    ...alarmNotificationExtras(),
  }));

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
