// منبه واحد جاهز للتسجيل في نظام الأندرويد (وقت محدد بالظبط)
export type NativeAlarmType = 'reminder' | 'persistent_alarm';

export interface NativeAlarm {
    id: string;              // نفس رقم المهمة/الموعد في ReminderService
    title: string;
    type: NativeAlarmType;
    at: number;              // الوقت بالملي ثانية
    challenge?: boolean;     // لو true الإشعار من غير أزرار تمام/تأجيل (التوقيف بالتحدي جوه التطبيق)
}