export interface Yearview {
    index: number;
    nameAr: string;
    nameEn: string;
    daysCount: number;
    startDayOffset: number; // المسافات الفاضية قبل بداية أول يوم في الأسبوع
    emptyDays: number[];
    days: DayItem[];
    isCurrentMonth: boolean;
    isPastMonth: boolean;
}
export interface DayItem {
    dayNumber: number;
    isToday: boolean;
}