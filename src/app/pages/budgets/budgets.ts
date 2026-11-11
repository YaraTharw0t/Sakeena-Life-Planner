import { Component, computed, effect, inject, signal } from '@angular/core';
import { ExpenseCategory, ExpenseItem, MonthlyBudgetData } from '../../Models/budget';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MonthStateService } from '../../Services/month-state.service';

@Component({
  selector: 'app-budgets',
  imports: [CommonModule, FormsModule],
  templateUrl: './budgets.html',
  styleUrl: './budgets.css',
})
export class Budgets {
  private readonly STORAGE_KEY = 'sakeena_budget_months_data';

  // إنچكت مباشر لسيرفيس الشهر الأساسية
  readonly monthState = inject(MonthStateService);

  // كل الداتا الخاصة بالشهور محفوظة هنا
  private allMonthsData = signal<Record<string, MonthlyBudgetData>>({});

  // Form Inputs
  newTitle = '';
  newAmount: number | null = null;
  newCategory: ExpenseCategory = 'needs';

  // داتا الشهر الحالي مربوطة مباشرة بـ MonthStateService
  readonly currentMonthData = computed(() => {
    const key = this.monthState.currentMonthKey();
    return this.allMonthsData()[key] || {
      totalIncome: 0,
      allocatedSavings: 0,
      expenses: []
    };
  });

  // Signals القراءة والحسابات التلقائية للشهر الحالي
  readonly totalIncome = computed(() => this.currentMonthData().totalIncome);
  readonly allocatedSavings = computed(() => this.currentMonthData().allocatedSavings);
  readonly expenses = computed(() => this.currentMonthData().expenses);

  readonly totalSpent = computed(() => {
    return this.expenses().reduce((acc, item) => acc + item.amount, 0);
  });

  readonly remainingBalance = computed(() => {
    return this.totalIncome() - this.allocatedSavings() - this.totalSpent();
  });

  readonly spentNeeds = computed(() => {
    return this.expenses()
      .filter(i => i.category === 'needs')
      .reduce((acc, item) => acc + item.amount, 0);
  });

  readonly spentWants = computed(() => {
    return this.expenses()
      .filter(i => i.category === 'wants')
      .reduce((acc, item) => acc + item.amount, 0);
  });

  constructor() {
    // 1. تحميل الداتا من الـ LocalStorage أول ما الكومبوننت يفتح
    const saved = localStorage.getItem(this.STORAGE_KEY);
    if (saved) {
      try {
        this.allMonthsData.set(JSON.parse(saved));
      } catch (e) {
        console.error('LocalStorage error', e);
      }
    }

    // 2. حفظ تلقائي عند أي تغيير
    effect(() => {
      localStorage.setItem(this.STORAGE_KEY, JSON.stringify(this.allMonthsData()));
    });
  }

  // تعديل إجمالي الدخل
  setTotalIncome(income: number): void {
    const key = this.monthState.currentMonthKey();
    this.updateCurrentMonth(key, data => ({ ...data, totalIncome: income }));
  }

  // تعديل المبلغ المخصص للتحويش
  setAllocatedSavings(savings: number): void {
    const key = this.monthState.currentMonthKey();
    this.updateCurrentMonth(key, data => ({ ...data, allocatedSavings: savings }));
  }

  // إضافة مصروف جديد
  addExpense(): void {
    if (!this.newTitle.trim() || !this.newAmount || this.newAmount <= 0) return;

    const key = this.monthState.currentMonthKey();
    const newItem: ExpenseItem = {
      id: crypto.randomUUID(),
      title: this.newTitle.trim(),
      amount: this.newAmount,
      category: this.newCategory,
      date: new Date().toISOString().split('T')[0],
      monthKey: key
    };

    this.updateCurrentMonth(key, data => ({
      ...data,
      expenses: [newItem, ...data.expenses]
    }));

    this.newTitle = '';
    this.newAmount = null;
  }

  // حذف مصروف
  deleteExpense(id: string): void {
    const key = this.monthState.currentMonthKey();
    this.updateCurrentMonth(key, data => ({
      ...data,
      expenses: data.expenses.filter(item => item.id !== id)
    }));
  }

  private updateCurrentMonth(key: string, updater: (curr: MonthlyBudgetData) => MonthlyBudgetData): void {
    this.allMonthsData.update(all => {
      const current = all[key] || { totalIncome: 0, allocatedSavings: 0, expenses: [] };
      return {
        ...all,
        [key]: updater(current)
      };
    });
  }
}
