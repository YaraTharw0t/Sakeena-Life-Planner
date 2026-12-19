import { Injectable } from '@angular/core';
import { Capacitor, registerPlugin } from '@capacitor/core';
import { AlarmRingPlugin, RingAlarm } from '../Models/alarm-ring';

/**
 * على الفون بس: منبهات التحدي بترن بصوت متواصل من النيتف (خدمة في المقدمة)،
 * مبيقفش لما تنزلي شريط الإشعارات ولا وأنتِ بتعملي الاسكان. بيقف لما تمسحي الكود.
 */
@Injectable({
    providedIn: 'root'
})
export class AlarmRingService {
    readonly isNative = Capacitor.isNativePlatform() && Capacitor.getPlatform() === 'android';

    private readonly plugin = this.isNative ? registerPlugin<AlarmRingPlugin>('AlarmRing') : null;

    // بيبدّل كل منبهات الرنين المستمر بالقايمة دي
    async schedule(alarms: RingAlarm[]): Promise<void> {
        if (!this.plugin) return;
        try {
            await this.plugin.schedule({ alarms });
        } catch (err) {
            console.warn('تعذر تسجيل منبهات الرنين المستمر:', err);
        }
    }

    // بيوقف الرنين الشغال دلوقتي
    async stop(): Promise<void> {
        if (!this.plugin) return;
        try {
            await this.plugin.stop();
        } catch (err) {
            console.warn('تعذر إيقاف الرنين:', err);
        }
    }
}