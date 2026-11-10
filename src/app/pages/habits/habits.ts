import { Component, inject, signal, effect, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MonthlyGoalData, GoalItem, HabitItem } from '../../Models/month-goals';
import { MonthStateService } from './../../Services/month-state.service';

@Component({
  selector: 'app-habits',
  standalone: true,
  imports: [FormsModule, CommonModule],
  templateUrl: './habits.html',
  styleUrl: './habits.css',
})
export class Habits {
  monthstate = inject(MonthStateService);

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

  monthlyData = signal<MonthlyGoalData>(this.getEmptyMonthData());

  private loadDataEffect = effect(() => {
    const key = this.monthstate.currentMonthKey();
    if (key) {
      this.loadMonthData(key);
    }
  });

  getEmptyMonthData(): MonthlyGoalData {
    return {
      monthKey: '',
      weightStart: undefined,
      weightEnd: undefined,
      pillars: {
        religious: [],
        healthFitness: [],
        learningCareer: [],
        personalMindset: []
      },
      habits: [

      ],
      review: {
        gainedSkills: '',
        achievements: '',
        uncompleted: '',
        obstacles: '',
        feelingsAndReflection: ''
      }
    };
  }

  loadMonthData(key: string) {
    const saved = localStorage.getItem(`monthly_planner_${key}`);
    const daysCount = this.daysInCurrentMonth();

    if (saved) {
      try {
        const parsed: MonthlyGoalData = JSON.parse(saved);
        if (!parsed.pillars) {
          parsed.pillars = { religious: [], healthFitness: [], learningCareer: [], personalMindset: [] };
        }
        if (!parsed.review) {
          parsed.review = { gainedSkills: '', achievements: '', uncompleted: '', obstacles: '', feelingsAndReflection: '' };
        }
        if (!parsed.habits || parsed.habits.length === 0) {
          parsed.habits = this.getEmptyMonthData().habits;
        }
        parsed.habits.forEach(h => {
          if (!h.daysCompleted || h.daysCompleted.length !== daysCount) {
            h.daysCompleted = Array(daysCount).fill(false);
          }
        });
        this.monthlyData.set(parsed);
        return;
      } catch (e) {
        console.error(e);
      }
    }
    this.resetForNewMonth(key);
  }

  resetForNewMonth(key: string) {
    const empty = this.getEmptyMonthData();
    empty.monthKey = key;
    const daysCount = this.daysInCurrentMonth();
    empty.habits.forEach(h => h.daysCompleted = Array(daysCount).fill(false));
    this.monthlyData.set(empty);
  }

  saveData() {
    const key = this.monthstate.currentMonthKey();
    if (!key) return;
    localStorage.setItem(`monthly_planner_${key}`, JSON.stringify(this.monthlyData()));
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
    this.monthlyData.update(data => {
      data.pillars[pillar].push({
        id: crypto.randomUUID(),
        title,
        completed: false
      });
      return { ...data };
    });

    this.saveData();
    this.closeModal();
  }

  toggleGoal(pillarKey: keyof MonthlyGoalData['pillars'], goalId: string) {
    this.monthlyData.update(data => {
      const g = data.pillars[pillarKey].find((item: GoalItem) => item.id === goalId);
      if (g) g.completed = !g.completed;
      return { ...data };
    });
    this.saveData();
  }

  removeGoal(pillarKey: keyof MonthlyGoalData['pillars'], goalId: string) {
    this.monthlyData.update(data => {
      data.pillars[pillarKey] = data.pillars[pillarKey].filter((item: GoalItem) => item.id !== goalId);
      return { ...data };
    });
    this.saveData();
  }

  toggleHabitDay(habitIndex: number, dayIndex: number) {
    this.monthlyData.update(data => {
      data.habits[habitIndex].daysCompleted[dayIndex] = !data.habits[habitIndex].daysCompleted[dayIndex];
      return { ...data };
    });
    this.saveData();
  }

  addHabit(input: HTMLInputElement) {
    const name = input.value.trim();
    if (!name) return;
    this.monthlyData.update(data => {
      data.habits.push({
        id: crypto.randomUUID(),
        name,
        daysCompleted: Array(this.daysInCurrentMonth()).fill(false)
      });
      return { ...data };
    });
    input.value = '';
    this.saveData();
  }

  removeHabit(index: number) {
    this.monthlyData.update(data => {
      data.habits.splice(index, 1);
      return { ...data };
    });
    this.saveData();
  }
}