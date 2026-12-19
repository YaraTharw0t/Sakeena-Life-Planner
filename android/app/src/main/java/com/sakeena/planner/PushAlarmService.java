package com.sakeena.planner;

import android.content.Context;
import android.content.SharedPreferences;
import android.util.Log;

import androidx.annotation.NonNull;

import com.capacitorjs.plugins.localnotifications.LocalNotification;
import com.capacitorjs.plugins.localnotifications.LocalNotificationManager;
import com.capacitorjs.plugins.localnotifications.NotificationStorage;
import com.capacitorjs.plugins.pushnotifications.PushNotificationsPlugin;
import com.getcapacitor.CapConfig;
import com.getcapacitor.JSObject;
import com.google.firebase.messaging.FirebaseMessagingService;
import com.google.firebase.messaging.RemoteMessage;

import org.json.JSONArray;
import org.json.JSONObject;

import java.text.SimpleDateFormat;
import java.util.ArrayList;
import java.util.Date;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.TimeZone;

/**
 * بيستقبل الـ push من الـ Worker (من اللاب) والتطبيق مقفول، ويجدول المنبهات في
 * نظام الأندرويد
 * عن طريق نفس plugin الإشعارات (LocalNotifications) اللي التطبيق بيستخدمه،
 * فالأزرار (تمام / تأجيل) والتحدي والتكرار بتشتغل بنفس الكود الحالي.
 *
 * أي push من نوع تاني بيتحول لـ plugin الـ push العادي زي ما كان.
 */
public class PushAlarmService extends FirebaseMessagingService {

    private static final String TAG = "SakeenaPush";

    private static final String TYPE_SET = "sakeena_set";
    private static final String TYPE_CANCEL = "sakeena_cancel";

    // لازم تتطابق مع native-alarm.service.ts
    private static final String CHANNEL_VERSION = "v1";
    private static final String ACTION_TYPE_ALARM = "sakeena_alarm_actions";
    private static final String SOURCE = "sakeena";

    // الإعدادات اللي التطبيق بيكتبها (CustomTonePlugin.setPushConfig)
    static final String PUSH_PREFS = "sakeena_push";
    static final String KEY_TONE = "tone";
    static final String KEY_WAKE_CODE = "has_wake_code";
    // قناة النغمة المرفوعة (CustomTonePlugin)
    private static final String TONE_PREFS = "sakeena_custom_tone";
    private static final String TONE_KEY_CHANNEL = "channel_id";

    @Override
    public void onMessageReceived(@NonNull RemoteMessage message) {
        Map<String, String> data = message.getData();
        String type = data.get("type");
        Log.i(TAG, "وصلت رسالة push، النوع: " + type);

        if (TYPE_SET.equals(type) || TYPE_CANCEL.equals(type)) {
            try {
                String payload = data.get("payload");
                if (payload == null)
                    return;
                JSONArray items = new JSONArray(payload);
                if (TYPE_SET.equals(type))
                    scheduleAlarms(items);
                else
                    cancelAlarms(items);
            } catch (Exception e) {
                Log.e(TAG, "تعذر معالجة الـ push: " + e.getMessage(), e);
            }
            return;
        }

        // أي رسالة تانية: نسيبها لـ plugin الـ push الأصلي
        super.onMessageReceived(message);
        PushNotificationsPlugin.sendRemoteMessage(message);
    }

    @Override
    public void onNewToken(@NonNull String token) {
        super.onNewToken(token);
        PushNotificationsPlugin.onNewToken(token);
    }

