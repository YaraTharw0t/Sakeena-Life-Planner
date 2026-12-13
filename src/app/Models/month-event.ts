export type MonthAlarmType = 'none' | 'reminder' | 'persistent_alarm';

export interface MonthEventAlarm {
    type: MonthAlarmType;
    time: string | null; // HH:mm بنظام 24 ساعة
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
    return {
        title: typeof obj.title === 'string' ? obj.title : '',
        alarm: validType !== 'none' && validTime ? { type: validType, time: validTime } : { type: 'none', time: null },
    };
}