import { Component, computed, inject } from '@angular/core';
import { ExpenseCategory, ExpenseItem, MonthlyBudgetData } from '../../Models/budget';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MonthStateService } from '../../Services/month-state.service';
import { PlannerCloudService } from '../../Services/planner-cloud.service';

@Component({
  selector: 'app-budgets',
  imports: [CommonModule, FormsModule],
  templateUrl: './budgets.html',
  styleUrl: './budgets.css',
})
export class Budgets {
  private readonly LEGACY_STORAGE_KEY = 'sakeena_budget_months_data';

  // إنچكت لسيرفيس الشهر الأساسية وسيرفيس السحابة الموحدة
  readonly monthState = inject(MonthStateService);
  private cloudService = inject(PlannerCloudService);

  // ربط ميزانية الشهر الحالي لحظياً بين LocalStorage و Cloud Firestore
  private budgetSync = this.cloudService.createSyncedState<MonthlyBudgetData>({
    cloudPath: computed(() => `budgets/${this.monthState.currentMonthKey()}`),
    localStorageKey: computed(() => `sakeena_budget_${this.monthState.currentMonthKey()}`),
    defaultValue: () => ({
      totalIncome: 0,
      allocatedSavings: 0,
      expenses: []
    }),
    // نقل بيانات الشهر تلقائياً من الكائن القديم sakeena_budget_months_data إن وجدت
    legacyMigrator: () => {
      const raw = localStorage.getItem(this.LEGACY_STORAGE_KEY);
      if (!raw) return null;
      try {
        const allOld = JSON.parse(raw) as Record<string, MonthlyBudgetData>;
        const key = this.monthState.currentMonthKey();
        return allOld[key] ? allOld[key] : null;
      } catch {
        return null;
      }
    }
  });

  // Form Inputs
  newTitle = '';
  newAmount: number | null = null;
  newCategory: ExpenseCategory = 'needs';

  // داتا الشهر الحالي مربوطة مباشرة بـ MonthStateService والسحابة
  readonly currentMonthData = this.budgetSync.data;

  // Signals القراءة والحسابات التلقائية للشهر الحالي
  readonly totalIncome = computed(() => this.currentMonthData().totalIncome || 0);
  readonly allocatedSavings = computed(() => this.currentMonthData().allocatedSavings || 0);
  readonly expenses = computed(() => this.currentMonthData().expenses || []);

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

  // تعديل إجمالي الدخل
  setTotalIncome(income: number): void {
    this.updateCurrentMonth(data => ({ ...data, totalIncome: income }));
  }

  // تعديل المبلغ المخصص للتحويش
  setAllocatedSavings(savings: number): void {
    this.updateCurrentMonth(data => ({ ...data, allocatedSavings: savings }));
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

    this.updateCurrentMonth(data => ({
      ...data,
      expenses: [newItem, ...(data.expenses || [])]
    }));

    this.newTitle = '';
    this.newAmount = null;
  }

  // حذف مصروف
  deleteExpense(id: string): void {
    this.updateCurrentMonth(data => ({
      ...data,
      expenses: (data.expenses || []).filter(item => item.id !== id)
    }));
  }

  private updateCurrentMonth(updater: (curr: MonthlyBudgetData) => MonthlyBudgetData): void {
    this.budgetSync.data.update(curr => updater(curr));
    this.budgetSync.save();
  }
}