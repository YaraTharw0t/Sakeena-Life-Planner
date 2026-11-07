import { Component, OnInit } from '@angular/core';
import { DayItem, Yearview } from '../../Models/year-month-interface'
import { CommonModule } from '@angular/common';


@Component({
  selector: 'app-year-view',
  imports: [CommonModule],
  templateUrl: './year-view.html',
  styleUrl: './year-view.css',
})
export class YearView implements OnInit {
  today = new Date();
  currentSystemYear: number = this.today.getFullYear();
  currentSystemMonth: number = this.today.getMonth();
  currentSystemDay: number = this.today.getDate();

  selectedYear: number = this.currentSystemYear;
  months: Yearview[] = [];

  readonly weekDays = ['س', 'ح', 'ن', 'ث', 'ر', 'خ', 'ج']; // سبت إلى جمعة

  readonly monthNamesAr = [
    'يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو',
    'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'
  ];

  readonly monthNamesEn = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December'
  ];

  ngOnInit(): void {
    this.generateYearData(this.selectedYear);
  }

  generateYearData(year: number): void {
    this.months = [];

    for (let m = 0; m < 12; m++) {
      const daysCount = new Date(year, m + 1, 0).getDate();

      // حساب يوم بداية الشهر وضبطه ليبدأ من السبت (Saturday = 0)
      const firstDayIndex = new Date(year, m, 1).getDay(); // Sunday = 0, Saturday = 6
      const startDayOffset = (firstDayIndex + 1) % 7;

      const isCurrentYear = year === this.currentSystemYear;
      const isCurrentMonth = isCurrentYear && m === this.currentSystemMonth;
      const isPastMonth = year < this.currentSystemYear || (isCurrentYear && m < this.currentSystemMonth);

      const days: DayItem[] = [];
      for (let d = 1; d <= daysCount; d++) {
        days.push({
          dayNumber: d,
          isToday: isCurrentMonth && d === this.currentSystemDay
        });
      }

      this.months.push({
        index: m,
        nameAr: this.monthNamesAr[m],
        nameEn: this.monthNamesEn[m],
        daysCount,
        startDayOffset,
        emptyDays: Array.from({ length: startDayOffset }),
        days,
        isCurrentMonth,
        isPastMonth
      });
    }
  }

  goToPreviousYear(): void {
    this.selectedYear--;
    this.generateYearData(this.selectedYear);
  }

  goToNextYear(): void {
    this.selectedYear++;
    this.generateYearData(this.selectedYear);
  }

  goToCurrentYear(): void {
    this.selectedYear = this.currentSystemYear;
    this.generateYearData(this.selectedYear);
  }

}
