import { Component, inject, signal, OnInit } from '@angular/core';
import { PlannerUser } from '../../Services/planner-user.service';
import { GoalCategory, GoalItem } from '../../Models/goals-interface';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-goals',
  imports: [FormsModule],
  templateUrl: './goals.html',
  styleUrl: './goals.css',
})
export class Goals implements OnInit {
  private userService = inject(PlannerUser);

  // قراءة الاسم والنية كـ Signals
  userName = this.userService.userName;
  userIntention = this.userService.userIntention;

  // إظهار الرسالة طالما يوجد اسم مدخل
  isModalOpen = signal<boolean>(
    localStorage.getItem('sakeena_welcome_shown') !== 'true'
  );

  closeModal() {
    this.isModalOpen.set(false);
    localStorage.setItem('sakeena_welcome_shown', 'true');
  }



  categories = signal<GoalCategory[]>([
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
  ]);

  isCardOpen = signal<boolean>(false);
  selectedCategory = signal<GoalCategory | null>(null);
  newGoalText = signal<string>('');

  ngOnInit() {
    this.loadGoalsFromStorage();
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
      cat.goals.push({
        id: Date.now().toString(),
        text: text,
        completed: false
      });
      this.saveToStorage();
      this.closecard();
    }
  }

  toggleGoal(goal: GoalItem) {
    goal.completed = !goal.completed;
    this.saveToStorage();
  }

  deleteGoal(cat: GoalCategory, goalId: string, event: MouseEvent) {
    event.stopPropagation();
    cat.goals = cat.goals.filter(g => g.id !== goalId);
    this.saveToStorage();
  }

  private saveToStorage() {
    localStorage.setItem('sakina_goals', JSON.stringify(this.categories()));
  }

  private loadGoalsFromStorage() {
    const saved = localStorage.getItem('sakina_goals');
    if (saved) {
      try {
        this.categories.set(JSON.parse(saved));
      } catch (e) {
        console.error(e);
      }
    }
  }
}
