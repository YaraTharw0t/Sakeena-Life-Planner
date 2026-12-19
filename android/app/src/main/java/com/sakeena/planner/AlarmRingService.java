package com.sakeena.planner;

import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.app.Service;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.content.pm.ServiceInfo;
import android.media.AudioAttributes;
import android.media.MediaPlayer;
import android.media.RingtoneManager;
import android.net.Uri;
import android.os.Build;
import android.os.Handler;
import android.os.IBinder;
import android.os.Looper;
import android.os.VibrationEffect;
import android.os.Vibrator;
import android.util.Log;

import androidx.annotation.Nullable;
import androidx.core.app.NotificationCompat;

/**
 * بيرن بصوت متواصل (MediaPlayer على قناة المنبه) لحد ما التطبيق يطلب الإيقاف
 * (بعد مسح الكود)، أو بعد 30 دقيقة كحد أقصى. الصوت مش بيقف لما تنزلي شريط
 * الإشعارات.
 */
public class AlarmRingService extends Service {

    private static final String TAG = "SakeenaRing";
    private static final String CHANNEL_ID = "sakeena_ring_v1";
    private static final int NOTIFICATION_ID = 7421;
    private static final long MAX_RING_MS = 30 * 60_000L;

    private MediaPlayer player;
    private Vibrator vibrator;
    private final Handler handler = new Handler(Looper.getMainLooper());
    private final Runnable autoStop = this::stopSelf;

    // بيوقف الرنين (بيتنادى من التطبيق بعد مسح الكود)
    static void requestStop(Context context) {
        try {
            context.stopService(new Intent(context, AlarmRingService.class));
        } catch (Exception e) {
            Log.w(TAG, "تعذر إيقاف الرنين: " + e.getMessage());
        }
    }

    @Override
    public int onStartCommand(Intent intent, int flags, int startId) {
        String title = intent == null ? "" : intent.getStringExtra("title");
        if (title == null)
            title = "";

        createChannel();
        Notification notification = buildNotification(title);
        try {
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.Q) {
                startForeground(NOTIFICATION_ID, notification, ServiceInfo.FOREGROUND_SERVICE_TYPE_MEDIA_PLAYBACK);
            } else {
                startForeground(NOTIFICATION_ID, notification);
            }
        } catch (Exception e) {
            Log.e(TAG, "تعذر تشغيل الخدمة في المقدمة: " + e.getMessage(), e);
            stopSelf();
            return START_NOT_STICKY;
        }

