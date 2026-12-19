import { AlarmChallenge, ConfirmChallengeType } from './alarm-challenge';

export type TaskPriority = 'low' | 'medium' | 'high';

export type AlarmType = 'none' | 'reminder' | 'persistent_alarm';
export type PrayerSlot = 'fajr' | 'dhuhr' | 'asr' | 'maghrib' | 'isha';

export interface TaskAlarmConfig {
    type: AlarmType;
    time?: string; // بصيغة 'HH:mm' مثل '14:30'
    isAcknowledged?: boolean; // هل المستخدم أكد إنه شاف المنبه؟ (للمنبه الملح)
    snoozeCount?: number; // عدد مرات التكرار كل 3 دقائق
    challenge?: AlarmChallenge; // تحدي إيقاف المنبه الملح (مسح كود)
    challenges?: ConfirmChallengeType[]; // تحديات إيقاف المنبه بالترتيب (كل تحدي بعد 10 دقايق من اللي قبله)
    confirmations?: ConfirmChallengeType[]; // قديم: اتحوّل لـ challenges
}

export interface PlannerTask {
    id: string;
    title: string;
    date: string; // 'YYYY-MM-DD'
    timeSlot: PrayerSlot; // الوقت حسب الفرض
    isCoreHabit?: boolean; // هل دي عبادة/ورد أساسي ثابت؟
    completed: boolean;
    priority: TaskPriority;
    pomodoroSessionsCompleted: number;
    estimatedPomodoros?: number;
    alarm: TaskAlarmConfig;
    createdAt: number;
}

export interface MonthPlannerData {
    monthKey: string; // بصيغة 'YYYY-MM' مثل '2026-11' للربط مع MonthStateService
    tasks: PlannerTask[];
}
export interface WeekDayItem {
    dateStr: string;
    dayName: string;
    dayNumber: number;
    isToday: boolean;
}

export interface WeekGroup {
    weekNumber: number;
    label: string;
    days: WeekDayItem[];
}