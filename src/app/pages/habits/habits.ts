import { Component, inject, signal, effect, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MonthlyGoalData, GoalItem } from '../../Models/month-goals';
import { MonthStateService } from '../../Services/month-state.service';
import { PlannerCloudService } from '../../Services/planner-cloud.service';

@Component({
  selector: 'app-habits',
  standalone: true,
  imports: [FormsModule, CommonModule],
  templateUrl: './habits.html',
  styleUrl: './habits.css',
})
export class Habits {
  monthstate = inject(MonthStateService);
  private cloudService = inject(PlannerCloudService);

  daysInCurrentMonth = computed(() => {
    const d = this.monthstate.currentDate();
    return new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate();
  });

  daysArray = computed(() => {
    return Array.from({ length: this.daysInCurrentMonth() }, (_, i) => i + 1);
  });

  isModalOpen = signal(false);
  activePillarKey = signal<keyof MonthlyGoalData['pillars']>('religious');
  modalGoalTitle = signal('');

  // ربط بيانات العادات ومراجعة الشهر لحظياً بين LocalStorage و Cloud Firestore
  private habitsSync = this.cloudService.createSyncedState<MonthlyGoalData>({
    cloudPath: computed(() => `habits/${this.monthstate.currentMonthKey()}`),
    localStorageKey: computed(() => `monthly_planner_${this.monthstate.currentMonthKey()}`),
    defaultValue: () => this.getEmptyMonthData(this.monthstate.currentMonthKey())
  });

  monthlyData = this.habitsSync.data;

  // ضمان اكتمال الحقول وطول مصفوفة الأيام (30 أو 31 يوم) لأي بيانات قادمة من التخزين أو السحابة
  private normalizeMonthDataEffect = effect(() => {
    const current = this.monthlyData();
    const daysCount = this.daysInCurrentMonth();
    const key = this.monthstate.currentMonthKey();

    let needsUpdate = false;
    const normalized: MonthlyGoalData = {
      monthKey: current.monthKey || key,
      weightStart: current.weightStart,
      weightEnd: current.weightEnd,
      pillars: current.pillars || {
        religious: [],
        healthFitness: [],
        learningCareer: [],
        personalMindset: []
      },
      habits: (current.habits || []).map(h => {
        if (!h.daysCompleted || h.daysCompleted.length !== daysCount) {
          needsUpdate = true;
          const fixedDays = Array(daysCount).fill(false);
          if (Array.isArray(h.daysCompleted)) {
            for (let i = 0; i < Math.min(daysCount, h.daysCompleted.length); i++) {
              fixedDays[i] = h.daysCompleted[i];
            }
          }
          return { ...h, daysCompleted: fixedDays };
        }
        return h;
      }),
      review: current.review || {
        gainedSkills: '',
        achievements: '',
        uncompleted: '',
        obstacles: '',
        feelingsAndReflection: ''
      }
    };

    if (!current.pillars || !current.review || !current.habits || !current.monthKey) {
      needsUpdate = true;
    }

    if (needsUpdate) {
      this.monthlyData.set(normalized);
    }
  }, { allowSignalWrites: true });

  getEmptyMonthData(monthKey: string = ''): MonthlyGoalData {
    return {
      monthKey,
      weightStart: undefined,
      weightEnd: undefined,
      pillars: {
        religious: [],
        healthFitness: [],
        learningCareer: [],
        personalMindset: []
      },
      habits: [],
      review: {
        gainedSkills: '',
        achievements: '',
        uncompleted: '',
        obstacles: '',
        feelingsAndReflection: ''
      }
    };
  }

  saveData() {
    this.habitsSync.save({ ...this.monthlyData() });
  }

  openAddModal(pillarKey: keyof MonthlyGoalData['pillars']) {
    this.activePillarKey.set(pillarKey);
    this.modalGoalTitle.set('');
    this.isModalOpen.set(true);
  }

  closeModal() {
    this.isModalOpen.set(false);
  }

  confirmAddGoal() {
    const title = this.modalGoalTitle().trim();
    if (!title) return;

    const pillar = this.activePillarKey();
    this.monthlyData.update(data => ({
      ...data,
      pillars: {
        ...data.pillars,
        [pillar]: [
          ...data.pillars[pillar],
          { id: crypto.randomUUID(), title, completed: false }
        ]
      }
    }));

    this.saveData();
    this.closeModal();
  }

  toggleGoal(pillarKey: keyof MonthlyGoalData['pillars'], goalId: string) {
    this.monthlyData.update(data => ({
      ...data,
      pillars: {
        ...data.pillars,
        [pillarKey]: data.pillars[pillarKey].map((item: GoalItem) =>
          item.id === goalId ? { ...item, completed: !item.completed } : item
        )
      }
    }));
    this.saveData();
  }

  removeGoal(pillarKey: keyof MonthlyGoalData['pillars'], goalId: string) {
    this.monthlyData.update(data => ({
      ...data,
      pillars: {
        ...data.pillars,
        [pillarKey]: data.pillars[pillarKey].filter((item: GoalItem) => item.id !== goalId)
      }
    }));
    this.saveData();
  }

  toggleHabitDay(habitIndex: number, dayIndex: number) {
    this.monthlyData.update(data => ({
      ...data,
      habits: data.habits.map((h, idx) =>
        idx === habitIndex
          ? {
            ...h,
            daysCompleted: h.daysCompleted.map((val, dIdx) =>
              dIdx === dayIndex ? !val : val
            )
          }
          : h
      )
    }));
    this.saveData();
  }

  addHabit(input: HTMLInputElement) {
    const name = input.value.trim();
    if (!name) return;

    this.monthlyData.update(data => ({
      ...data,
      habits: [
        ...data.habits,
        {
          id: crypto.randomUUID(),
          name,
          daysCompleted: Array(this.daysInCurrentMonth()).fill(false)
        }
      ]
    }));

    input.value = '';
    this.saveData();
  }

  removeHabit(index: number) {
    this.monthlyData.update(data => ({
      ...data,
      habits: data.habits.filter((_, idx) => idx !== index)
    }));
    this.saveData();
  }
}