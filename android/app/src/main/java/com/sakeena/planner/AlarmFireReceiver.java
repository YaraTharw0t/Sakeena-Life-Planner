package com.sakeena.planner;

import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;
import android.util.Log;

import androidx.core.content.ContextCompat;

/** بيستقبل ميعاد منبه التحدي من AlarmManager ويشغّل خدمة الرنين المستمر. */
public class AlarmFireReceiver extends BroadcastReceiver {

    private static final String TAG = "SakeenaRing";

    @Override
    public void onReceive(Context context, Intent intent) {
        String id = intent.getStringExtra("id");
        String title = intent.getStringExtra("title");
        long at = intent.getLongExtra("at", 0L);
        if (id == null)
            return;

        Log.i(TAG, "ميعاد منبه التحدي: " + id);
        AlarmRingScheduler.markFired(context, id, at);

        Intent svc = new Intent(context, AlarmRingService.class);
        svc.putExtra("id", id);
        svc.putExtra("title", title == null ? "" : title);
        try {
            ContextCompat.startForegroundService(context, svc);
        } catch (Exception e) {
            Log.e(TAG, "تعذر تشغيل خدمة الرنين: " + e.getMessage(), e);
        }
    }
}