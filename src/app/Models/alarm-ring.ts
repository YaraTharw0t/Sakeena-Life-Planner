// منبه بيرن بصوت متواصل من النيتف (منبهات التحدي)
export interface RingAlarm {
    id: string;
    title: string;
    at: number; // وقت الرنين بالملي ثانية
}

// الـ plugin النيتف (AlarmRingPlugin.java)
export interface AlarmRingPlugin {
    schedule(options: { alarms: RingAlarm[] }): Promise<void>;
    stop(): Promise<void>;
}