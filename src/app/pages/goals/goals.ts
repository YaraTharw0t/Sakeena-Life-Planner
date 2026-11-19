import { Component, inject, signal } from '@angular/core';
import { PlannerUser } from '../../Services/planner-user.service';
import { PlannerCloudService } from '../../Services/planner-cloud.service';
import { GoalCategory, GoalItem } from '../../Models/goals-interface';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-goals',
  imports: [FormsModule],
  templateUrl: './goals.html',
  styleUrl: './goals.css',
})
export class Goals {
  private userService = inject(PlannerUser);
  private cloudService = inject(PlannerCloudService);

  // قراءة الاسم والنية كـ Signals
  userName = this.userService.userName;
  userIntention = this.userService.userIntention;

  // إظهار الرسالة طالما يوجد اسم مدخل
  isModalOpen = signal<boolean>(
    localStorage.getItem('sakeena_welcome_shown') !== 'true'
  );

  private readonly defaultCategories: GoalCategory[] = [
    {
      id: 'spiritual',
      title: 'الركن الروحي والعبادات',
      icon: '📿',
      color: '#2d5a3f',
      placeholder: 'مثال: قراءة جزء يومياً بعد صلاة الفجر...',
      goals: []
    },
    {
      id: 'career',
      title: 'المسار المهني والمذاكرة',
      icon: '💻',
      color: '#1e3a8a',
      placeholder: 'مثال: حل مسألتين LeetCode أو إنهاء موديول Angular...',
      goals: []
    },
    {
      id: 'health',
      title: 'الصحة والنشاط البدني',
      icon: '💧',
      color: '#854d0e',
      placeholder: 'مثال: شرب 2 لتر ماء والتمرين 4 أيام أسبوعياً...',
      goals: []
    },
    {
      id: 'family',
      title: 'البيت والأسرة',
      icon: '🌱',
      color: '#581c87',
      placeholder: 'مثال: جلسة عائلية أسبوعية أو مساعدة في ترتيب المنزل...',
      goals: []
    }
  ];

  // ربط الأهداف لحظياً بين LocalStorage و Cloud Firestore
  private goalsSync = this.cloudService.createSyncedState<GoalCategory[]>({
    cloudPath: signal('planner/yearlyGoals'),
    localStorageKey: signal('sakina_goals'),
    defaultValue: () => structuredClone(this.defaultCategories)
  });

  categories = this.goalsSync.data;

  isCardOpen = signal<boolean>(false);
  selectedCategory = signal<GoalCategory | null>(null);
  newGoalText = signal<string>('');

  closeModal() {
    this.isModalOpen.set(false);
    localStorage.setItem('sakeena_welcome_shown', 'true');
  }

  openAddModal(cat: GoalCategory, event?: MouseEvent) {
    if (event) {
      event.stopPropagation();
    }
    this.selectedCategory.set(cat);
    this.newGoalText.set('');
    this.isCardOpen.set(true);
  }

  closecard() {
    this.isCardOpen.set(false);
    this.selectedCategory.set(null);
    this.newGoalText.set('');
  }

  saveGoal() {
    const text = this.newGoalText().trim();
    const cat = this.selectedCategory();

    if (text && cat) {
      this.categories.update(list =>
        list.map(c =>
          c.id === cat.id
            ? {
              ...c,
              goals: [
                ...c.goals,
                { id: Date.now().toString(), text, completed: false }
              ]
            }
            : c
        )
      );
      this.goalsSync.save();
      this.closecard();
    }
  }

  toggleGoal(goal: GoalItem) {
    this.categories.update(list =>
      list.map(c => ({
        ...c,
        goals: c.goals.map(g =>
          g.id === goal.id ? { ...g, completed: !g.completed } : g
        )
      }))
    );
    this.goalsSync.save();
  }

  deleteGoal(cat: GoalCategory, goalId: string, event: MouseEvent) {
    event.stopPropagation();
    this.categories.update(list =>
      list.map(c =>
        c.id === cat.id
          ? { ...c, goals: c.goals.filter(g => g.id !== goalId) }
          : c
      )
    );
    this.goalsSync.save();
  }
}