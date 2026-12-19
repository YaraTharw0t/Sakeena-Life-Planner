package com.sakeena.planner;

import android.app.AlarmManager;
import android.app.PendingIntent;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.util.Log;

import org.json.JSONArray;
import org.json.JSONObject;

/**
 * بيسجّل منبهات "الرنين المستمر" (منبهات التحدي) في نظام الأندرويد عن طريق
 * AlarmManager.setAlarmClock،
 * وبيحفظ القايمة في SharedPreferences عشان تتجدد بعد إعادة تشغيل الفون.
 * لما ييجي الميعاد AlarmFireReceiver بيشغّل AlarmRingService اللي بيرن بصوت
 * متواصل.
 */
final class AlarmRingScheduler {

    private static final String TAG = "SakeenaRing";
    private static final String PREFS = "sakeena_ring";
    private static final String KEY_LIST = "alarms";

    static final String ACTION_FIRE = "com.sakeena.planner.RING_FIRE";

    private AlarmRingScheduler() {
    }

    // بيبدّل كل المنبهات بالقايمة الجديدة (JSON: [{id,title,at}])
    static synchronized void replaceAll(Context context, JSONArray alarms) {
        cancelAllPending(context);
        JSONArray keep = new JSONArray();
        long now = System.currentTimeMillis();
        try {
            for (int i = 0; i < alarms.length(); i++) {
                JSONObject o = alarms.getJSONObject(i);
                if (o.getLong("at") <= now + 2000)
                    continue;
                keep.put(new JSONObject()
                        .put("id", o.getString("id"))
                        .put("title", o.optString("title", ""))
                        .put("at", o.getLong("at")));
            }
        } catch (Exception e) {
            Log.e(TAG, "قايمة منبهات غلط: " + e.getMessage(), e);
        }
        save(context, keep);
        registerAll(context, keep);
    }

    // بيضيف ميعاد رنين (id + وقت). المواعيد التانية لنفس المنبه بتفضل زي ما هي
    static synchronized void add(Context context, String id, String title, long at) {
        if (at <= System.currentTimeMillis() + 2000)
            return;
        JSONArray list = load(context);
        JSONArray next = new JSONArray();
        try {
            for (int i = 0; i < list.length(); i++) {
                JSONObject o = list.getJSONObject(i);
                if (!(id.equals(o.getString("id")) && o.getLong("at") == at))
                    next.put(o);
            }
            next.put(new JSONObject().put("id", id).put("title", title).put("at", at));
        } catch (Exception e) {
            Log.e(TAG, "تعذر إضافة المنبه: " + e.getMessage(), e);
            return;
        }
        save(context, next);
        registerAll(context, next);
    }

    // بيلغي ميعاد واحد بالظبط (id + وقت)
    static synchronized void cancelEntry(Context context, String id, long at) {
        cancelPending(context, id, at);
        JSONArray list = load(context);
        JSONArray next = new JSONArray();
        try {
            for (int i = 0; i < list.length(); i++) {
                JSONObject o = list.getJSONObject(i);
                if (!(id.equals(o.getString("id")) && o.getLong("at") == at))
                    next.put(o);
            }
        } catch (Exception ignored) {
            /* مش مهم */ }
        save(context, next);
    }

    static synchronized void cancelById(Context context, String id) {
        JSONArray list = load(context);
        JSONArray next = new JSONArray();
        try {
            for (int i = 0; i < list.length(); i++) {
                JSONObject o = list.getJSONObject(i);
                if (id.equals(o.getString("id")))
                    cancelPending(context, id, o.getLong("at"));
                else
                    next.put(o);
            }
        } catch (Exception ignored) {
            /* مش مهم */ }
        save(context, next);
    }

    // بعد ما الميعاد ده يرن بنشيله من القايمة (مبقاش مستني)
    static synchronized void markFired(Context context, String id, long at) {
        JSONArray list = load(context);
        JSONArray next = new JSONArray();
        try {
            for (int i = 0; i < list.length(); i++) {
                JSONObject o = list.getJSONObject(i);
                if (!(id.equals(o.getString("id")) && o.getLong("at") == at))
                    next.put(o);
            }
        } catch (Exception ignored) {
            /* مش مهم */ }
        save(context, next);
    }

