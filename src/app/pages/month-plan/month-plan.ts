import { Component, computed, inject, OnInit } from '@angular/core';
import { CalendarDay } from '../../Models/Calendar-Day';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MonthStateService } from '../../Services/month-state.service';


@Component({
  selector: 'app-month-plan',
  imports: [CommonModule, FormsModule],
  templateUrl: './month-plan.html',
  styleUrl: './month-plan.css',
})
export class MonthPlan {
  public monthService = inject(MonthStateService)

  weekDays = ['السبت', 'الأحد', 'الاثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة'];
  selectedDay: CalendarDay | null = null;
  newEventTitle: string = '';

  // 2. توليد التقويم تلقائياً باستخدام computed بدلاً من effect و constructor
  calendarDays = computed(() => {
    const activeDate = this.monthService.currentDate();
    return this.generateCalendar(activeDate);
  });

  // توليد مصفوفة الأيام بناءً على التاريخ
  private generateCalendar(date: Date): CalendarDay[] {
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
        events: []
      });
    }

    // أيام الشهر الحالي
    for (let day = 1; day <= totalDaysInMonth; day++) {
      const thisDate = new Date(year, month, day);
      const isToday =
        thisDate.getDate() === today.getDate() &&
        thisDate.getMonth() === today.getMonth() &&
        thisDate.getFullYear() === today.getFullYear();

      const dateKey = `events_${year}_${month + 1}_${day}`;
      const savedEvents = JSON.parse(localStorage.getItem(dateKey) || '[]');

      days.push({
        date: thisDate,
        dayNumber: day,
        isCurrentMonth: true,
        isToday,
        events: savedEvents
      });
    }

    return days;
  }

  openDayEvents(day: CalendarDay): void {
    if (!day.isCurrentMonth) return;
    this.selectedDay = day;
  }

  addEvent(): void {
    if (!this.selectedDay || !this.newEventTitle.trim()) return;

    this.selectedDay.events.push(this.newEventTitle.trim());
    const dateKey = `events_${this.selectedDay.date.getFullYear()}_${this.selectedDay.date.getMonth() + 1}_${this.selectedDay.dayNumber}`;
    localStorage.setItem(dateKey, JSON.stringify(this.selectedDay.events));

    this.newEventTitle = '';
  }

  deleteEvent(index: number, event: MouseEvent): void {
    event.stopPropagation();
    if (!this.selectedDay) return;

    this.selectedDay.events.splice(index, 1);
    const dateKey = `events_${this.selectedDay.date.getFullYear()}_${this.selectedDay.date.getMonth() + 1}_${this.selectedDay.dayNumber}`;
    localStorage.setItem(dateKey, JSON.stringify(this.selectedDay.events));
  }
}