    // ==================== جدولة ====================
    private void scheduleAlarms(JSONArray items) throws Exception {
        Context context = getApplicationContext();
        SharedPreferences cfg = context.getSharedPreferences(PUSH_PREFS, Context.MODE_PRIVATE);
        boolean hasWakeCode = cfg.getBoolean(KEY_WAKE_CODE, false);
        String alarmChannel = alarmChannelId(context, cfg.getString(KEY_TONE, "classic"));

        long now = System.currentTimeMillis();
        List<LocalNotification> list = new ArrayList<>();
        // منبهات التحدي: رنين مستمر (AlarmRingService)، بنحتفظ بأول ميعاد بس لكل منبه
        int ringCount = 0;

        for (int i = 0; i < items.length(); i++) {
            JSONObject o = items.getJSONObject(i);
            String id = o.getString("id");
            String title = o.getString("title");
            long at = o.getLong("at");
            if (at <= now + 2000) {
                Log.i(TAG, "اتخطّى منبه ميعاده فات: " + id + " (متأخر " + ((now - at) / 1000) + " ثانية)");
                continue;
            }

            boolean persistent = "persistent_alarm".equals(o.optString("type"));
            // منبه عليه تحديات: بيرن متواصل لحد ما التحديات تتحل جوه التطبيق
            boolean challenge = persistent && o.optBoolean("challenge", false);

            if (challenge) {
                AlarmRingScheduler.add(context, id, title, at);
                ringCount++;
                continue;
            }

            JSObject schedule = new JSObject();
            schedule.put("at", isoUtc(at));
            schedule.put("allowWhileIdle", true);

            JSObject extra = new JSObject();
            extra.put("source", SOURCE);
            extra.put("alarmId", id);

            // نفس الشكل اللي NativeAlarmService.toNotification بيبنيه
            JSObject n = new JSObject();
            n.put("id", numericId(id + "@" + at));
            n.put("title", persistent ? "⏰ منبه سكينة" : "🌿 تذكير من سكينة");
            n.put("body", title);
            n.put("schedule", schedule);
            n.put("channelId", persistent ? alarmChannel : "sakeena_reminder_" + CHANNEL_VERSION);
            n.put("smallIcon", "ic_stat_sakeena");
            n.put("iconColor", "#2C4D35");
            if (persistent && !challenge)
                n.put("actionTypeId", ACTION_TYPE_ALARM);
            n.put("extra", extra);

            list.add(LocalNotification.Companion.buildNotificationFromJSObject(n));
        }

        if (ringCount > 0)
            Log.i(TAG, "اتجدول " + ringCount + " ميعاد تحدي (رنين مستمر) من الـ push");

        if (list.isEmpty()) {
            if (ringCount == 0)
                Log.i(TAG, "مفيش منبهات جاية في الرسالة دي");
            return;
        }

        NotificationStorage storage = new NotificationStorage(context);
        LocalNotificationManager manager = new LocalNotificationManager(
                storage, null, context, CapConfig.loadDefault(context));
        if (manager.schedule(null, list) != null) {
            storage.appendNotifications(list);
            Log.i(TAG, "اتجدول " + list.size() + " منبه من الـ push");
        } else {
            Log.w(TAG, "الجدولة رجعت null (الإشعارات ممكن تكون مقفولة للتطبيق)");
        }
    }

    // ==================== إلغاء ====================
    private void cancelAlarms(JSONArray keys) throws Exception {
        Context context = getApplicationContext();
        NotificationStorage storage = new NotificationStorage(context);
        android.app.AlarmManager alarmManager = (android.app.AlarmManager) context
                .getSystemService(Context.ALARM_SERVICE);

        for (int i = 0; i < keys.length(); i++) {
            // منبه التحدي (رنين مستمر): المفتاح بصيغة alarmId@الوقت
            String key = keys.getString(i);
            int at = key.lastIndexOf('@');
            if (at > 0) {
                try {
                    AlarmRingScheduler.cancelEntry(context, key.substring(0, at),
                            Long.parseLong(key.substring(at + 1)));
                } catch (NumberFormatException ignored) {
                    /* مفتاح غريب */ }
            }

            int id = numericId(key);

            android.content.Intent intent = new android.content.Intent(
                    context, com.capacitorjs.plugins.localnotifications.TimedNotificationPublisher.class);
            int flags = android.app.PendingIntent.FLAG_NO_CREATE;
            if (android.os.Build.VERSION.SDK_INT >= android.os.Build.VERSION_CODES.S) {
                flags |= android.app.PendingIntent.FLAG_MUTABLE;
            }
            android.app.PendingIntent pi = android.app.PendingIntent.getBroadcast(context, id, intent, flags);
            if (pi != null) {
                alarmManager.cancel(pi);
                pi.cancel();
            }
            storage.deleteNotification(String.valueOf(id));
            androidx.core.app.NotificationManagerCompat.from(context).cancel(id);
        }
        Log.i(TAG, "اتلغى " + keys.length() + " منبه من الـ push");
    }

    // ==================== أدوات ====================
    // نفس اختيار القناة في native-alarm.service.ts (alarmChannelId + nativeTone)
    private String alarmChannelId(Context context, String tone) {
        if ("custom".equals(tone)) {
            String custom = context.getSharedPreferences(TONE_PREFS, Context.MODE_PRIVATE)
                    .getString(TONE_KEY_CHANNEL, null);
            if (custom != null && !custom.isEmpty())
                return custom;
            tone = "classic";
        }
        return "sakeena_alarm_" + tone + "_" + CHANNEL_VERSION;
    }

    // نفس numericId في native-alarm.service.ts (FNV-1a)
    static int numericId(String key) {
        int hash = 0x811c9dc5;
        for (int i = 0; i < key.length(); i++) {
            hash ^= key.charAt(i);
            hash *= 16777619;
        }
        long unsigned = hash & 0xFFFFFFFFL;
        return (int) ((unsigned % 2147483646L) + 1);
    }

    private static String isoUtc(long ms) {
        SimpleDateFormat sdf = new SimpleDateFormat("yyyy-MM-dd'T'HH:mm:ss.SSS'Z'", Locale.US);
        sdf.setTimeZone(TimeZone.getTimeZone("UTC"));
        return sdf.format(new Date(ms));
    }
}