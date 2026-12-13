import { MonthEvent } from './month-event';

export interface CalendarDay {
    date: Date;
    dayNumber: number;
    isCurrentMonth: boolean;
    isToday: boolean;
    events: string[];          // عناوين المواعيد (للعرض)
    eventItems: MonthEvent[];  // نفس المواعيد بتفاصيل المنبه
}