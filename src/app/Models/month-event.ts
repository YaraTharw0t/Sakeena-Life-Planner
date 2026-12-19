import { AlarmChallenge, ConfirmChallengeType, challengesOf } from './alarm-challenge';

export type MonthAlarmType = 'none' | 'reminder' | 'persistent_alarm';

export interface MonthEventAlarm {
    type: MonthAlarmType;
    time: string | null; // HH:mm بنظام 24 ساعة
    challenge?: AlarmChallenge; // تحدي إيقاف المنبه الملح (مسح كود)
    challenges?: ConfirmChallengeType[]; // تحديات إيقاف المنبه بالترتيب (كل تحدي بعد 10 دقايق من اللي قبله)
    confirmations?: ConfirmChallengeType[]; // قديم: اتحوّل لـ challenges
}

export interface MonthEvent {
    title: string;
    alarm: MonthEventAlarm;
}

// المواعيد القديمة كانت نصوص بس، والجديدة كائنات: الاتنين بيتخزنوا في نفس المصفوفة
export type StoredMonthEvent = string | MonthEvent;

export function normalizeMonthEvent(raw: unknown): MonthEvent {
    if (typeof raw === 'string') {
        return { title: raw, alarm: { type: 'none', time: null } };
    }
    const obj = (raw ?? {}) as Partial<MonthEvent>;
    const type = obj.alarm?.type;
    const time = obj.alarm?.time;
    const validType = type === 'reminder' || type === 'persistent_alarm' ? type : 'none';
    const validTime = typeof time === 'string' && /^\d{1,2}:\d{2}$/.test(time) ? time : null;
    const title = typeof obj.title === 'string' ? obj.title : '';

    if (validType === 'none' || !validTime) {
        return { title, alarm: { type: 'none', time: null } };
    }
    // التحدي ليه معنى مع المنبه الملح بس
    const challenges = validType === 'persistent_alarm' ? challengesOf(obj.alarm) : [];
    const challenge: AlarmChallenge = challenges.length > 0 ? 'scan' : 'none';
    return { title, alarm: { type: validType, time: validTime, challenge, challenges } };
}