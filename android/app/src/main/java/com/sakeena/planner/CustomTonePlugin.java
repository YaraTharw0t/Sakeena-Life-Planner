package com.sakeena.planner;

import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.content.ContentResolver;
import android.content.ContentValues;
import android.content.Context;
import android.content.SharedPreferences;
import android.media.AudioAttributes;
import android.net.Uri;
import android.os.Build;
import android.os.Environment;
import android.provider.MediaStore;
import android.util.Base64;

import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;

import java.io.OutputStream;

/**
 * بياخد نغمة المنبه اللي المستخدمة رفعتها، يحفظها في النظام (MediaStore)،
 * ويعمل لها قناة إشعارات جديدة، عشان المنبه الملح يرن بيها والتطبيق مقفول.
 * أندرويد 10 فوق بس (أقدم من كده بنرجع للنغمة الكلاسيك).
 */
@CapacitorPlugin(name = "CustomTone")
public class CustomTonePlugin extends Plugin {

    private static final String PREFS = "sakeena_custom_tone";
    private static final String KEY_CHANNEL = "channel_id";
    private static final String KEY_URI = "uri";

    // إعدادات الـ push (بيقراها PushAlarmService والتطبيق مقفول)
    private static final String PUSH_PREFS = "sakeena_push";

    @PluginMethod
    public void save(PluginCall call) {
        if (Build.VERSION.SDK_INT < Build.VERSION_CODES.Q) {
            call.reject("UNSUPPORTED");
            return;
        }

        String base64 = call.getString("base64");
        String name = call.getString("name", "tone");
        String mime = call.getString("mime", "audio/mpeg");
        if (base64 == null || base64.isEmpty()) {
            call.reject("NO_DATA");
            return;
        }

        try {
            Context context = getContext();
            byte[] data = Base64.decode(base64, Base64.DEFAULT);

            // نمسح النغمة والقناة القديمة الأول
            removeSaved(context);

            long stamp = System.currentTimeMillis();
            ContentResolver resolver = context.getContentResolver();

            ContentValues values = new ContentValues();
            values.put(MediaStore.Audio.Media.DISPLAY_NAME, "sakeena_alarm_" + stamp + extensionFor(mime, name));
            values.put(MediaStore.Audio.Media.MIME_TYPE, mime);
            values.put(MediaStore.Audio.Media.RELATIVE_PATH, Environment.DIRECTORY_NOTIFICATIONS + "/Sakeena");
            values.put(MediaStore.Audio.Media.IS_NOTIFICATION, 1);
            values.put(MediaStore.Audio.Media.IS_PENDING, 1);

            Uri uri = resolver.insert(MediaStore.Audio.Media.getContentUri(MediaStore.VOLUME_EXTERNAL_PRIMARY), values);
            if (uri == null) {
                call.reject("INSERT_FAILED");
                return;
            }

            try (OutputStream out = resolver.openOutputStream(uri)) {
                if (out == null) {
                    resolver.delete(uri, null, null);
                    call.reject("WRITE_FAILED");
                    return;
                }
                out.write(data);
            }

            values.clear();
            values.put(MediaStore.Audio.Media.IS_PENDING, 0);
            resolver.update(uri, values, null, null);

            // قناة جديدة بصوت الملف (قنوات أندرويد مش بتتعدل، فكل نغمة ليها قناة)
            String channelId = "sakeena_alarm_custom_" + stamp;
            NotificationChannel channel = new NotificationChannel(
                channelId, "منبه سكينة (نغمتي)", NotificationManager.IMPORTANCE_HIGH);
            channel.setDescription("المنبه الملح بنغمة رفعتيها");
            channel.enableVibration(true);
            channel.enableLights(true);
            channel.setLockscreenVisibility(Notification.VISIBILITY_PUBLIC);
            AudioAttributes attrs = new AudioAttributes.Builder()
                .setUsage(AudioAttributes.USAGE_NOTIFICATION)
                .setContentType(AudioAttributes.CONTENT_TYPE_SONIFICATION)
                .build();
            channel.setSound(uri, attrs);

            NotificationManager manager = (NotificationManager) context.getSystemService(Context.NOTIFICATION_SERVICE);
            manager.createNotificationChannel(channel);

            prefs(context).edit()
                .putString(KEY_CHANNEL, channelId)
                .putString(KEY_URI, uri.toString())
                .apply();

            JSObject result = new JSObject();
            result.put("channelId", channelId);
            call.resolve(result);
        } catch (Exception e) {
            call.reject("SAVE_FAILED: " + e.getMessage());
        }
    }

    // التطبيق بيبعتلنا النغمة المختارة وهل في كود صحيان، عشان منبهات الـ push تتجدول بنفس الإعدادات
    @PluginMethod
    public void setPushConfig(PluginCall call) {
        String tone = call.getString("tone", "classic");
        boolean hasWakeCode = Boolean.TRUE.equals(call.getBoolean("hasWakeCode", false));
        getContext().getSharedPreferences(PUSH_PREFS, Context.MODE_PRIVATE).edit()
            .putString("tone", tone)
            .putBoolean("has_wake_code", hasWakeCode)
            .apply();
        call.resolve();
    }

    @PluginMethod
    public void remove(PluginCall call) {
        try {
            removeSaved(getContext());
            call.resolve();
        } catch (Exception e) {
            call.reject("REMOVE_FAILED: " + e.getMessage());
        }
    }

    // بيمسح القناة والملف اللي اتحفظوا قبل كده (لو موجودين)
    private void removeSaved(Context context) {
        SharedPreferences prefs = prefs(context);
        String oldChannel = prefs.getString(KEY_CHANNEL, null);
        String oldUri = prefs.getString(KEY_URI, null);

        if (oldChannel != null) {
            try {
                NotificationManager manager = (NotificationManager) context.getSystemService(Context.NOTIFICATION_SERVICE);
                manager.deleteNotificationChannel(oldChannel);
            } catch (Exception ignored) {
                // مش مهم
            }
        }
        if (oldUri != null && Build.VERSION.SDK_INT >= Build.VERSION_CODES.Q) {
            try {
                context.getContentResolver().delete(Uri.parse(oldUri), null, null);
            } catch (Exception ignored) {
                // الملف ممكن يكون اتمسح بالفعل
            }
        }
        prefs.edit().remove(KEY_CHANNEL).remove(KEY_URI).apply();
    }

    private SharedPreferences prefs(Context context) {
        return context.getSharedPreferences(PREFS, Context.MODE_PRIVATE);
    }

    private String extensionFor(String mime, String name) {
        String m = mime == null ? "" : mime.toLowerCase();
        if (m.contains("wav")) return ".wav";
        if (m.contains("ogg")) return ".ogg";
        if (m.contains("mp4") || m.contains("m4a") || m.contains("aac")) return ".m4a";
        if (m.contains("mpeg") || m.contains("mp3")) return ".mp3";
        String lower = name == null ? "" : name.toLowerCase();
        int dot = lower.lastIndexOf('.');
        if (dot >= 0 && lower.length() - dot <= 5) return lower.substring(dot);
        return ".mp3";
    }
}