package com.zmanim360.app;

import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.content.Context;
import android.content.Intent;
import android.media.AudioAttributes;
import android.media.Ringtone;
import android.media.RingtoneManager;
import android.net.Uri;
import android.os.Build;
import android.provider.Settings;

import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;

/**
 * Recordatorios estilo alarma (Android 8+).
 *
 * Crea un canal de notificaciones de prioridad alta, con vibración fuerte y el sonido de
 * alarma del teléfono por defecto. El usuario puede elegir cualquier tono del teléfono
 * desde la pantalla de Android del canal, que este plugin abre directamente.
 *
 * Métodos (desde JavaScript, src/lib/alarm.js):
 *   ensureChannel({ name, description }) → crea el canal si no existe (y actualiza textos)
 *   openSoundSettings()                  → abre la pantalla de Android para elegir el sonido
 *   getSound()                           → { title, silent } del tono elegido
 */
@CapacitorPlugin(name = "ZmanimAlarm")
public class ZmanimAlarmPlugin extends Plugin {

    // Si alguna vez hay que cambiar ajustes que Android no deja modificar (sonido inicial,
    // vibración), se crea un canal nuevo con otro ID (p. ej. "z360-alarms-v2").
    public static final String CHANNEL_ID = "z360-alarms";

    private static final long[] VIBRATION = {0, 800, 400, 800, 400, 800};

    private NotificationManager manager() {
        return (NotificationManager) getContext().getSystemService(Context.NOTIFICATION_SERVICE);
    }

    @PluginMethod
    public void ensureChannel(PluginCall call) {
        if (Build.VERSION.SDK_INT < Build.VERSION_CODES.O) {
            call.resolve();
            return;
        }
        String name = call.getString("name", "Reminders");
        String description = call.getString("description", "");
        NotificationManager nm = manager();
        NotificationChannel existing = nm.getNotificationChannel(CHANNEL_ID);
        if (existing != null) {
            // El nombre y la descripción sí se pueden actualizar (p. ej. al cambiar de idioma).
            existing.setName(name);
            existing.setDescription(description);
            nm.createNotificationChannel(existing);
            call.resolve();
            return;
        }
        NotificationChannel channel = new NotificationChannel(CHANNEL_ID, name, NotificationManager.IMPORTANCE_HIGH);
        channel.setDescription(description);
        channel.enableVibration(true);
        channel.setVibrationPattern(VIBRATION);
        channel.setLockscreenVisibility(android.app.Notification.VISIBILITY_PUBLIC);

        Uri sound = RingtoneManager.getDefaultUri(RingtoneManager.TYPE_ALARM);
        if (sound == null) sound = RingtoneManager.getDefaultUri(RingtoneManager.TYPE_RINGTONE);
        if (sound == null) sound = RingtoneManager.getDefaultUri(RingtoneManager.TYPE_NOTIFICATION);
        AudioAttributes attrs = new AudioAttributes.Builder()
            .setContentType(AudioAttributes.CONTENT_TYPE_SONIFICATION)
            .setUsage(AudioAttributes.USAGE_NOTIFICATION)
            .build();
        channel.setSound(sound, attrs);

        nm.createNotificationChannel(channel);
        call.resolve();
    }

    @PluginMethod
    public void openSoundSettings(PluginCall call) {
        Intent intent;
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
            intent = new Intent(Settings.ACTION_CHANNEL_NOTIFICATION_SETTINGS);
            intent.putExtra(Settings.EXTRA_APP_PACKAGE, getContext().getPackageName());
            intent.putExtra(Settings.EXTRA_CHANNEL_ID, CHANNEL_ID);
        } else {
            intent = new Intent(Settings.ACTION_APPLICATION_DETAILS_SETTINGS);
            intent.setData(Uri.parse("package:" + getContext().getPackageName()));
        }
        intent.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
        try {
            getContext().startActivity(intent);
            call.resolve();
        } catch (Exception e) {
            call.reject("No se pudo abrir la configuración de sonido", e);
        }
    }

    @PluginMethod
    public void getSound(PluginCall call) {
        JSObject ret = new JSObject();
        ret.put("title", "");
        ret.put("silent", false);
        if (Build.VERSION.SDK_INT < Build.VERSION_CODES.O) {
            call.resolve(ret);
            return;
        }
        NotificationChannel channel = manager().getNotificationChannel(CHANNEL_ID);
        if (channel == null) {
            call.resolve(ret);
            return;
        }
        Uri uri = channel.getSound();
        if (uri == null || channel.getImportance() == NotificationManager.IMPORTANCE_NONE) {
            ret.put("silent", true);
            call.resolve(ret);
            return;
        }
        try {
            Ringtone r = RingtoneManager.getRingtone(getContext(), uri);
            if (r != null) ret.put("title", r.getTitle(getContext()));
        } catch (Exception ignored) {
            // Sin permiso para leer el nombre de algunos tonos: se muestra sin nombre.
        }
        call.resolve(ret);
    }
}