        if (player == null) {
            startSound();
            startVibration();
            handler.postDelayed(autoStop, MAX_RING_MS);
        }
        return START_NOT_STICKY;
    }

    @Override
    public void onDestroy() {
        // أي خطأ هنا ما لازم يوقّع التطبيق، فكل خطوة لوحدها
        try {
            handler.removeCallbacks(autoStop);
        } catch (Exception ignored) {
            /* مش مهم */ }
        try {
            if (player != null) {
                try {
                    player.stop();
                } catch (Exception ignored) {
                    /* مش مهم */ }
                player.release();
            }
        } catch (Exception e) {
            Log.w(TAG, "تعذر تحرير المشغّل: " + e.getMessage());
        }
        player = null;
        try {
            if (vibrator != null)
                vibrator.cancel();
        } catch (Exception e) {
            Log.w(TAG, "تعذر إيقاف الاهتزاز: " + e.getMessage());
        }
        Log.i(TAG, "الرنين وقف");
        super.onDestroy();
    }

    @Nullable
    @Override
    public IBinder onBind(Intent intent) {
        return null;
    }

    // ==================== الصوت ====================
    private void startSound() {
        Uri uri = toneUri();
        player = new MediaPlayer();
        try {
            player.setAudioAttributes(new AudioAttributes.Builder()
                    .setUsage(AudioAttributes.USAGE_ALARM)
                    .setContentType(AudioAttributes.CONTENT_TYPE_SONIFICATION)
                    .build());
            player.setWakeMode(getApplicationContext(), android.os.PowerManager.PARTIAL_WAKE_LOCK);
            player.setDataSource(this, uri);
            player.setLooping(true);
            player.prepare();
            player.start();
            android.media.AudioManager am = (android.media.AudioManager) getSystemService(Context.AUDIO_SERVICE);
            int vol = am == null ? -1 : am.getStreamVolume(android.media.AudioManager.STREAM_ALARM);
            int max = am == null ? -1 : am.getStreamMaxVolume(android.media.AudioManager.STREAM_ALARM);
            Log.i(TAG, "بدأ الرنين بالنغمة: " + uri + " | صوت المنبه " + vol + " من " + max);
        } catch (Exception e) {
            Log.e(TAG, "تعذر تشغيل النغمة (" + uri + "): " + e.getMessage(), e);
            fallbackSound();
        }
    }

    // لو النغمة المختارة فشلت: نغمة المنبه الافتراضية للنظام
    private void fallbackSound() {
        try {
            if (player != null)
                player.release();
            player = new MediaPlayer();
            player.setAudioAttributes(new AudioAttributes.Builder()
                    .setUsage(AudioAttributes.USAGE_ALARM)
                    .setContentType(AudioAttributes.CONTENT_TYPE_SONIFICATION)
                    .build());
            player.setDataSource(this, RingtoneManager.getDefaultUri(RingtoneManager.TYPE_ALARM));
            player.setLooping(true);
            player.prepare();
            player.start();
        } catch (Exception e) {
            Log.e(TAG, "فشل حتى النغمة الافتراضية: " + e.getMessage(), e);
        }
    }

    // نفس اختيار النغمة بتاع التطبيق (بيتكتب من CustomTonePlugin.setPushConfig)
    private Uri toneUri() {
        SharedPreferences cfg = getSharedPreferences(PushAlarmService.PUSH_PREFS, Context.MODE_PRIVATE);
        String tone = cfg.getString(PushAlarmService.KEY_TONE, "classic");

        if ("custom".equals(tone)) {
            String custom = getSharedPreferences("sakeena_custom_tone", Context.MODE_PRIVATE).getString("uri", null);
            if (custom != null && !custom.isEmpty())
                return Uri.parse(custom);
            tone = "classic";
        }
        int resId = getResources().getIdentifier("sakeena_" + tone, "raw", getPackageName());
        if (resId == 0)
            resId = getResources().getIdentifier("sakeena_classic", "raw", getPackageName());
        if (resId == 0)
            return RingtoneManager.getDefaultUri(RingtoneManager.TYPE_ALARM);
        return Uri.parse("android.resource://" + getPackageName() + "/" + resId);
    }

    private void startVibration() {
        if (checkSelfPermission(
                android.Manifest.permission.VIBRATE) != android.content.pm.PackageManager.PERMISSION_GRANTED) {
            Log.w(TAG, "إذن VIBRATE مش موجود، الاهتزاز متخطّى");
            return;
        }
        try {
            vibrator = (Vibrator) getSystemService(Context.VIBRATOR_SERVICE);
            if (vibrator == null || !vibrator.hasVibrator())
                return;
            long[] pattern = { 0, 800, 700 };
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
                vibrator.vibrate(VibrationEffect.createWaveform(pattern, 0));
            } else {
                vibrator.vibrate(pattern, 0);
            }
        } catch (Exception e) {
            Log.w(TAG, "تعذر تشغيل الاهتزاز: " + e.getMessage());
        }
    }

    // ==================== الإشعار ====================
    private void createChannel() {
        if (Build.VERSION.SDK_INT < Build.VERSION_CODES.O)
            return;
        NotificationManager nm = (NotificationManager) getSystemService(Context.NOTIFICATION_SERVICE);
        if (nm.getNotificationChannel(CHANNEL_ID) != null)
            return;

        NotificationChannel channel = new NotificationChannel(
                CHANNEL_ID, "رنين منبه سكينة", NotificationManager.IMPORTANCE_HIGH);
        channel.setDescription("إشعار المنبه وهو بيرن (الصوت بيتشغل من التطبيق نفسه)");
        channel.setSound(null, null); // الصوت من MediaPlayer مش من الإشعار
        channel.enableVibration(false);
        channel.setLockscreenVisibility(Notification.VISIBILITY_PUBLIC);
        nm.createNotificationChannel(channel);
    }

    private Notification buildNotification(String title) {
        int icon = getResources().getIdentifier("ic_stat_sakeena", "drawable", getPackageName());
        if (icon == 0)
            icon = android.R.drawable.ic_lock_idle_alarm;

        PendingIntent open = PendingIntent.getActivity(
                this, NOTIFICATION_ID, AlarmRingScheduler.openAppIntent(this),
                PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);

        return new NotificationCompat.Builder(this, CHANNEL_ID)
                .setSmallIcon(icon)
                .setColor(0xFF2C4D35)
                .setContentTitle("⏰ منبه سكينة")
                .setContentText(title.isEmpty() ? "افتحي التطبيق وحلّي التحدي عشان توقفيه"
                        : title + " — افتحي التطبيق وحلّي التحدي")
                .setCategory(NotificationCompat.CATEGORY_ALARM)
                .setPriority(NotificationCompat.PRIORITY_HIGH)
                .setVisibility(NotificationCompat.VISIBILITY_PUBLIC)
                .setOngoing(true)
                .setAutoCancel(false)
                .setContentIntent(open)
                .build();
    }
}