    // بعد إعادة تشغيل الفون
    static synchronized void rescheduleAll(Context context) {
        JSONArray list = load(context);
        JSONArray keep = new JSONArray();
        long now = System.currentTimeMillis();
        try {
            for (int i = 0; i < list.length(); i++) {
                JSONObject o = list.getJSONObject(i);
                if (o.getLong("at") > now + 2000)
                    keep.put(o);
            }
        } catch (Exception ignored) {
            /* مش مهم */ }
        save(context, keep);
        registerAll(context, keep);
    }

    // ==================== داخلي ====================
    private static void registerAll(Context context, JSONArray list) {
        AlarmManager am = (AlarmManager) context.getSystemService(Context.ALARM_SERVICE);
        if (am == null)
            return;
        try {
            for (int i = 0; i < list.length(); i++) {
                JSONObject o = list.getJSONObject(i);
                String id = o.getString("id");
                String title = o.optString("title", "");
                long at = o.getLong("at");

                PendingIntent fire = firePendingIntent(context, id, title, at, PendingIntent.FLAG_UPDATE_CURRENT);
                PendingIntent show = PendingIntent.getActivity(
                        context,
                        PushAlarmService.numericId("ring-show:" + id + "@" + at),
                        openAppIntent(context),
                        PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);

                // setAlarmClock: أدق وأضمن نوع، وبيصحّي الفون ومعفي من قيود الـ Doze
                am.setAlarmClock(new AlarmManager.AlarmClockInfo(at, show), fire);
                Log.i(TAG, "منبه " + id + " هيرن الساعة "
                        + new java.text.SimpleDateFormat("HH:mm:ss", java.util.Locale.US)
                                .format(new java.util.Date(at)));
            }
            Log.i(TAG, "اتسجّل " + list.length() + " منبه رنين مستمر");
        } catch (Exception e) {
            Log.e(TAG, "تعذر تسجيل المنبهات: " + e.getMessage(), e);
        }
    }

    private static void cancelAllPending(Context context) {
        JSONArray list = load(context);
        try {
            for (int i = 0; i < list.length(); i++) {
                JSONObject o = list.getJSONObject(i);
                cancelPending(context, o.getString("id"), o.getLong("at"));
            }
        } catch (Exception ignored) {
            /* مش مهم */ }
    }

    private static void cancelPending(Context context, String id, long at) {
        AlarmManager am = (AlarmManager) context.getSystemService(Context.ALARM_SERVICE);
        if (am == null)
            return;
        PendingIntent pi = firePendingIntent(context, id, "", at, PendingIntent.FLAG_NO_CREATE);
        if (pi != null) {
            am.cancel(pi);
            pi.cancel();
        }
    }

    private static PendingIntent firePendingIntent(Context context, String id, String title, long at, int flag) {
        Intent intent = new Intent(context, AlarmFireReceiver.class);
        intent.setAction(ACTION_FIRE);
        intent.putExtra("id", id);
        intent.putExtra("title", title);
        intent.putExtra("at", at);
        return PendingIntent.getBroadcast(
                context,
                PushAlarmService.numericId("ring:" + id + "@" + at),
                intent,
                flag | PendingIntent.FLAG_IMMUTABLE);
    }

    static Intent openAppIntent(Context context) {
        Intent intent = context.getPackageManager().getLaunchIntentForPackage(context.getPackageName());
        if (intent == null)
            intent = new Intent();
        intent.setFlags(
                Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_SINGLE_TOP | Intent.FLAG_ACTIVITY_CLEAR_TOP);
        return intent;
    }

    private static SharedPreferences prefs(Context context) {
        return context.getSharedPreferences(PREFS, Context.MODE_PRIVATE);
    }

    private static JSONArray load(Context context) {
        try {
            return new JSONArray(prefs(context).getString(KEY_LIST, "[]"));
        } catch (Exception e) {
            return new JSONArray();
        }
    }

    private static void save(Context context, JSONArray list) {
        prefs(context).edit().putString(KEY_LIST, list.toString()).apply();
    }
}