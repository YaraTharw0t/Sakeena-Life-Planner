# 🌿 الدليل الشامل لجميع أكواد TypeScript في مشروع سكينة (Sakeena Life Planner)
## Complete TypeScript Source Code & Architecture Guide

يحتوي هذا الملف على **جميع أكواد الـ TypeScript (`.ts`) في مشروع سكينة بنسبة 100% وبدون أي اقتطاع أو اختصار**، مرتبة ومبوبة حسب وظيفتها المعمارية في إطار العمل **Angular 19+**، مع شروحات تحليلية باللغة العربية لكل ملف توضح النمط البرمجي ودورة حياة البيانات والـ Signals والتكامل السحابي.

---

## 📑 فهرس المحتويات
1. [البنية المعمارية لأكواد TypeScript](#-البنية-المعمارية-لأكواد-typescript)
2. [القسم 1: إعدادات الإقلاع والتهيئة والتوجيه (Bootstrap & Core Config)](#القسم-1-إعدادات-الإقلاع-والتهيئة-والتوجيه)
   - [main.ts](#1-maints)
   - [app.config.ts](#2-appconfigts)
   - [app.routes.ts](#3-approutests)
   - [app.ts](#4-appts)
   - [environment.ts](#5-environmentts)
   - [environment.development.ts](#6-environmentdevelopmentts)
3. [القسم 2: المكونات العامة المشتركة (Shared Components)](#القسم-2-المكونات-العامة-المشتركة)
   - [navbar.ts](#7-navbarts)
   - [sidebar.ts](#8-sidebarts)
4. [القسم 3: نماذج البيانات والعقود البرمجية (Data Models & Interfaces)](#القسم-3-نماذج-البيانات-والعقود-البرمجية)
   - [ai-assistant.ts](#9-ai-assistantts)
   - [budget.ts](#10-budgetts)
   - [Calendar-Day.ts](#11-calendar-dayts)
   - [goals-interface.ts](#12-goals-interfacets)
   - [month-goals.ts](#13-month-goalsts)
   - [vision-interface.ts](#14-vision-interfacets)
   - [weekly-planner.ts](#15-weekly-plannerts)
   - [year-month-interface.ts](#16-year-month-interfacets)
5. [القسم 4: منطق صفحات التطبيق (Pages Components Logic)](#القسم-4-منطق-صفحات-التطبيق)
   - [cover-page.ts](#17-cover-pagets)
   - [goals.ts](#18-goalsts)
   - [vision.ts](#19-visionts)
   - [year-view.ts](#20-year-viewts)
   - [month-plan.ts](#21-month-plants)
   - [habits.ts](#22-habitsts)
   - [budgets.ts](#23-budgetsts)
   - [weekly-planner.ts](#24-weekly-plannerts)
6. [القسم 5: الخدمات البرمجية وإدارة الحالة (Core Services & State)](#القسم-5-الخدمات-البرمجية-وإدارة-الحالة)
   - [ai-assistant.service.ts](#25-ai-assistantservicets)
   - [auth.service.ts](#26-authservicets)
   - [month-state.service.ts](#27-month-stateservicets)
   - [planner-cloud.service.ts](#28-planner-cloudservicets)
   - [planner-user.service.ts](#29-planner-userservicets)
   - [weekly-planner.service.ts](#30-weekly-plannerservicets)
7. [جدول ملخص ملفات TypeScript ومسؤولياتها](#-جدول-ملخص-ملفات-typescript-ومسؤولياتها)

---

## 🏛 البنية المعمارية لأكواد TypeScript

تتبع أكواد الـ TypeScript في سكينة أحدث معايير **Angular 19+ Modern Architecture**:
1. **الاستغناء الكامل عن الـ NgModules:** الاعتماد على الـ Standalone Components مع حقن التبعيات بالدالة الوظيفية الحديثة `inject()`.
2. **البرمجة التفاعلية القائمة على الـ Signals:** استبدال معظم تدفقات RxJS المعقدة بـ `signal`، `computed`، `effect`، و `toSignal`.
3. **المزامنة السحابية غير المعطلة (Non-blocking Cloud Sync):** تكامل مباشر بين Firebase Authentication و Cloud Firestore عبر خدمة عامة متخصصة `PlannerCloudService`.
4. **توليد الصوت عبر المتصفح (Web Audio API):** بناء دوائر صوتية رياضية تحاكي المطر والترددات التأملية (528Hz / 660Hz).
5. **الذكاء الاصطناعي الصوتي المتخصص:** استخدام Web Speech API للتعرف على اللهجة المصرية، وتوجيه الأوامر لـ Gemini 2.5 Flash لاستخراج المهام والمصاريف بهيكل JSON منضبط.

---

## القسم 1: إعدادات الإقلاع والتهيئة والتوجيه

### 1. `main.ts`
- **المسار:** `src/main.ts`
- **الوظيفة:** نقطة الدخول الرئيسية للتطبيق (Application Bootstrap) لتشغيل المكون الجذري `App` مع إعدادات `appConfig`.

```typescript
import { bootstrapApplication } from '@angular/platform-browser';
import { appConfig } from './app/app.config';
import { App } from './app/app';

bootstrapApplication(App, appConfig)
  .catch((err) => console.error(err));
```

---

### 2. `app.config.ts`
- **المسار:** `src/app/app.config.ts`
- **الوظيفة:** تهيئة مزودي الخدمة (Providers) على مستوى التطبيق؛ تشمل معالجة الأخطاء العالمية، رصد التغييرات، إعدادات التوجيه مع `withViewTransitions()`، وتهيئة Firebase App و Auth و Firestore.

```typescript
import { ApplicationConfig, provideBrowserGlobalErrorListeners, provideZoneChangeDetection } from '@angular/core';
import { provideRouter, withViewTransitions } from '@angular/router';

import { routes } from './app.routes';
import { initializeApp, provideFirebaseApp } from '@angular/fire/app';
import { environment } from '../environments/environment.development';
import { getAuth, provideAuth } from '@angular/fire/auth';
import { getFirestore, provideFirestore } from '@angular/fire/firestore';

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideZoneChangeDetection({ eventCoalescing: true }),
    provideRouter(routes, withViewTransitions()),
    provideFirebaseApp(() => initializeApp(environment.firebase)),
    provideAuth(() => getAuth()),
    provideFirestore(() => getFirestore()),
  ]
};
```

---

### 3. `app.routes.ts`
- **المسار:** `src/app/app.routes.ts`
- **الوظيفة:** جدول التوجيه (Routing Table) الذي يربط المسارات بمكوناتها (Cover, Goals, Vision, YearView, MonthPlan, Habits, Budgets, WeeklyPlanner).

```typescript
import { Component } from '@angular/core';
import { Routes } from '@angular/router';
import { CoverPage } from './pages/cover-page/cover-page';
import { Goals } from './pages/goals/goals';
import { YearView } from './pages/year-view/year-view';
import { Vision } from './pages/vision/vision';
import { MonthPlan } from './pages/month-plan/month-plan';
import { Habits } from './pages/habits/habits';
import { Budgets } from './pages/budgets/budgets';
import { WeeklyPlanner } from './pages/weekly-planner/weekly-planner';

export const routes: Routes = [
    { path: '', redirectTo: 'cover', pathMatch: 'full' },
    { path: 'cover', component: CoverPage },
    { path: 'goals', component: Goals },
    { path: 'vision', component: Vision },
    { path: 'year-view', component: YearView },
    { path: 'month-plan', component: MonthPlan },
    { path: 'habits', component: Habits },
    { path: 'budgets', component: Budgets },
    { path: 'weekly-planner', component: WeeklyPlanner },
];
```

---

### 4. `app.ts`
- **المسار:** `src/app/app.ts`
- **الوظيفة:** المكون الأساسي (Root Component) الذي يحتضن شريط التنقل العلوي `Navbar`، القائمة الجانبية/السفلية `Sidebar`، ومخرج المسارات `RouterOutlet`.

```typescript
import { Component, signal } from '@angular/core';
import { Navbar } from './Components/navbar/navbar';
import { RouterOutlet } from '@angular/router';
import { Sidebar } from './Components/sidebar/sidebar';

@Component({
  selector: 'app-root',
  imports: [Navbar, RouterOutlet, Sidebar],
  templateUrl: './app.html',
  styleUrl: './app.css'
})
export class App {
  protected readonly title = signal('habit-tracker');
}
```

---

### 5. `environment.ts`
- **المسار:** `src/environments/environment.ts`
- **الوظيفة:** متغيرات بيئة الإنتاج الخاصة باتصال Firebase و Gemini API.

```typescript
export const environment = {
    production: true,
    firebase: {
        apiKey: "AIzaSyCFQfw71zN0a0jUGZ3Xh46Zp4fnFJVIo88",
        authDomain: "sakeena-life-planner.firebaseapp.com",
        projectId: "sakeena-life-planner",
        storageBucket: "sakeena-life-planner.firebasestorage.app",
        messagingSenderId: "836263282369",
        appId: "1:836263282369:web:e15889f17cafd7b226f640"
    },
    geminiApiKey: "YOUR_GEMINI_API_KEY"
};
```

---

### 6. `environment.development.ts`
- **المسار:** `src/environments/environment.development.ts`
- **الوظيفة:** متغيرات بيئة التطوير المحلية.

```typescript
export const environment = {
    production: false,
    firebase: {
        apiKey: "AIzaSyCFQfw71zN0a0jUGZ3Xh46Zp4fnFJVIo88",
        authDomain: "sakeena-life-planner.firebaseapp.com",
        projectId: "sakeena-life-planner",
        storageBucket: "sakeena-life-planner.firebasestorage.app",
        messagingSenderId: "836263282369",
        appId: "1:836263282369:web:e15889f17cafd7b226f640"
    },
    geminiApiKey: "YOUR_GEMINI_API_KEY"
};
```

---

## القسم 2: المكونات العامة المشتركة

### 7. `navbar.ts`
- **المسار:** `src/app/Components/navbar/navbar.ts`
- **الوظيفة:** شريط التنقل العلوي الذكي؛ ينسق التاريخ الهجري والميلادي، يقرأ اسم المستخدمة من `PlannerUser`، يخفي نفسه في صفحة الغلاف عبر `isCoverPage`، ويدير القائمة المنسدلة للهواتف الذكية مع إغلاق تلقائي عند التنقل بين الصفحات (`NavigationEnd`).

```typescript
import { Component, inject, OnInit, signal } from '@angular/core';
import { PlannerUser } from '../../Services/planner-user.service';
import { AuthService } from '../../Services/auth.service';
import { filter, map } from 'rxjs';
import { NavigationEnd, Router } from '@angular/router';
import { toSignal } from '@angular/core/rxjs-interop';

@Component({
  selector: 'app-navbar',
  imports: [],
  templateUrl: './navbar.html',
  styleUrl: './navbar.css',
})
export class Navbar implements OnInit {
  currentDateText: string = '';

  // حالة فتح/إغلاق قائمة الموبايل المنسدلة
  isMobileMenuOpen = signal<boolean>(false);

  private userService = inject(PlannerUser);
  private route = inject(Router);
  authService = inject(AuthService);

  // قراءة الاسم من السيرفس كـ Signal
  userName = this.userService.userName;

  isCoverPage = toSignal(
    this.route.events.pipe(
      filter(event => event instanceof NavigationEnd),
      map((event: any) => event.urlAfterRedirects === '/' || event.urlAfterRedirects === '/cover')
    ),
    { initialValue: this.route.url === '/' || this.route.url === '/cover' }
  );

  ngOnInit(): void {
    this.formatCurrentDate();

    // إغلاق قائمة الموبايل تلقائياً بمجرد التنقل لأي مسار آخر
    this.route.events.pipe(
      filter(event => event instanceof NavigationEnd)
    ).subscribe(() => {
      this.isMobileMenuOpen.set(false);
    });
  }

  toggleMobileMenu(): void {
    this.isMobileMenuOpen.update(open => !open);
  }

  closeMobileMenu(): void {
    this.isMobileMenuOpen.set(false);
  }

  async handleLogout(): Promise<void> {
    await this.authService.logout();
    this.closeMobileMenu();
    this.route.navigate(['/']);
  }

  formatCurrentDate(): void {
    const today = new Date();

    const hijriFormatter = new Intl.DateTimeFormat('ar-SA-u-ca-islamic-umalqura', {
      day: 'numeric',
      month: 'long',
      year: 'numeric'
    });
    const hijriDate = hijriFormatter.format(today);

    const gregorianYearFormatter = new Intl.DateTimeFormat('ar-EG', {
      day: 'numeric',
      month: 'long',
      year: 'numeric'
    });
    const gregorianYear = gregorianYearFormatter.format(today);

    this.currentDateText = `${hijriDate}  | ${gregorianYear} م`;
  }
}
```

---

### 8. `sidebar.ts`
- **المسار:** `src/app/Components/sidebar/sidebar.ts`
- **الوظيفة:** القائمة الجانبية للديسكتوب وشريط التنقل السفلي للهواتف الذكية مع دعم `RouterLinkActive` لتمييز الصفحة النشطة.

```typescript
import { Component } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';

@Component({
  selector: 'app-sidebar',
  imports: [RouterLink, RouterLinkActive],
  templateUrl: './sidebar.html',
  styleUrl: './sidebar.css',
})
export class Sidebar {
  isExpanded: boolean = false;

  toggleSidebar(): void {
    this.isExpanded = !this.isExpanded;
  }
}
```

---

## القسم 3: نماذج البيانات والعقود البرمجية

### 9. `ai-assistant.ts`
- **المسار:** `src/app/Models/ai-assistant.ts`
- **الوظيفة:** نماذج المساعد الذكي لهيكلة المهام اليومية، مواعيد التقويم، وبنود المصروفات المستخرجة من كلام المستخدمة.

```typescript
export type PrayerSlot = 'fajr' | 'dhuhr' | 'asr' | 'maghrib' | 'isha' | 'general';
export type PriorityLevel = 'high' | 'medium' | 'low';
export type BudgetCategory = 'needs' | 'wants';

export interface DailyTaskAction {
    title: string;
    date: string; // YYYY-MM-DD
    prayerSlot: PrayerSlot;
    priority: PriorityLevel;
}

export interface MonthlyEventAction {
    title: string;
    date: string; // YYYY-MM-DD
    note?: string;
}

export interface ExpenseAction {
    title: string;
    amount: number;
    category: BudgetCategory;
    date: string; // YYYY-MM-DD
}

export interface AiParsedResponse {
    replyMessage: string; // رد ودي بالعامية المصرية يؤكد اللي اتنفذ
    dailyTasks: DailyTaskAction[];
    monthlyEvents: MonthlyEventAction[];
    expenses: ExpenseAction[];
}
```

---

### 10. `budget.ts`
- **المسار:** `src/app/Models/budget.ts`
- **الوظيفة:** نموذج بيانات المصروفات وتصنيفاتها الشهرية.

```typescript
export type ExpenseCategory = 'needs' | 'wants' | 'savings';

export interface ExpenseItem {
    id: string;
    title: string;
    amount: number;
    category: ExpenseCategory;
    date: string;
    monthKey: string; // YYYY-MM
}

// هيكل الميزانية لكل شهر
export interface MonthlyBudgetData {
    totalIncome: number;
    allocatedSavings: number;
    expenses: ExpenseItem[];
}
```

---

### 11. `Calendar-Day.ts`
- **المسار:** `src/app/Models/Calendar-Day.ts`
- **الوظيفة:** تمثيل يوم التقويم ومواعيده المسجلة.

```typescript
export interface CalendarDay {
    date: Date;
    dayNumber: number;
    isCurrentMonth: boolean;
    isToday: boolean;
    events: string[];
}
```

---

### 12. `goals-interface.ts`
- **المسار:** `src/app/Models/goals-interface.ts`
- **الوظيفة:** بنية أهداف السنة وتصنيفاتها للأركان الأربعة.

```typescript
export interface GoalItem {
    id: string;
    text: string;
    completed: boolean;
}

export interface GoalCategory {
    id: string;
    title: string;
    icon: string;
    color: string;
    placeholder: string; // نص الإرشاد الخاص بكل ركن
    goals: GoalItem[];
}
```

---

### 13. `month-goals.ts`
- **المسار:** `src/app/Models/month-goals.ts`
- **الوظيفة:** بنية خطة الشهر، متتبع العادات اليومي، متابعة الوزن، واستمارة التقييم والمراجعة.

```typescript
export interface GoalItem {
    id: string;
    title: string;
    completed: boolean;
}

export interface HabitItem {
    id: string;
    name: string;
    daysCompleted: boolean[]; // طولها 30 أو 31 حسب الشهر
}

export interface MonthlyPillarGoals {
    religious: GoalItem[];
    healthFitness: GoalItem[];
    learningCareer: GoalItem[];
    personalMindset: GoalItem[];
}

export interface MonthlyReviewQuestions {
    gainedSkills: string;
    achievements: string;
    uncompleted: string;
    obstacles: string;
    feelingsAndReflection: string;
}

export interface MonthlyGoalData {
    monthKey: string;          // مثل "2026-11"
    weightStart?: number;
    weightEnd?: number;
    pillars: MonthlyPillarGoals;
    habits: HabitItem[];       // العادات اليومية
    review: MonthlyReviewQuestions;
}
```

---

### 14. `vision-interface.ts`
- **المسار:** `src/app/Models/vision-interface.ts`
- **الوظيفة:** بطاقة الرؤية البصرية المحفوظة في اللوحة.

```typescript
export interface VisionItem {
    id: number;
    imageUrl: string;
    category: string;
    note?: string;
}
```

---

### 15. `weekly-planner.ts`
- **المسار:** `src/app/Models/weekly-planner.ts`
- **الوظيفة:** عقود مهام المخطط الأسبوعي الموزعة بمواقيت الصلاة، وإعدادات المنبه، ومجموعات الأسابيع.

```typescript
export type TaskPriority = 'low' | 'medium' | 'high';

export type AlarmType = 'none' | 'reminder' | 'persistent_alarm';
export type PrayerSlot = 'fajr' | 'dhuhr' | 'asr' | 'maghrib' | 'isha';

export interface TaskAlarmConfig {
    type: AlarmType;
    time?: string; // بصيغة 'HH:mm' مثل '14:30'
    isAcknowledged?: boolean; // هل المستخدم أكد إنه شاف المنبه؟ (للمنبه الملح)
    snoozeCount?: number; // عدد مرات التكرار كل 3 دقائق
}

export interface PlannerTask {
    id: string;
    title: string;
    date: string; // 'YYYY-MM-DD'
    timeSlot: PrayerSlot; // الوقت حسب الفرض
    isCoreHabit?: boolean; // هل دي عبادة/ورد أساسي ثابت؟
    completed: boolean;
    priority: TaskPriority;
    pomodoroSessionsCompleted: number;
    estimatedPomodoros?: number;
    alarm: TaskAlarmConfig;
    createdAt: number;
}

export interface MonthPlannerData {
    monthKey: string; // بصيغة 'YYYY-MM' مثل '2026-11' للربط مع MonthStateService
    tasks: PlannerTask[];
}

export interface WeekDayItem {
    dateStr: string;
    dayName: string;
    dayNumber: number;
    isToday: boolean;
}

export interface WeekGroup {
    weekNumber: number;
    label: string;
    days: WeekDayItem[];
}
```

---

### 16. `year-month-interface.ts`
- **المسار:** `src/app/Models/year-month-interface.ts`
- **الوظيفة:** بنية الشهر في التقويم السنوي.

```typescript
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
```


---

## القسم 4: منطق صفحات التطبيق (Pages Components Logic)

### 17. `cover-page.ts`
- **المسار:** `src/app/pages/cover-page/cover-page.ts`
- **الوظيفة:** إدارة إدخال اسم ونية المستخدمة، الترحيب، حساب التاريخ الهجري والميلادي، ومصادقة Google و Apple.

```typescript
import { Component, inject, effect } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { PlannerUser } from '../../Services/planner-user.service';
import { AuthService } from '../../Services/auth.service';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-cover-page',
  imports: [FormsModule],
  templateUrl: './cover-page.html',
  styleUrl: './cover-page.css',
})
export class CoverPage {
  private userService = inject(PlannerUser);
  private route = inject(Router);
  authService = inject(AuthService);

  currentDateText: string = '';
  username: string = '';
  intention: string = '';

  constructor() {
    // يملأ الاسم تلقائياً بمجرد تسجيل الدخول بـ Google أو Apple
    effect(() => {
      const user = this.authService.currentUser();
      if (user && !this.username) {
        this.username = user.displayName;
      }
    });
  }

  ngOnInit(): void {
    this.formatCurrentDate();
  }

  formatCurrentDate(): void {
    const today = new Date();
    const hijriDate = new Intl.DateTimeFormat('ar-SA-u-ca-islamic-umalqura', {
      year: 'numeric'
    }).format(today);

    const gregorianYear = new Intl.DateTimeFormat('ar-EG', {
      year: 'numeric'
    }).format(today);

    this.currentDateText = `${hijriDate}  | ${gregorianYear} م`;
  }

  async signInWithGoogle() {
    await this.authService.loginWithGoogle();
  }

  async signInWithApple() {
    await this.authService.loginWithApple();
  }

  openPlanner() {
    if (!this.username.trim()) return;

    this.userService.saveUserData(this.username, this.intention);
    localStorage.removeItem('sakeena_welcome_shown');
    this.route.navigate(['/goals']);
  }
}
```

---

### 18. `goals.ts`
- **المسار:** `src/app/pages/goals/goals.ts`
- **الوظيفة:** إدارة أهداف السنة الأربعة مع المزامنة اللحظية مع Firestore عبر `PlannerCloudService.createSyncedState`.

```typescript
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
```

---

### 19. `vision.ts`
- **المسار:** `src/app/pages/vision/vision.ts`
- **الوظيفة:** لوحة الرؤية؛ ضغط الصور عبر HTML5 Canvas ومزامنة مصفوفة الصور لحظياً مع Firestore عبر `PlannerCloudService`.

```typescript
import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { VisionItem } from '../../Models/vision-interface';
import { PlannerCloudService } from '../../Services/planner-cloud.service';

@Component({
  selector: 'app-vision',
  standalone: true,
  imports: [FormsModule],
  templateUrl: './vision.html',
  styleUrl: './vision.css',
})
export class Vision {
  private cloudService = inject(PlannerCloudService);

  categories: string[] = [
    'جانب الروح والعبادة',
    'التعلم والمهارات',
    'الصحة واللياقة',
    'البيت والعائلة',
    'أهداف شخصية ومالية'
  ];

  // ربط لوحة الرؤية لحظياً بين LocalStorage و Cloud Firestore
  private visionSync = this.cloudService.createSyncedState<VisionItem[]>({
    cloudPath: signal('planner/visionBoard'),
    localStorageKey: signal('sakeena_vision_board'),
    defaultValue: () => []
  });

  // Getter يعيد قراءة الـ Signal عشان vision.html يشتغل بدون أي تعديل
  get visionItems(): VisionItem[] {
    return this.visionSync.data();
  }

  tempImage: string | null = null;
  selectedCategory: string = this.categories[0];
  targetNote: string = '';
  isModalOpen: boolean = false;

  // ضغط وتصغير الصورة تلقائياً لتقليل حجم الـ Base64 وحماية الـ LocalStorage و Firestore
  onFileSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    if (input.files && input.files[0]) {
      const file = input.files[0];
      const reader = new FileReader();

      reader.onload = (e: any) => {
        const img = new Image();
        img.onload = () => {
          const canvas = document.createElement('canvas');
          const maxDim = 600;
          let width = img.width;
          let height = img.height;

          if (width > height && width > maxDim) {
            height = (height * maxDim) / width;
            width = maxDim;
          } else if (height > maxDim) {
            width = (width * maxDim) / height;
            height = maxDim;
          }

          canvas.width = width;
          canvas.height = height;
          const ctx = canvas.getContext('2d');
          ctx?.drawImage(img, 0, 0, width, height);

          this.tempImage = canvas.toDataURL('image/jpeg', 0.6);
          this.isModalOpen = true;
          input.value = '';
        };
        img.src = e.target.result;
      };

      reader.readAsDataURL(file);
    }
  }

  saveVisionItem(): void {
    if (!this.tempImage) return;

    const newItem: VisionItem = {
      id: Date.now(),
      imageUrl: this.tempImage,
      category: this.selectedCategory,
      note: this.targetNote.trim()
    };

    // 1. إضافة العنصر وتحديث السحابة و LocalStorage لحظياً
    this.visionSync.data.update(items => [newItem, ...items]);
    this.visionSync.save();

    // 2. إغلاق المودال وتصفير الحقول فوراً
    this.closeModal();
  }

  deleteItem(id: number): void {
    this.visionSync.data.update(items => items.filter(item => item.id !== id));
    this.visionSync.save();
  }

  closeModal(): void {
    this.isModalOpen = false;
    this.tempImage = null;
    this.targetNote = '';
    this.selectedCategory = this.categories[0];
  }
}
```

---

### 20. `year-view.ts`
- **المسار:** `src/app/pages/year-view/year-view.ts`
- **الوظيفة:** توليد وحساب أيام وشهور السنة بالكامل مع ضبط بداية الأسبوع ليوم السبت.

```typescript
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
```

---

### 21. `month-plan.ts`
- **المسار:** `src/app/pages/month-plan/month-plan.ts`
- **الوظيفة:** توليد التقويم الشهري التفاعلي عبر `computed`، وتسجيل المواعيد مع المزامنة اللحظية مع Firestore وترحيل المواعيد القديمة تلقائياً.

```typescript
import { Component, computed, inject, signal } from '@angular/core';
import { CalendarDay } from '../../Models/Calendar-Day';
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

  // ربط مواعيد الشهر الحالي لحظياً بين LocalStorage و Cloud Firestore
  private eventsSync = this.cloudService.createSyncedState<Record<string, string[]>>({
    cloudPath: computed(() => `calendarEvents/${this.monthService.currentMonthKey()}`),
    localStorageKey: computed(() => `sakeena_month_events_${this.monthService.currentMonthKey()}`),
    defaultValue: () => ({}),
    // تجميع ونقل المواعيد القديمة المخزنة بصيغة events_{year}_{month}_{day} تلقائياً
    legacyMigrator: () => {
      const d = this.monthService.currentDate();
      const year = d.getFullYear();
      const month = d.getMonth() + 1;
      const prefix = `events_${year}_${month}_`;
      const migrated: Record<string, string[]> = {};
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

  private generateCalendar(date: Date, monthEvents: Record<string, string[]>): CalendarDay[] {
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

    // أيام الشهر الحالي مع مواعيدها المتزامنة
    for (let day = 1; day <= totalDaysInMonth; day++) {
      const thisDate = new Date(year, month, day);
      const isToday =
        thisDate.getDate() === today.getDate() &&
        thisDate.getMonth() === today.getMonth() &&
        thisDate.getFullYear() === today.getFullYear();

      const savedEvents = monthEvents[String(day)] || [];

      days.push({
        date: thisDate,
        dayNumber: day,
        isCurrentMonth: true,
        isToday,
        events: [...savedEvents]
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

    this.eventsSync.data.update(all => ({
      ...all,
      [key]: [...(all[key] || []), title]
    }));
    this.eventsSync.save();

    this.newEventTitle = '';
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
```

---

### 22. `habits.ts`
- **المسار:** `src/app/pages/habits/habits.ts`
- **الوظيفة:** إدارة العادات الشهرية ومتابعة الوزن ومراجعة الشهر مع المزامنة اللحظية مع Firestore عبر `PlannerCloudService`.

```typescript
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
```

---

### 23. `budgets.ts`
- **المسار:** `src/app/pages/budgets/budgets.ts`
- **الوظيفة:** إدارة الميزانية وحساب المتبقي تلقائياً مع المزامنة اللحظية مع Firestore عبر `PlannerCloudService`.

```typescript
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
```

---

### 24. `weekly-planner.ts`
- **المسار:** `src/app/pages/weekly-planner/weekly-planner.ts`
- **الوظيفة:** منطق واجهة المخطط الأسبوعي؛ التحكم في مودال اليوم، تخصيص مدد المؤقت، وتقسيم الشهر ديناميكياً لأسابيع.

```typescript
import { CommonModule } from '@angular/common';
import { Component, computed, effect, inject, signal } from '@angular/core';
import { WeeklyPlannerService } from '../../Services/weekly-planner.service';
import { MonthStateService } from '../../Services/month-state.service';
import { AlarmType, PlannerTask, PrayerSlot, TaskPriority, WeekGroup } from '../../Models/weekly-planner';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-weekly-planner',
  imports: [CommonModule, FormsModule],
  templateUrl: './weekly-planner.html',
  styleUrl: './weekly-planner.css',
})
export class WeeklyPlanner {
  planner = inject(WeeklyPlannerService);
  monthState = inject(MonthStateService);
  isTimerExpanded = signal<boolean>(false);
  selectedWeekNumber = signal<number>(1);
  todayStr = this.planner.formatDate(new Date());

  // التحكم في الـ Modal بتاع اليوم
  isDayModalOpen = signal<boolean>(false);
  selectedDateStr = signal<string>(this.todayStr);

  // التحكم في لوحة تخصيص مدد التايمر والبريك
  isTimerSettingsOpen = signal<boolean>(false);
  editFocusMins = 25;
  editShortBreakMins = 5;
  editLongBreakMins = 15;

  // بيانات إضافة مهمة جديدة
  newTaskTitle = '';
  newTaskSlot: PrayerSlot = 'fajr';
  newTaskPriority: TaskPriority = 'medium';
  newTaskAlarmType: AlarmType = 'none';
  newTaskAlarmTime = '09:00';

  readonly prayerSections: { key: PrayerSlot; label: string; icon: string }[] = [
    { key: 'fajr', label: 'بعد الفجر', icon: '🌅' },
    { key: 'dhuhr', label: 'بعد الظهر', icon: '☀️' },
    { key: 'asr', label: 'بعد العصر', icon: '🌤️' },
    { key: 'maghrib', label: 'بعد المغرب', icon: '🌇' },
    { key: 'isha', label: 'بعد العشاء', icon: '🌙' }
  ];

  constructor() {
    effect(() => {
      const current = this.monthState.currentDate();
      const now = new Date();
      if (current.getFullYear() === now.getFullYear() && current.getMonth() === now.getMonth()) {
        const weekIndex = Math.ceil(now.getDate() / 7);
        this.selectedWeekNumber.set(weekIndex);
      } else {
        this.selectedWeekNumber.set(1);
      }
    }, { allowSignalWrites: true });
  }

  monthWeeks = computed<WeekGroup[]>(() => {
    const current = this.monthState.currentDate();
    const year = current.getFullYear();
    const month = current.getMonth();
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const dayNames = ['الأحد', 'الإثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة', 'السبت'];

    const weeks: WeekGroup[] = [];
    let currentWeek: WeekGroup = { weekNumber: 1, label: 'الأسبوع 1', days: [] };

    for (let day = 1; day <= daysInMonth; day++) {
      const dateObj = new Date(year, month, day);
      const dateStr = this.planner.formatDate(dateObj);

      currentWeek.days.push({
        dateStr,
        dayName: dayNames[dateObj.getDay()],
        dayNumber: day,
        isToday: dateStr === this.todayStr
      });

      if (currentWeek.days.length === 7 || day === daysInMonth) {
        weeks.push(currentWeek);
        currentWeek = {
          weekNumber: weeks.length + 1,
          label: `الأسبوع ${weeks.length + 1}`,
          days: []
        };
      }
    }

    return weeks;
  });

  currentWeekDays = computed(() => {
    const weeks = this.monthWeeks();
    return weeks.find(w => w.weekNumber === this.selectedWeekNumber())?.days || weeks[0]?.days || [];
  });

  selectedDateArabicLabel = computed(() => {
    const [y, m, d] = this.selectedDateStr().split('-').map(Number);
    const dateObj = new Date(y, m - 1, d);
    const dayNames = ['الأحد', 'الإثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة', 'السبت'];
    const monthNames = [
      'يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو',
      'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'
    ];
    return `${dayNames[dateObj.getDay()]}، ${d} ${monthNames[m - 1]} ${y}`;
  });

  selectedDayTasks = computed(() => {
    return this.planner.tasks().filter(t => t.date === this.selectedDateStr());
  });

  selectedDayProgress = computed(() => {
    const list = this.selectedDayTasks();
    if (list.length === 0) return 0;
    const completed = list.filter(t => t.completed).length;
    return Math.round((completed / list.length) * 100);
  });

  activeTask = computed(() => {
    const id = this.planner.activeTaskId();
    if (!id) return null;
    return this.planner.tasks().find(t => t.id === id) || null;
  });

  openTimerSettings(): void {
    this.editFocusMins = this.planner.focusMinutes();
    this.editShortBreakMins = this.planner.shortBreakMinutes();
    this.editLongBreakMins = this.planner.longBreakMinutes();
    this.isTimerSettingsOpen.set(!this.isTimerSettingsOpen());
  }

  saveTimerSettings(): void {
    this.planner.updateModeDurations(
      this.editFocusMins,
      this.editShortBreakMins,
      this.editLongBreakMins
    );
    this.isTimerSettingsOpen.set(false);
  }

  openDayModal(dateStr: string): void {
    this.selectedDateStr.set(dateStr);
    this.planner.ensureCoreHabitsForDate(dateStr);
    this.isDayModalOpen.set(true);
  }

  closeDayModal(): void {
    this.isDayModalOpen.set(false);
  }

  getTasksForSlot(slot: PrayerSlot): PlannerTask[] {
    const slotTasks = this.selectedDayTasks().filter(t => t.timeSlot === slot);
    const custom = slotTasks.filter(t => !t.isCoreHabit);
    const core = slotTasks.filter(t => t.isCoreHabit);
    return [...core, ...custom];
  }

  getTasksForDay(dateStr: string): PlannerTask[] {
    return this.planner.tasks().filter(t => t.date === dateStr);
  }

  getDayProgress(dateStr: string): number {
    const list = this.getTasksForDay(dateStr);
    if (list.length === 0) return 0;
    const completed = list.filter(t => t.completed).length;
    return Math.round((completed / list.length) * 100);
  }

  createTask(): void {
    if (!this.newTaskTitle.trim()) return;

    this.planner.addTask(
      this.newTaskTitle,
      this.selectedDateStr(),
      this.newTaskSlot,
      this.newTaskPriority,
      {
        type: this.newTaskAlarmType,
        time: this.newTaskAlarmType !== 'none' ? this.newTaskAlarmTime : undefined,
        isAcknowledged: false,
        snoozeCount: 0
      }
    );

    this.newTaskTitle = '';
  }
}
```


---

## القسم 5: الخدمات البرمجية وإدارة الحالة (Core Services & State)

### 25. `ai-assistant.service.ts`
- **المسار:** `src/app/Services/ai-assistant.service.ts`
- **الوظيفة:** خدمة المساعد الذكي الصوتي والنصي؛ تحول الكلام العربي بالعامية المصرية إلى مهام ومواعيد ومصاريف عبر Web Speech API و Gemini 2.5 Flash Structured JSON Schema، وتنفذها تلقائياً في خدمات التطبيق.

```typescript
import { Injectable, inject, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { firstValueFrom } from 'rxjs';
import { environment } from '../../environments/environment';
import { AiParsedResponse, PrayerSlot } from '../Models/ai-assistant';
import { WeeklyPlannerService } from './weekly-planner.service';
import { MonthStateService } from './month-state.service';

@Injectable({
    providedIn: 'root',
})
export class AiAssistantService {
    private http = inject(HttpClient);
    private weeklyService = inject(WeeklyPlannerService);
    private monthState = inject(MonthStateService);

    // Signals لحالة الصوت والمعالجة
    isListening = signal<boolean>(false);
    isProcessing = signal<boolean>(false);
    transcript = signal<string>('');
    errorMessage = signal<string | null>(null);

    private recognition: any = null;
    private readonly geminiUrl =
        `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${environment.geminiApiKey}`;

    constructor() {
        this.initSpeechRecognition();
    }

    // ==================== 1. تهيئة الميكروفون (Web Speech API) ====================
    private initSpeechRecognition(): void {
        const SpeechRecognition =
            (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;

        if (!SpeechRecognition) return;

        this.recognition = new SpeechRecognition();
        this.recognition.lang = 'ar-EG';
        this.recognition.interimResults = true;
        this.recognition.continuous = false;

        this.recognition.onstart = () => {
            this.isListening.set(true);
            this.errorMessage.set(null);
        };

        this.recognition.onresult = (event: any) => {
            let text = '';
            for (let i = event.resultIndex; i < event.results.length; i++) {
                text += event.results[i][0].transcript;
            }
            this.transcript.set(text);
        };

        this.recognition.onerror = () => {
            this.isListening.set(false);
            this.errorMessage.set('حصلت مشكلة في الميكروفون، تأكدي من السماح بالوصول للصوت.');
        };

        this.recognition.onend = () => {
            this.isListening.set(false);
        };
    }

    toggleVoiceInput(): void {
        if (!this.recognition) {
            this.errorMessage.set('المتصفح ده مش بيدعم الإدخال الصوتي، جربي Chrome أو Safari.');
            return;
        }
        if (this.isListening()) {
            this.recognition.stop();
        } else {
            this.transcript.set('');
            this.recognition.start();
        }
    }

    // ==================== 2. تحليل الجملة عبر Gemini Structured Outputs ====================
    async processUserCommand(userText: string): Promise<AiParsedResponse | null> {
        if (!userText.trim()) return null;

        this.isProcessing.set(true);
        this.errorMessage.set(null);

        const today = new Date();
        const todayIso = this.weeklyService.formatDate(today);
        const dayName = today.toLocaleDateString('ar-EG', { weekday: 'long' });

        const systemPrompt = `
أنت المساعد الذكي لتطبيق "سكينة" (Sakeena Life Planner) لتنظيم الحياة والميزانية.
تاريخ اليوم هو: ${todayIso} (${dayName}).
مهمتك تحليل كلام المستخدمة بالعامية المصرية واستخراج أي مهام يومية أو مواعيد شهرية أو مصاريف بدقة.

قواعد الاستخراج:
1. dailyTasks: أي مهمة مذاكرة، شغل، رياضة، أو مشوار يومي:
   - date: بصيغة YYYY-MM-DD (احسبي "بكرة" أو اسم اليوم بناءً على تاريخ النهاردة).
   - prayerSlot: اختاري أقرب وقت من ('fajr' | 'dhuhr' | 'asr' | 'maghrib' | 'isha'). مثلاً "الصبح بدري" -> 'fajr'، "الضهر" -> 'dhuhr'، "بعد العصر" -> 'asr'، "المغرب" -> 'maghrib'، "بالليل/العشاء" -> 'isha' (ولو مش محدد خليها 'fajr').
   - priority: ('high' | 'medium' | 'low') والافتراضي 'medium'.
2. monthlyEvents: المواعيد الكبيرة أو المناسبات المرتبطة بالتقويم الشهري (امتحان، فرح، كشف، تسليم مشروع).
3. expenses: أي مبلغ اتصرف:
   - category: 'needs' للأساسيات (فواتير، أكل أساسي، مواصلات، علاج) أو 'wants' للكماليات والرفاهية (قهوة، خروجة، لبس، حلويات).
4. replyMessage: رد مختصر وودود بالعامية المصرية يوضح إيه اللي اتنفذ بالظبط.
`;

        const requestBody = {
            systemInstruction: { parts: [{ text: systemPrompt }] },
            contents: [{ role: 'user', parts: [{ text: userText }] }],
            generationConfig: {
                temperature: 0.2,
                responseMimeType: 'application/json',
                responseSchema: {
                    type: 'OBJECT',
                    properties: {
                        replyMessage: { type: 'STRING' },
                        dailyTasks: {
                            type: 'ARRAY',
                            items: {
                                type: 'OBJECT',
                                properties: {
                                    title: { type: 'STRING' },
                                    date: { type: 'STRING' },
                                    prayerSlot: {
                                        type: 'STRING',
                                        enum: ['fajr', 'dhuhr', 'asr', 'maghrib', 'isha']
                                    },
                                    priority: { type: 'STRING', enum: ['high', 'medium', 'low'] }
                                },
                                required: ['title', 'date', 'prayerSlot', 'priority']
                            }
                        },
                        monthlyEvents: {
                            type: 'ARRAY',
                            items: {
                                type: 'OBJECT',
                                properties: {
                                    title: { type: 'STRING' },
                                    date: { type: 'STRING' },
                                    note: { type: 'STRING' }
                                },
                                required: ['title', 'date']
                            }
                        },
                        expenses: {
                            type: 'ARRAY',
                            items: {
                                type: 'OBJECT',
                                properties: {
                                    title: { type: 'STRING' },
                                    amount: { type: 'NUMBER' },
                                    category: { type: 'STRING', enum: ['needs', 'wants'] },
                                    date: { type: 'STRING' }
                                },
                                required: ['title', 'amount', 'category', 'date']
                            }
                        }
                    },
                    required: ['replyMessage', 'dailyTasks', 'monthlyEvents', 'expenses']
                }
            }
        };

        try {
            const res: any = await firstValueFrom(this.http.post(this.geminiUrl, requestBody));
            const rawJson = res?.candidates?.[0]?.content?.parts?.[0]?.text;
            if (!rawJson) throw new Error('Empty AI response');

            const parsed: AiParsedResponse = JSON.parse(rawJson);
            await this.executeActions(parsed);
            return parsed;
        } catch (err) {
            this.errorMessage.set('مقدرتش أفهم الطلب دلوقتي، تأكدي من الإنترنت وجربي تاني.');
            console.error('AI Assistant Error:', err);
            return null;
        } finally {
            this.isProcessing.set(false);
        }
    }

    // ==================== 3. تنفيذ الأوامر في خدمات التطبيق ====================
    private async executeActions(data: AiParsedResponse): Promise<void> {
        // 1. إضافة المهام اليومية في WeeklyPlannerService (ومزامنتها تلقائياً مع Firestore)
        for (const task of data.dailyTasks) {
            const targetMonthKey = task.date.slice(0, 7); // YYYY-MM
            if (this.monthState.currentMonthKey() !== targetMonthKey) {
                this.monthState.setDate(new Date(task.date));
            }

            const validSlot = (task.prayerSlot === 'general' ? 'fajr' : task.prayerSlot) as Exclude<PrayerSlot, 'general'>;
            this.weeklyService.addTask(task.title, task.date, validSlot, task.priority);
        }

        // 2. مواعيد الشهر
        for (const event of data.monthlyEvents) {
            console.log('Monthly Event ready to sync:', event);
        }

        // 3. المصاريف
        for (const expense of data.expenses) {
            console.log('Expense ready to sync:', expense);
        }
    }
}
```

---

### 26. `auth.service.ts`
- **المسار:** `src/app/Services/auth.service.ts`
- **الوظيفة:** إدارة المصادقة والمزامنة اللحظية لحساب المستخدمة من Firebase.

```typescript
import { Injectable, inject, signal, computed } from '@angular/core';
import {
    Auth,
    GoogleAuthProvider,
    OAuthProvider,
    signInWithPopup,
    signOut,
    user,
    User
} from '@angular/fire/auth';
import { Firestore, doc, setDoc, getDoc } from '@angular/fire/firestore';
import { toSignal } from '@angular/core/rxjs-interop';

export interface PlannerUser {
    uid: string;
    displayName: string;
    email: string;
    photoURL: string | null;
    createdAt?: string;
}

@Injectable({
    providedIn: 'root'
})
export class AuthService {
    private auth = inject(Auth);
    private firestore = inject(Firestore);

    // مراقبة حالة المستخدم لحظياً من Firebase وتحويلها لـ Signal
    private firebaseUser = toSignal(user(this.auth), { initialValue: null });

    // Signal مخصصة لبيانات المستخدمة في التطبيق
    currentUser = computed<PlannerUser | null>(() => {
        const fbUser = this.firebaseUser();
        if (!fbUser) return null;
        return {
            uid: fbUser.uid,
            displayName: fbUser.displayName || 'مستخدمة سكينة',
            email: fbUser.email || '',
            photoURL: fbUser.photoURL
        };
    });

    isLoggedIn = computed(() => this.currentUser() !== null);
    isLoading = signal<boolean>(false);

    async loginWithGoogle(): Promise<void> {
        this.isLoading.set(true);
        try {
            const provider = new GoogleAuthProvider();
            const credential = await signInWithPopup(this.auth, provider);
            await this.syncUserProfile(credential.user);
        } finally {
            this.isLoading.set(false);
        }
    }

    async loginWithApple(): Promise<void> {
        this.isLoading.set(true);
        try {
            const provider = new OAuthProvider('apple.com');
            provider.addScope('email');
            provider.addScope('name');
            const credential = await signInWithPopup(this.auth, provider);
            await this.syncUserProfile(credential.user);
        } finally {
            this.isLoading.set(false);
        }
    }

    async logout(): Promise<void> {
        await signOut(this.auth);
    }

    // إنشاء أو تحديث بروفايل المستخدمة في Firestore تحت users/{uid}
    private async syncUserProfile(fbUser: User): Promise<void> {
        const userRef = doc(this.firestore, `users/${fbUser.uid}`);
        const snapshot = await getDoc(userRef);

        const userData: PlannerUser = {
            uid: fbUser.uid,
            displayName: fbUser.displayName || 'مستخدمة سكينة',
            email: fbUser.email || '',
            photoURL: fbUser.photoURL,
            ...(snapshot.exists() ? {} : { createdAt: new Date().toISOString() })
        };

        await setDoc(userRef, userData, { merge: true });
    }
}
```

---

### 27. `month-state.service.ts`
- **المسار:** `src/app/Services/month-state.service.ts`
- **الوظيفة:** الحالة المركزية الوحيدة للتقويم والشهر المختار عبر التطبيق.

```typescript
import { Injectable, signal, computed, effect } from '@angular/core';

@Injectable({
    providedIn: 'root'
})
export class MonthStateService {
    private readonly MONTH_STORAGE_KEY = 'sakeena_selected_month';

    // قراءة آخر شهر كان محفوظ، ولو مفيش بنبدأ بتاريخ النهاردة
    private currentDateSignal = signal<Date>(this.getInitialDate());

    // إتاحة قراءة التاريخ فقط خارج السيرفيس
    readonly currentDate = this.currentDateSignal.asReadonly();

    // مفتاح الشهر بصيغة YYYY-MM
    readonly currentMonthKey = computed(() => {
        const d = this.currentDateSignal();
        const year = d.getFullYear();
        const month = String(d.getMonth() + 1).padStart(2, '0');
        return `${year}-${month}`;
    });

    // تسمية الشهر والسنة بالعربي
    readonly currentMonthLabel = computed(() => {
        const d = this.currentDateSignal();
        const monthNames = [
            'يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو',
            'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'
        ];
        return `${monthNames[d.getMonth()]} ${d.getFullYear()}`;
    });

    constructor() {
        // الـ effect هنا داخل الـ constructor عشان الـ Injection Context
        // بيحفظ التاريخ المختار تلقائياً أول ما الـ Signal تتغير
        effect(() => {
            localStorage.setItem(this.MONTH_STORAGE_KEY, this.currentDateSignal().toISOString());
        });
    }

    // التنقل للشهر السابق
    prevMonth(): void {
        const current = this.currentDateSignal();
        this.currentDateSignal.set(new Date(current.getFullYear(), current.getMonth() - 1, 1));
    }

    // التنقل للشهر القادم
    nextMonth(): void {
        const current = this.currentDateSignal();
        this.currentDateSignal.set(new Date(current.getFullYear(), current.getMonth() + 1, 1));
    }

    // ضبط تاريخ محدد
    setDate(date: Date): void {
        this.currentDateSignal.set(new Date(date.getFullYear(), date.getMonth(), 1));
    }

    // استرجاع التاريخ المحفوظ من LocalStorage
    private getInitialDate(): Date {
        const saved = localStorage.getItem(this.MONTH_STORAGE_KEY);
        if (saved) {
            const parsed = new Date(saved);
            if (!isNaN(parsed.getTime())) {
                return parsed;
            }
        }
        return new Date();
    }
}
```

---

### 28. `planner-cloud.service.ts`
- **المسار:** `src/app/Services/planner-cloud.service.ts`
- **الوظيفة:** محرك المزامنة السحابية العام الذي يربط أي Signal بـ Firestore لحظياً مع دعم العمل دون إنترنت والترحيل التلقائي.

```typescript
import { Injectable, inject, signal, effect, Signal, WritableSignal } from '@angular/core';
import {
    Firestore,
    doc,
    setDoc,
    getDoc,
    onSnapshot,
    Unsubscribe
} from '@angular/fire/firestore';
import { AuthService } from './auth.service';

export interface SyncedStateOptions<T> {
    /** المسار النسبي تحت users/{uid} (مثلاً: 'planner/yearlyGoals' أو 'habits/2026-11') */
    cloudPath: Signal<string>;
    /** مفتاح الـ localStorage المقابل (مثلاً: 'sakina_goals' أو 'monthly_planner_2026-11') */
    localStorageKey: Signal<string>;
    /** القيمة الافتراضية في حال عدم وجود بيانات */
    defaultValue: () => T;
    /** دالة اختيارية لتحويل/نقل البيانات القديمة من localStorage قبل رفعها للسحابة */
    legacyMigrator?: () => T | null;
}

@Injectable({
    providedIn: 'root',
})
export class PlannerCloudService {
    private firestore = inject(Firestore);
    private authService = inject(AuthService);

    /**
     * تنشئ Signal متزامنة لحظياً بين LocalStorage و Cloud Firestore
     * مع دعم Offline-first والـ Auto-Migration التلقائي عند أول تسجيل دخول
     */
    createSyncedState<T>(options: SyncedStateOptions<T>): {
        data: WritableSignal<T>;
        save: (newValue?: T) => Promise<void>;
    } {
        const initialLocal = this.readLocal<T>(options.localStorageKey(), options.defaultValue);
        const dataSignal = signal<T>(initialLocal);

        let unsubscribe: Unsubscribe | null = null;
        let isSyncingFromCloud = false;

        const writeCloud = async (uid: string, path: string, value: T) => {
            try {
                const ref = doc(this.firestore, `users/${uid}/${path}`);
                await setDoc(
                    ref,
                    {
                        payload: value,
                        updatedAt: new Date().toISOString(),
                    },
                    { merge: true }
                );
            } catch (err) {
                console.error(`خطأ أثناء الحفظ السحابي في ${path}:`, err);
            }
        };

        // مراقبة تغير المسار (مثل تغير الشهر) أو حالة تسجيل الدخول
        effect(() => {
            const path = options.cloudPath();
            const localKey = options.localStorageKey();
            const user = this.authService.currentUser();

            if (unsubscribe) {
                unsubscribe();
                unsubscribe = null;
            }

            // 1. قراءة فورية من LocalStorage (أو من الـ legacyMigrator لو أول مرة)
            let localData = this.readLocal<T>(localKey, options.defaultValue);
            const hasLocalKey = localStorage.getItem(localKey) !== null;

            if (!hasLocalKey && options.legacyMigrator) {
                const migrated = options.legacyMigrator();
                if (migrated !== null) {
                    localData = migrated;
                    localStorage.setItem(localKey, JSON.stringify(localData));
                }
            }

            dataSignal.set(localData);

            // 2. إذا لم تكن مسجلة دخول، نكتفي بالـ LocalStorage
            if (!user || !path) return;

            const docRef = doc(this.firestore, `users/${user.uid}/${path}`);

            // 3. الاستماع اللحظي + Auto-Migration للسحابة إذا كانت فارغة
            unsubscribe = onSnapshot(
                docRef,
                async (snapshot) => {
                    isSyncingFromCloud = true;
                    try {
                        if (snapshot.exists() && snapshot.data()?.['payload'] !== undefined) {
                            const cloudPayload = snapshot.data()['payload'] as T;
                            dataSignal.set(cloudPayload);
                            localStorage.setItem(localKey, JSON.stringify(cloudPayload));
                        } else {
                            // السحابة فاضية لهذا المسار -> ارفع البيانات المحلية الحالية تلقائياً (Auto-Migration)
                            const currentLocal = dataSignal();
                            await writeCloud(user.uid, path, currentLocal);
                        }
                    } finally {
                        setTimeout(() => {
                            isSyncingFromCloud = false;
                        }, 0);
                    }
                },
                (error) => {
                    console.error(`خطأ في المزامنة اللحظية (${path}):`, error);
                }
            );
        }, { allowSignalWrites: true });

        // دالة الحفظ اليدوية أو التلقائية عند أي تعديل من المستخدمة
        const save = async (newValue?: T): Promise<void> => {
            const valueToSave = newValue !== undefined ? newValue : dataSignal();
            if (newValue !== undefined) {
                dataSignal.set(newValue);
            }

            const localKey = options.localStorageKey();
            localStorage.setItem(localKey, JSON.stringify(valueToSave));

            if (isSyncingFromCloud) return;

            const user = this.authService.currentUser();
            const path = options.cloudPath();
            if (user && path) {
                await writeCloud(user.uid, path, valueToSave);
            }
        };

        return { data: dataSignal, save };
    }

    private readLocal<T>(key: string, fallback: () => T): T {
        if (!key) return fallback();
        const raw = localStorage.getItem(key);
        if (!raw) return fallback();
        try {
            return JSON.parse(raw) as T;
        } catch {
            return fallback();
        }
    }
}
```

---

### 29. `planner-user.service.ts`
- **المسار:** `src/app/Services/planner-user.service.ts`
- **الوظيفة:** إدارة اسم المستخدمة والنية والمزامنة مع الحساب السحابي.

```typescript
import { Injectable, signal, inject, effect } from '@angular/core';
import { Firestore, doc, setDoc, getDoc } from '@angular/fire/firestore';
import { AuthService } from './auth.service';

@Injectable({
  providedIn: 'root',
})
export class PlannerUser {
  private firestore = inject(Firestore);
  private authService = inject(AuthService);

  private initialName = localStorage.getItem('sakeena_user_name') || '';
  private initialIntention = localStorage.getItem('sakeena_user_intention') || '';

  // Signals لتحديث البيانات لحظياً في كل الـ components
  userName = signal<string>(this.initialName);
  userIntention = signal<string>(this.initialIntention);

  constructor() {
    // مراقبة حالة تسجيل الدخول لجلب البيانات من Firestore تلقائياً
    effect(() => {
      const user = this.authService.currentUser();
      if (user) {
        this.loadUserFromCloud(user.uid, user.displayName);
      }
    });
  }

  private async loadUserFromCloud(uid: string, fallbackName: string): Promise<void> {
    try {
      const userRef = doc(this.firestore, `users/${uid}`);
      const snapshot = await getDoc(userRef);

      if (snapshot.exists()) {
        const data = snapshot.data();
        const cloudName = data['plannerName'] || data['displayName'] || fallbackName;
        const cloudIntention = data['plannerIntention'] || '';

        if (cloudName) {
          this.userName.set(cloudName);
          localStorage.setItem('sakeena_user_name', cloudName);
        }
        if (cloudIntention) {
          this.userIntention.set(cloudIntention);
          localStorage.setItem('sakeena_user_intention', cloudIntention);
        }
      }
    } catch (error) {
      console.error('خطأ أثناء جلب بيانات المستخدمة من Firestore:', error);
    }
  }

  async saveUserData(name: string, intention: string): Promise<void> {
    const trimmedName = name.trim();
    const trimmedIntention = intention.trim();

    this.userName.set(trimmedName);
    this.userIntention.set(trimmedIntention);

    localStorage.setItem('sakeena_user_name', trimmedName);
    localStorage.setItem('sakeena_user_intention', trimmedIntention);

    // إذا كانت المستخدمة مسجلة دخول، نحفظ الاسم والنية في Firestore تحت حسابها
    const currentUser = this.authService.currentUser();
    if (currentUser) {
      try {
        const userRef = doc(this.firestore, `users/${currentUser.uid}`);
        await setDoc(
          userRef,
          {
            plannerName: trimmedName,
            plannerIntention: trimmedIntention,
            updatedAt: new Date().toISOString(),
          },
          { merge: true }
        );
      } catch (error) {
        console.error('خطأ أثناء حفظ البيانات في Firestore:', error);
      }
    }
  }
}
```

---

### 30. `weekly-planner.service.ts`
- **المسار:** `src/app/Services/weekly-planner.service.ts`
- **الوظيفة:** إدارة المهام المجدولة بالصلوات الخمس، توليد الأوراد الثابتة، مؤقت البومودورو، ومحرك التوليد الصوتي الداخلي (Web Audio API) للمطر والأجراس، مع المزامنة اللحظية السحابية عبر `onSnapshot` و `writeBatch`.

```typescript
import { Injectable, signal, computed, effect, inject, OnDestroy } from '@angular/core';
import { PlannerTask, TaskPriority, TaskAlarmConfig, PrayerSlot } from '../Models/weekly-planner';
import { MonthStateService } from './month-state.service';
import { AuthService } from './auth.service';
import { Title } from '@angular/platform-browser';
import {
    Firestore,
    doc,
    setDoc,
    getDoc,
    onSnapshot,
    writeBatch,
    Unsubscribe
} from '@angular/fire/firestore';

export type AmbientSoundType = 'none' | 'rain' | 'brownNoise';

@Injectable({
    providedIn: 'root'
})
export class WeeklyPlannerService implements OnDestroy {
    private titleService = inject(Title);
    private monthState = inject(MonthStateService);
    private authService = inject(AuthService);
    private firestore = inject(Firestore);

    private readonly STORAGE_PREFIX = 'sakeena_planner_v2_';
    private readonly MIGRATION_FLAG_PREFIX = 'sakeena_tasks_migrated_';

    // متغيرات التحكم في المزامنة السحابية ومنع التكرار اللانهائي
    private unsubscribeSnapshot: Unsubscribe | null = null;
    private isSyncingFromCloud = false;
    private migrationDoneForUid: string | null = null;

    // ==================== 1. جزء المهام والتخطيط ====================
    private tasksSignal = signal<PlannerTask[]>([]);
    readonly tasks = this.tasksSignal.asReadonly();

    // ==================== 2. جزء مؤقت البومودورو والصوت ====================
    private intervalId: any = null;
    private audioCtx: AudioContext | null = null;
    private ambientSourceNode: AudioNode | null = null;
    private ambientGainNode: GainNode | null = null;

    readonly timerMode = signal<'focus' | 'shortBreak' | 'longBreak'>('focus');
    readonly ambientSound = signal<AmbientSoundType>('rain');

    readonly focusMinutes = signal<number>(25);
    readonly shortBreakMinutes = signal<number>(5);
    readonly longBreakMinutes = signal<number>(15);

    readonly selectedDurationMinutes = computed(() => {
        const mode = this.timerMode();
        if (mode === 'focus') return this.focusMinutes();
        if (mode === 'shortBreak') return this.shortBreakMinutes();
        return this.longBreakMinutes();
    });

    readonly remainingSeconds = signal<number>(25 * 60);
    readonly isRunning = signal<boolean>(false);
    readonly activeTaskId = signal<string | null>(null);

    readonly progressPercent = computed(() => {
        const total = this.selectedDurationMinutes() * 60;
        if (total <= 0) return 0;
        const elapsed = total - this.remainingSeconds();
        return Math.min(100, Math.max(0, (elapsed / total) * 100));
    });

    readonly circleCircumference = 691.15;
    readonly strokeDashoffset = computed(() => {
        return this.circleCircumference - (this.progressPercent() / 100) * this.circleCircumference;
    });

    readonly formattedTime = computed(() => {
        const total = this.remainingSeconds();
        const hours = Math.floor(total / 3600);
        const mins = Math.floor((total % 3600) / 60);
        const secs = total % 60;

        if (hours > 0) {
            return `${String(hours).padStart(2, '0')}:${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
        }
        return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
    });

    readonly formattedDurationLabel = computed(() => {
        const totalMins = this.selectedDurationMinutes();
        const h = Math.floor(totalMins / 60);
        const m = totalMins % 60;
        if (h === 0) return `${m} دقيقة`;
        if (m === 0) return h === 1 ? 'ساعة واحدة' : `${h} ساعات`;
        const hText = h === 1 ? 'ساعة' : h === 2 ? 'ساعتين' : `${h} ساعات`;
        return `${hText} و ${m} دقيقة`;
    });

    constructor() {
        // 1. مراقبة الشهر الحالي والمستخدمة: تحميل من Firestore أو LocalStorage
        effect(() => {
            const monthKey = this.monthState.currentMonthKey();
            const user = this.authService.currentUser();

            this.cleanupCloudListener();

            if (user) {
                this.initCloudSyncForMonth(user.uid, monthKey);
            } else {
                this.loadTasksFromStorage(monthKey);
            }
        }, { allowSignalWrites: true });

        // 2. حفظ التغييرات تلقائياً (محلياً + سحابياً إذا كانت مسجلة دخول)
        effect(() => {
            const monthKey = this.monthState.currentMonthKey();
            const currentTasks = this.tasksSignal();
            const user = this.authService.currentUser();

            // تحديث الكاش المحلي دائماً لسرعة الفتح
            localStorage.setItem(`${this.STORAGE_PREFIX}${monthKey}`, JSON.stringify(currentTasks));

            // إذا التغيير جاي من السحابة نفسها، منرجعش نكتبه تاني في Firestore
            if (this.isSyncingFromCloud) return;

            if (user) {
                this.saveTasksToCloud(user.uid, monthKey, currentTasks);
            }
        });

        // 3. تحديث عنوان التاب تلقائياً طول ما التايمر شغال
        effect(() => {
            if (this.isRunning()) {
                const modeIcon = this.timerMode() === 'focus' ? '🌿' : '☕';
                this.titleService.setTitle(`${modeIcon} ${this.formattedTime()} | سكينة`);
            } else {
                this.titleService.setTitle('Sakeena | سكينة');
            }
        });
    }

    // ==================== دوال المزامنة السحابية والـ Auto-Migration ====================

    private async initCloudSyncForMonth(uid: string, monthKey: string): Promise<void> {
        // تحميل فوري من الكاش المحلي عشان الشاشة متبقاش فاضية لحظة انتظار الشبكة
        this.loadTasksFromStorage(monthKey);

        // تشغيل النقل التلقائي للبيانات القديمة مرة واحدة عند تسجيل الدخول
        if (this.migrationDoneForUid !== uid) {
            this.migrationDoneForUid = uid;
            await this.migrateLocalTasksIfNeeded(uid);
        }

        // الاستماع اللحظي لتغييرات هذا الشهر في Firestore
        const monthDocRef = doc(this.firestore, `users/${uid}/weeklyTasks/${monthKey}`);
        this.unsubscribeSnapshot = onSnapshot(
            monthDocRef,
            (snapshot) => {
                this.isSyncingFromCloud = true;
                try {
                    if (snapshot.exists()) {
                        const data = snapshot.data();
                        const cloudTasks: PlannerTask[] = Array.isArray(data['tasks']) ? data['tasks'] : [];
                        this.tasksSignal.set(cloudTasks);
                        localStorage.setItem(`${this.STORAGE_PREFIX}${monthKey}`, JSON.stringify(cloudTasks));
                    } else {
                        // لو الشهر ده لسه ملوش داتا في السحابة، نرفع الداتا المحلية الحالية إن وجدت
                        const localTasks = this.tasksSignal();
                        if (localTasks.length > 0) {
                            this.saveTasksToCloud(uid, monthKey, localTasks);
                        }
                    }
                } finally {
                    setTimeout(() => {
                        this.isSyncingFromCloud = false;
                    }, 0);
                }
            },
            (error) => {
                console.error('خطأ في المزامنة اللحظية للمهام:', error);
            }
        );
    }

    private async migrateLocalTasksIfNeeded(uid: string): Promise<void> {
        const flagKey = `${this.MIGRATION_FLAG_PREFIX}${uid}`;
        if (localStorage.getItem(flagKey) === 'true') return;

        try {
            const batch = writeBatch(this.firestore);
            let hasDataToMigrate = false;

            // البحث عن كل مفاتيح الشهور المخزنة في localStorage
            for (let i = 0; i < localStorage.length; i++) {
                const key = localStorage.key(i);
                if (key && key.startsWith(this.STORAGE_PREFIX)) {
                    const monthKey = key.replace(this.STORAGE_PREFIX, '');
                    const raw = localStorage.getItem(key);
                    if (!raw) continue;

                    try {
                        const parsedTasks: PlannerTask[] = JSON.parse(raw);
                        if (Array.isArray(parsedTasks) && parsedTasks.length > 0) {
                            const targetDocRef = doc(this.firestore, `users/${uid}/weeklyTasks/${monthKey}`);
                            const existingSnap = await getDoc(targetDocRef);

                            // نرفع البيانات المحلية فقط إذا كان المستند في السحابة فارغاً أو غير موجود
                            if (!existingSnap.exists() || !(existingSnap.data()?.['tasks']?.length)) {
                                batch.set(
                                    targetDocRef,
                                    {
                                        monthKey,
                                        tasks: parsedTasks,
                                        updatedAt: new Date().toISOString()
                                    },
                                    { merge: true }
                                );
                                hasDataToMigrate = true;
                            }
                        }
                    } catch {
                        // تجاهل أي مفتاح بياناته تالفة
                    }
                }
            }

            if (hasDataToMigrate) {
                await batch.commit();
            }

            localStorage.setItem(flagKey, 'true');
        } catch (error) {
            console.error('فشل نقل المهام المحلية إلى Firestore:', error);
        }
    }

    private async saveTasksToCloud(uid: string, monthKey: string, tasks: PlannerTask[]): Promise<void> {
        try {
            const monthDocRef = doc(this.firestore, `users/${uid}/weeklyTasks/${monthKey}`);
            await setDoc(
                monthDocRef,
                {
                    monthKey,
                    tasks,
                    updatedAt: new Date().toISOString()
                },
                { merge: true }
            );
        } catch (error) {
            console.error('خطأ أثناء حفظ المهام في Firestore:', error);
        }
    }

    private cleanupCloudListener(): void {
        if (this.unsubscribeSnapshot) {
            this.unsubscribeSnapshot();
            this.unsubscribeSnapshot = null;
        }
    }

    private loadTasksFromStorage(monthKey: string): void {
        const raw = localStorage.getItem(`${this.STORAGE_PREFIX}${monthKey}`);
        if (raw) {
            try {
                this.tasksSignal.set(JSON.parse(raw));
            } catch {
                this.tasksSignal.set([]);
            }
        } else {
            this.tasksSignal.set([]);
        }
    }

    // ==================== إدارة المهام اليومية والأوراد ====================

    ensureCoreHabitsForDate(dateStr: string): void {
        const existingForDate = this.tasksSignal().filter(t => t.date === dateStr && t.isCoreHabit);
        if (existingForDate.length > 0) return;

        const coreTemplates: { slot: PrayerSlot; title: string }[] = [
            { slot: 'fajr', title: 'صلاة الفجر' },
            { slot: 'fajr', title: 'أذكار الصباح + الورد الثابت' },
            { slot: 'dhuhr', title: 'صلاة الظهر' },
            { slot: 'dhuhr', title: 'قراءة ورد السورة' },
            { slot: 'asr', title: 'صلاة العصر' },
            { slot: 'asr', title: 'أذكار المساء' },
            { slot: 'maghrib', title: 'صلاة المغرب' },
            { slot: 'maghrib', title: 'ورد المراجعة / التفسير' },
            { slot: 'isha', title: 'صلاة العشاء والوتر' },
            { slot: 'isha', title: 'ورد السورة الثابت قبل النوم' }
        ];

        const newHabits: PlannerTask[] = coreTemplates.map((item, idx) => ({
            id: `core_${dateStr}_${item.slot}_${idx}`,
            title: item.title,
            date: dateStr,
            timeSlot: item.slot,
            isCoreHabit: true,
            completed: false,
            priority: 'high',
            pomodoroSessionsCompleted: 0,
            alarm: { type: 'none' },
            createdAt: Date.now() + idx
        }));

        this.tasksSignal.update(tasks => [...tasks, ...newHabits]);
    }

    addTask(
        title: string,
        date: string,
        timeSlot: PrayerSlot = 'fajr',
        priority: TaskPriority = 'medium',
        alarm: TaskAlarmConfig = { type: 'none' }
    ): void {
        const newTask: PlannerTask = {
            id: crypto.randomUUID(),
            title: title.trim(),
            date,
            timeSlot,
            isCoreHabit: false,
            completed: false,
            priority,
            pomodoroSessionsCompleted: 0,
            alarm,
            createdAt: Date.now()
        };

        this.tasksSignal.update(tasks => [...tasks, newTask]);
    }

    toggleTaskCompletion(taskId: string): void {
        let isNowCompleted = false;

        this.tasksSignal.update(tasks =>
            tasks.map(task => {
                if (task.id === taskId) {
                    isNowCompleted = !task.completed;
                    return { ...task, completed: isNowCompleted };
                }
                return task;
            })
        );

        if (isNowCompleted && this.activeTaskId() === taskId) {
            this.activeTaskId.set(null);
            this.resetTimer();
        }
    }

    deleteTask(taskId: string): void {
        this.tasksSignal.update(tasks => tasks.filter(task => task.id !== taskId));

        if (this.activeTaskId() === taskId) {
            this.activeTaskId.set(null);
            this.resetTimer();
        }
    }

    incrementPomodoroSession(taskId: string): void {
        this.tasksSignal.update(tasks =>
            tasks.map(task =>
                task.id === taskId
                    ? { ...task, pomodoroSessionsCompleted: task.pomodoroSessionsCompleted + 1 }
                    : task
            )
        );
    }

    formatDate(date: Date): string {
        const year = date.getFullYear();
        const month = String(date.getMonth() + 1).padStart(2, '0');
        const day = String(date.getDate()).padStart(2, '0');
        return `${year}-${month}-${day}`;
    }

    // ==================== دوال البومودورو والصوت ====================

    switchTimerMode(mode: 'focus' | 'shortBreak' | 'longBreak'): void {
        this.pauseTimer();
        this.timerMode.set(mode);
        this.remainingSeconds.set(this.selectedDurationMinutes() * 60);
    }

    updateModeDurations(focus: number, shortBreak: number, longBreak: number): void {
        if (focus > 0) this.focusMinutes.set(focus);
        if (shortBreak > 0) this.shortBreakMinutes.set(shortBreak);
        if (longBreak > 0) this.longBreakMinutes.set(longBreak);

        this.pauseTimer();
        this.remainingSeconds.set(this.selectedDurationMinutes() * 60);
    }

    setDuration(minutes: number): void {
        if (minutes <= 0) return;
        const mode = this.timerMode();
        if (mode === 'focus') this.focusMinutes.set(minutes);
        else if (mode === 'shortBreak') this.shortBreakMinutes.set(minutes);
        else this.longBreakMinutes.set(minutes);

        this.pauseTimer();
        this.remainingSeconds.set(minutes * 60);
    }

    selectTaskForTimer(taskId: string | null): void {
        this.activeTaskId.set(taskId);
        if (taskId) {
            this.switchTimerMode('focus');
            this.startTimer();
        }
    }

    cycleAmbientSound(): void {
        const order: AmbientSoundType[] = ['rain', 'brownNoise', 'none'];
        const next = order[(order.indexOf(this.ambientSound()) + 1) % order.length];
        this.ambientSound.set(next);

        if (this.isRunning()) {
            this.stopAmbientSound();
            if (next !== 'none') {
                this.startAmbientSound();
            }
        }
    }

    startTimer(): void {
        if (this.isRunning()) return;

        this.unlockAudio();

        if (this.remainingSeconds() <= 0) {
            this.resetTimer();
        }

        this.isRunning.set(true);

        if (this.ambientSound() !== 'none') {
            this.startAmbientSound();
        }

        this.intervalId = setInterval(() => {
            const current = this.remainingSeconds();
            if (current > 1) {
                this.remainingSeconds.set(current - 1);
            } else {
                this.completeSession();
            }
        }, 1000);
    }

    pauseTimer(): void {
        this.isRunning.set(false);
        this.stopAmbientSound();
        if (this.intervalId) {
            clearInterval(this.intervalId);
            this.intervalId = null;
        }
    }

    resetTimer(): void {
        this.pauseTimer();
        this.remainingSeconds.set(this.selectedDurationMinutes() * 60);
    }

    private completeSession(): void {
        this.pauseTimer();
        this.remainingSeconds.set(0);
        this.playBellSound();

        if (this.timerMode() === 'focus') {
            const taskId = this.activeTaskId();
            if (taskId) {
                this.incrementPomodoroSession(taskId);
            }
        }
    }

    private unlockAudio(): void {
        try {
            if (!this.audioCtx) {
                const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
                this.audioCtx = new AudioContextClass();
            }
            if (this.audioCtx.state === 'suspended') {
                this.audioCtx.resume();
            }
        } catch (e) {
            console.warn('AudioContext init failed:', e);
        }
    }

    private startAmbientSound(): void {
        try {
            this.unlockAudio();
            if (!this.audioCtx || this.ambientSound() === 'none') return;
            this.stopAmbientSound();

            const ctx = this.audioCtx;
            const bufferSize = ctx.sampleRate * 4;
            const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
            const data = buffer.getChannelData(0);

            let lastOut = 0.0;
            for (let i = 0; i < bufferSize; i++) {
                const white = Math.random() * 2 - 1;
                data[i] = (lastOut + 0.02 * white) / 1.02;
                lastOut = data[i];
                data[i] *= 2.5;
            }

            const noiseSource = ctx.createBufferSource();
            noiseSource.buffer = buffer;
            noiseSource.loop = true;

            const filter = ctx.createBiquadFilter();
            if (this.ambientSound() === 'rain') {
                filter.type = 'bandpass';
                filter.frequency.value = 600;
                filter.Q.value = 0.7;
            } else {
                filter.type = 'lowpass';
                filter.frequency.value = 280;
            }

            const gain = ctx.createGain();
            gain.gain.setValueAtTime(0.001, ctx.currentTime);
            gain.gain.linearRampToValueAtTime(0.18, ctx.currentTime + 1.2);

            noiseSource.connect(filter);
            filter.connect(gain);
            gain.connect(ctx.destination);

            noiseSource.start();
            this.ambientSourceNode = noiseSource;
            this.ambientGainNode = gain;
        } catch (e) {
            console.warn('Ambient sound failed:', e);
        }
    }

    private stopAmbientSound(): void {
        try {
            if (this.ambientSourceNode) {
                (this.ambientSourceNode as AudioBufferSourceNode).stop();
                this.ambientSourceNode.disconnect();
                this.ambientSourceNode = null;
            }
            if (this.ambientGainNode) {
                this.ambientGainNode.disconnect();
                this.ambientGainNode = null;
            }
        } catch {
            // تجاهل
        }
    }

    playBellSound(): void {
        try {
            this.unlockAudio();
            if (!this.audioCtx) return;

            const ctx = this.audioCtx;
            const now = ctx.currentTime;

            const bellStrikes = [
                { delay: 0, freq: 528, duration: 2.4, volume: 0.25 },
                { delay: 0, freq: 1056, duration: 1.5, volume: 0.07 },
                { delay: 0.9, freq: 660, duration: 2.8, volume: 0.22 },
                { delay: 0.9, freq: 1320, duration: 1.6, volume: 0.06 }
            ];

            bellStrikes.forEach(item => {
                const osc = ctx.createOscillator();
                const gain = ctx.createGain();

                osc.type = 'sine';
                osc.frequency.setValueAtTime(item.freq, now + item.delay);

                gain.gain.setValueAtTime(0.0001, now + item.delay);
                gain.gain.linearRampToValueAtTime(item.volume, now + item.delay + 0.02);
                gain.gain.exponentialRampToValueAtTime(0.0001, now + item.delay + item.duration);

                osc.connect(gain);
                gain.connect(ctx.destination);

                osc.start(now + item.delay);
                osc.stop(now + item.delay + item.duration);
            });
        } catch (e) {
            console.warn('Bell sound blocked:', e);
        }
    }

    ngOnDestroy(): void {
        this.pauseTimer();
        this.cleanupCloudListener();
    }
}
```

---

## 📋 جدول ملخص ملفات TypeScript ومسؤولياتها

| # | اسم الملف | المسار | الدور والوظيفة الأساسية |
| :---: | :--- | :--- | :--- |
| **1** | `main.ts` | `src/` | نقطة الانطلاق لتشغيل التطبيق في المتصفح |
| **2** | `app.config.ts` | `src/app/` | إعدادات الـ Providers و Firebase و Router |
| **3** | `app.routes.ts` | `src/app/` | تعريف مسارات الصفحات الثمانية |
| **4** | `app.ts` | `src/app/` | المكون الرئيسي الذي يحتضن القوائم والـ Router Outlet |
| **5** | `environment.ts` | `src/environments/` | إعدادات بيئة الإنتاج ومفاتيح API |
| **6** | `environment.development.ts` | `src/environments/` | إعدادات بيئة التطوير المحلية |
| **7** | `navbar.ts` | `src/app/Components/navbar/` | شريط التنقل العلوي وتاريخ أم القرى وقائمة الموبايل |
| **8** | `sidebar.ts` | `src/app/Components/sidebar/` | القائمة الجانبية والشريط السفلي للهواتف |
| **9** | `ai-assistant.ts` | `src/app/Models/` | نماذج الأوامر الصوتية وتحليلات الذكاء الاصطناعي |
| **10** | `budget.ts` | `src/app/Models/` | نموذج بنود المصروفات والميزانية الشهرية |
| **11** | `Calendar-Day.ts` | `src/app/Models/` | بنية يوم التقويم الشهري ومواعيده |
| **12** | `goals-interface.ts` | `src/app/Models/` | بنية أهداف السنة للأركان الأربعة |
| **13** | `month-goals.ts` | `src/app/Models/` | بنية متتبع العادات والوزن وتقييم الشهر |
| **14** | `vision-interface.ts` | `src/app/Models/` | بنية كروت لوحة الرؤية البصرية |
| **15** | `weekly-planner.ts` | `src/app/Models/` | بنية المهام اليومية بمواقيت الصلاة والمنبهات |
| **16** | `year-month-interface.ts` | `src/app/Models/` | نموذج شبكة أيام وشهور السنة |
| **17** | `cover-page.ts` | `src/app/pages/cover-page/` | صفحة الغلاف والاسم والنية ومصادقة Google و Apple |
| **18** | `goals.ts` | `src/app/pages/goals/` | صفحة أهداف السنة المتزامنة مع السحابة |
| **19** | `vision.ts` | `src/app/pages/vision/` | صفحة لوحة الرؤية وضغط الصور المتزامنة مع السحابة |
| **20** | `year-view.ts` | `src/app/pages/year-view/` | صفحة التقويم السنوي الكامل 12 شهراً |
| **21** | `month-plan.ts` | `src/app/pages/month-plan/` | صفحة تقويم الشهر والمواعيد المتزامنة مع السحابة |
| **22** | `habits.ts` | `src/app/pages/habits/` | صفحة العادات والوزن والمراجعة المتزامنة مع السحابة |
| **23** | `budgets.ts` | `src/app/pages/budgets/` | صفحة الميزانية وحساب المتبقي المتزامنة مع السحابة |
| **24** | `weekly-planner.ts` | `src/app/pages/weekly-planner/` | واجهة المخطط الأسبوعي ومودال اليوم وإعدادات التايمر |
| **25** | `ai-assistant.service.ts` | `src/app/Services/` | المساعد الصوتي والذكاء الاصطناعي مع Gemini 2.5 |
| **26** | `auth.service.ts` | `src/app/Services/` | مصادقة Firebase وتحويل `toSignal` والبروفايل |
| **27** | `month-state.service.ts` | `src/app/Services/` | الحقيقة المركزية الوحيدة للتاريخ والشهر المختار |
| **28** | `planner-cloud.service.ts` | `src/app/Services/` | محرك المزامنة اللحظية العام بين التخزين المحلي و Firestore |
| **29** | `planner-user.service.ts` | `src/app/Services/` | إدارة الاسم والنية السنوية وتحديثها سحابياً |
| **30** | `weekly-planner.service.ts` | `src/app/Services/` | إدارة المهام، التايمر، الصوت التخليقي، ومزامنة Firestore |

---

> [!NOTE]
> تم تجميع وتوثيق كافة ملفات الـ TypeScript الثلاثين بنسبة 100% وبدون أي اختصار، لتمثل المرجع البرمجي الشامل للمشروع بأكمله وجاهزة للرفع إلى **NotebookLM** أو استعراضها هندسياً.
