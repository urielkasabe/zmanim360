// Recordatorios estilo alarma: canal de notificaciones de prioridad alta (Android) cuyo
// sonido el usuario elige entre los tonos del teléfono.
// La parte nativa está en android/app/src/main/java/com/zmanim360/app/ZmanimAlarmPlugin.java.
import { Capacitor, registerPlugin } from '@capacitor/core';
import { LocalNotifications } from '@capacitor/local-notifications';
import { t } from '../i18n/index.js';

export const ALARM_CHANNEL_ID = 'z360-alarms';
const ZmanimAlarm = registerPlugin('ZmanimAlarm');

export const isAndroid = () => Capacitor.getPlatform() === 'android';

/** Crea (o actualiza el nombre de) el canal de alarmas. No hace nada fuera de Android. */
export async function ensureAlarmChannel() {
  if (!isAndroid()) return;
  try {
    await ZmanimAlarm.ensureChannel({
      name: t('settings.alarmChannel'),
      description: t('settings.alarmChannelDesc'),
    });
  } catch (e) {
    console.warn('No se pudo crear el canal de alarmas', e);
  }
}

/** Abre la pantalla de Android donde se elige el tono de los recordatorios. */
export async function openAlarmSoundSettings() {
  if (!isAndroid()) return;
  await ensureAlarmChannel();
  await ZmanimAlarm.openSoundSettings();
}

/** Nombre del tono elegido: { title, silent }. */
export async function getAlarmSound() {
  if (!isAndroid()) return { title: '', silent: false };
  try {
    return await ZmanimAlarm.getSound();
  } catch {
    return { title: '', silent: false };
  }
}

/** Opciones que se agregan a cada recordatorio para que use el canal de alarmas. */
export function alarmNotificationExtras() {
  return isAndroid() ? { channelId: ALARM_CHANNEL_ID } : {};
}

/** Programa una alarma de prueba dentro de 5 segundos. */
export async function testAlarm() {
  await ensureAlarmChannel();
  await LocalNotifications.schedule({
    notifications: [
      {
        id: 6990,
        title: t('settings.alarmTestTitle'),
        body: t('settings.alarmTestBody'),
        largeIcon: 'ic_notification_large',
        schedule: { at: new Date(Date.now() + 5000), allowWhileIdle: true },
        ...alarmNotificationExtras(),
      },
    ],
  });
}
