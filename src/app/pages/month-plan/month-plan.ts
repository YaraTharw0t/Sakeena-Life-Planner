import { Component, computed, inject, signal } from '@angular/core';
import { CalendarDay } from '../../Models/Calendar-Day';
import { MonthAlarmType, MonthEvent, StoredMonthEvent, normalizeMonthEvent } from '../../Models/month-event';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MonthStateService } from '../../Services/month-state.service';
import { PlannerCloudService } from '../../Services/planner-cloud.service';

@Component({
  selector: 'app-month-plan',
  imports: [CommonModule, FormsModule],
  templateUrl: './month-plan.html',
  styleUrl: './month-plan.css',
})
export class MonthPlan {
  public monthService = inject(MonthStateService);
  private cloudService = inject(PlannerCloudService);

  weekDays = ['السبت', 'الأحد', 'الاثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة'];
  selectedDayNumber = signal<number | null>(null);
  newEventTitle: string = '';
  // منبه الموعد الجديد (اختياري)
  newAlarmType: MonthAlarmType = 'none';
  newAlarmTime: string = '09:00';

  // ربط مواعيد الشهر الحالي لحظياً بين LocalStorage و Cloud Firestore
  private eventsSync = this.cloudService.createSyncedState<Record<string, StoredMonthEvent[]>>({
    cloudPath: computed(() => `calendarEvents/${this.monthService.currentMonthKey()}`),
    localStorageKey: computed(() => `sakeena_month_events_${this.monthService.currentMonthKey()}`),
    defaultValue: () => ({}),
    // تجميع ونقل المواعيد القديمة المخزنة بصيغة events_{year}_{month}_{day} تلقائياً
    legacyMigrator: () => {
      const d = this.monthService.currentDate();
      const year = d.getFullYear();
      const month = d.getMonth() + 1;
      const prefix = `events_${year}_${month}_`;
      const migrated: Record<string, StoredMonthEvent[]> = {};
      let foundAny = false;

      for (let i = 0; i < localStorage.length; i++) {
        const key = localStorage.key(i);
        if (key && key.startsWith(prefix)) {
          const dayNum = key.replace(prefix, '');
          try {
            const arr = JSON.parse(localStorage.getItem(key) || '[]');
            if (Array.isArray(arr) && arr.length > 0) {
              migrated[dayNum] = arr;
              foundAny = true;
            }
          } catch {
            // تجاهل أي مفتاح تالف
          }
        }
      }
      return foundAny ? migrated : null;
    }
  });

  // توليد التقويم تلقائياً وتفاعلياً مع تغير الشهر أو المواعيد السحابية
  calendarDays = computed(() => {
    const activeDate = this.monthService.currentDate();
    const monthEvents = this.eventsSync.data();
    return this.generateCalendar(activeDate, monthEvents);
  });

  // الحفاظ على selectedDay كـ Getter متوافق 100% مع month-plan.html
  get selectedDay(): CalendarDay | null {
    const dayNum = this.selectedDayNumber();
    if (dayNum === null) return null;
    return this.calendarDays().find(d => d.isCurrentMonth && d.dayNumber === dayNum) || null;
  }

  set selectedDay(val: CalendarDay | null) {
    this.selectedDayNumber.set(val ? val.dayNumber : null);
  }

  private generateCalendar(date: Date, monthEvents: Record<string, StoredMonthEvent[]>): CalendarDay[] {
    const year = date.getFullYear();
    const month = date.getMonth();

    const firstDayIndex = new Date(year, month, 1).getDay();
    const totalDaysInMonth = new Date(year, month + 1, 0).getDate();
    const startOffset = (firstDayIndex + 1) % 7;

    const days: CalendarDay[] = [];
    const today = new Date();

    // أيام الشهر السابق (الفراغات)
    for (let i = 0; i < startOffset; i++) {
      days.push({
        date: new Date(year, month, -startOffset + i + 1),
        dayNumber: 0,
        isCurrentMonth: false,
        isToday: false,
        events: [],
        eventItems: []
      });
    }

    // أيام الشهر الحالي مع مواعيدها المتزامنة
    for (let day = 1; day <= totalDaysInMonth; day++) {
      const thisDate = new Date(year, month, day);
      const isToday =
        thisDate.getDate() === today.getDate() &&
        thisDate.getMonth() === today.getMonth() &&
        thisDate.getFullYear() === today.getFullYear();

      const savedEvents: MonthEvent[] = (monthEvents[String(day)] || []).map(normalizeMonthEvent);

      days.push({
        date: thisDate,
        dayNumber: day,
        isCurrentMonth: true,
        isToday,
        events: savedEvents.map(e => e.title),
        eventItems: savedEvents
      });
    }

    return days;
  }

  openDayEvents(day: CalendarDay): void {
    if (!day.isCurrentMonth) return;
    this.selectedDayNumber.set(day.dayNumber);
  }

  addEvent(): void {
    const dayNum = this.selectedDayNumber();
    if (dayNum === null || !this.newEventTitle.trim()) return;

    const key = String(dayNum);
    const title = this.newEventTitle.trim();

    const hasAlarm = this.newAlarmType !== 'none' && /^\d{1,2}:\d{2}$/.test(this.newAlarmTime);
    const newEvent: MonthEvent = {
      title,
      alarm: hasAlarm
        ? { type: this.newAlarmType, time: this.newAlarmTime }
        : { type: 'none', time: null }
    };

    this.eventsSync.data.update(all => ({
      ...all,
      [key]: [...(all[key] || []), newEvent]
    }));
    this.eventsSync.save();

    this.newEventTitle = '';
    this.newAlarmType = 'none';
    this.newAlarmTime = '09:00';
  }

  deleteEvent(index: number, event: MouseEvent): void {
    event.stopPropagation();
    const dayNum = this.selectedDayNumber();
    if (dayNum === null) return;

    const key = String(dayNum);
    this.eventsSync.data.update(all => {
      const updatedList = [...(all[key] || [])];
      updatedList.splice(index, 1);
      return {
        ...all,
        [key]: updatedList
      };
    });
    this.eventsSync.save();
  }
}