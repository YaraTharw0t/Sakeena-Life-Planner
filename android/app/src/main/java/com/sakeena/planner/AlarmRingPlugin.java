package com.sakeena.planner;

import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;

import org.json.JSONArray;

/**
 * جسر بين التطبيق (Angular) ومنبهات الرنين المستمر (منبهات التحدي):
 * - schedule: يبدّل كل المنبهات بالقايمة الجديدة
 * - stop: يوقف الرنين الشغال (بعد مسح الكود)
 */
@CapacitorPlugin(name = "AlarmRing")
public class AlarmRingPlugin extends Plugin {

    @PluginMethod
    public void schedule(PluginCall call) {
        try {
            JSONArray alarms = call.getArray("alarms");
            AlarmRingScheduler.replaceAll(getContext(), alarms == null ? new JSONArray() : alarms);
            call.resolve();
        } catch (Exception e) {
            call.reject("SCHEDULE_FAILED: " + e.getMessage());
        }
    }

    @PluginMethod
    public void stop(PluginCall call) {
        try {
            AlarmRingService.requestStop(getContext());
            call.resolve();
        } catch (Exception e) {
            call.reject("STOP_FAILED: " + e.getMessage());
        }
    }
}