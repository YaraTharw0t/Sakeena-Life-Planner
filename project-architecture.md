# التوثيق المعماري الشامل لمشروع سكينة (Sakeena Life Planner)
> **ملف موحد يحتوي على كافة الأكواد المصدرية (Models, Services, Pages, Components) مع شرح تحليلي ومختصر لكل جزء، ومحدّث بجميع تحسينات التجاوب مع الموبايل (Responsive Design for Mobile & PWA)**  
> مُعد ومُنظم بأعلى دقة ليناسب الرفع والتحليل المباشر في **Google NotebookLM**

---

## 📑 فهرس المحتويات (Table of Contents)
1. [نظرة عامة على التطبيق ومعمارية الـ Signals والتجاوب](#1-نظرة-عامة-على-التطبيق-ومعمارية-الـ-signals-والتجاوب)
2. [قسم النماذج وواجهات البيانات (Models Folder - 7 Files)](#2-قسم-النماذج-وواجهات-البيانات-models-folder)
   - `budget.ts`
   - `Calendar-Day.ts`
   - `goals-interface.ts`
   - `month-goals.ts`
   - `vision-interface.ts`
   - `weekly-planner.ts`
   - `year-month-interface.ts`
3. [قسم الخدمات وإدارة الحالة المركزية (Services Folder - 3 Services)](#3-قسم-الخدمات-وإدارة-الحالة-المركزية-services-folder)
   - `planner-user.service.ts`
   - `month-state.service.ts`
   - `weekly-planner.service.ts`
4. [قسم الصفحات الرئيسية (Pages Folder - 8 Pages with TS, HTML, CSS)](#4-قسم-الصفحات-الرئيسية-pages-folder)
   - 4.1 [صفحة الغلاف والهوية (Cover Page)](#41-صفحة-الغلاف-والهوية-cover-page)
   - 4.2 [صفحة أهداف السنة (Goals Page)](#42-صفحة-أهداف-السنة-goals-page)
   - 4.3 [صفحة لوحة الرؤية البصرية (Vision Board Page)](#43-صفحة-لوحة-الرؤية-البصرية-vision-board-page)
   - 4.4 [صفحة نظرة العام التقويمية (Year View Page)](#44-صفحة-نظرة-العام-التقويمية-year-view-page)
   - 4.5 [صفحة تخطيط الشهر والتقويم (Month Plan Page)](#45-صفحة-تخطيط-الشهر-والتقويم-month-plan-page)
   - 4.6 [صفحة متتبع العادات والوزن والمراجعة (Habits Page)](#46-صفحة-متتبع-العادات-والوزن-والمراجعة-habits-page)
   - 4.7 [صفحة ميزانية ومصروفات الشهر (Budgets Page)](#47-صفحة-ميزانية-ومصروفات-الشهر-budgets-page)
   - 4.8 [صفحة المخطط الأسبوعي واليومي ومؤقت البومودورو (Weekly Planner Page)](#48-صفحة-المخطط-الأسبوعي-واليومي-ومؤقت-البومودورو-weekly-planner-page)
5. [المكونات العامة والتوجيه (Core Components & Routing)](#5-المكونات-العامة-والتوجيه-core-components--routing)
   - `navbar` (`ts`, `html`, `css`)
   - `sidebar` (`ts`, `html`, `css`)
   - `app.routes.ts` و `app.config.ts` و `app.ts` و `app.css`
6. [مصفوفة الـ Signals الشاملة ودورة حياة البيانات (Global State & Reactivity Matrix)](#6-مصفوفة-الـ-signals-الشاملة-ودورة-حياة-البيانات)

---

## 1. نظرة عامة على التطبيق ومعمارية الـ Signals والتجاوب

**Sakeena Life Planner** (أجندة سكينة للحياة) هو تطبيق متكامل لتنظيم الحياة اليومية، الشهرية، والسنوية مبني بأحدث معايير **Angular 19+** ومجهز بالكامل للتجاوب مع شاشات الموبايل والتابلت والتحويل لتطبيق موبايل (Mobile App Wrapping via Capacitor / PWA):
* **الاعتماد الكلي على Standalone Components**: لا توجد ملفات `NgModule`، كل مكوّن يستورد تبعياته المباشرة فقط.
* **إدارة الحالة عبر Angular Signals**: الاعتماد على `signal` و `computed` و `effect` يوفر تحديثاً فائق الدقة (Fine-Grained Reactivity) دون إرهاق دورة فحص التغيير (Change Detection).
* **معمارية خالية من الخادم (Client-Only / Offline-First)**: جميع البيانات تُحفظ مشفرة بصيغة JSON داخل `localStorage` مع تنظيم المفاتيح حسب التواريخ والشهور لمنع أي تضارب.
* **تصميم متجاوب بالكامل لشاشات الموبايل والتابلت**: تحويل القائمة الجانبية في شاشات الموبايل إلى شريط تنقل سفلي أنيق (Bottom Navigation Bar)، توفير زر هامبرجر عائم للموبايل في النافبار يفتح قائمة منسدلة عند الطلب، وتوحيد أزرار التنقل بين السنين مع شكل أزرار الشهور.

---

## 2. قسم النماذج وواجهات البيانات (Models Folder)
### 📄 نموذج الميزانية والمصروفات (budget.ts) (`src/app/Models/budget.ts`)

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

**💡 شرح مختصر للبنية والدور الوظيفي:**  
يحدد تصنيفات المصروفات الثلاثية (ضروريات needs، رفاهيات wants، وتحويش savings). ويعرّف واجهة `ExpenseItem` لتمثيل المعاملة المالية الواحدة مع ربطها برقم الشهر `monthKey` (بصيغة `YYYY-MM`). كما يوفر `MonthlyBudgetData` لتجميع إجمالي الدخل والمبلغ المخصص للادخار وقائمة المصروفات الخاصة بذلك الشهر.

---
### 📄 نموذج خلية تقويم الشهر (Calendar-Day.ts) (`src/app/Models/Calendar-Day.ts`)

```typescript
export interface CalendarDay {
    date: Date;
    dayNumber: number;
    isCurrentMonth: boolean;
    isToday: boolean;
    events: string[];
}
```

**💡 شرح مختصر للبنية والدور الوظيفي:**  
يمثل كائن اليوم داخل التقويم الشهري التفاعلي. يحتوي على كائن التاريخ `Date`، ورقم اليوم، وحالتين منطقيتين (`isCurrentMonth` لتمييز أيام الشهر الحالي عن السابق/التالي، و `isToday` لتحديد يوم اليوم بلون خاص)، بالإضافة لمصفوفة المواعيد والملاحظات المسجلة لهذا اليوم `events: string[]`.

---
### 📄 نموذج أهداف السنة الكبرى (goals-interface.ts) (`src/app/Models/goals-interface.ts`)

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

**💡 شرح مختصر للبنية والدور الوظيفي:**  
يحدد هيكل أهداف السنة مقسمة حسب أركان الحياة الأساسية الأربعة (الروحي، المهني، الصحي، والأسري). يحمل كائن `GoalCategory` خواص التعريف كالعنوان والأيقونة واللون والنص الإرشادي، ويحتوي على مصفوفة من عناصر الأهداف `GoalItem` التي تسجل معرف الهدف ونصه وحالة إنجازه `completed`.

---
### 📄 نموذج الخطة الشهرية والعادات والمراجعة (month-goals.ts) (`src/app/Models/month-goals.ts`)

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

**💡 شرح مختصر للبنية والدور الوظيفي:**  
نموذج متقدم وشامل يدير كافة محتويات صفحة الشهر: يربط البيانات بمفتاح الشهر `monthKey`، ويسجل قراءتي الوزن أول وآخر الشهر، وأهداف الأركان الأربعة الشهرية (`MonthlyPillarGoals`)، وجدول العادات اليومية `HabitItem` لمتابعة الأيام (طولها 30 أو 31 يوماً كـ booleans)، وخمسة أسئلة تفصيلية لمراجعة الشهر وتقييم الإنجاز والعوائق.

---
### 📄 نموذج لوحة الرؤية البصرية (vision-interface.ts) (`src/app/Models/vision-interface.ts`)

```typescript
// vision-board.model.ts
export interface VisionItem {
    id: number;
    imageUrl: string;
    category: string;
    note?: string;
}
```

**💡 شرح مختصر للبنية والدور الوظيفي:**  
يعرّف كائن البطاقة في لوحة الرؤية `VisionItem`. يتضمن المعرف الزمني، ورابط الصورة المشفر كـ Base64 مضغوطة (`imageUrl`)، والجانب الحياتي التابعة له (`category`)، مع حقل نصي اختياري للتوكيد أو الملاحظة الإلهامية (`note`).

---
### 📄 نموذج المخطط الأسبوعي ومؤقت البومودورو (weekly-planner.ts) (`src/app/Models/weekly-planner.ts`)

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

**💡 شرح مختصر للبنية والدور الوظيفي:**  
من أضخم نماذج المشروع؛ يقسم اليوم وفق مواقيت الصلوات الخمس (`PrayerSlot`: fajr, dhuhr, asr, maghrib, isha)، ويعرّف أولويات المهام (`TaskPriority`)، وحالات المنبهات (`TaskAlarmConfig`). كما يحدد كائن المهمة `PlannerTask` مع دعم العبادات والأوراد الثابتة (`isCoreHabit`) وتتبع عدد جلسات البومودورو المنجزة لكل مهمة، مع تجميع أسابيع الشهر في `WeekGroup`.

---
### 📄 نموذج نظرة العام السنوية (year-month-interface.ts) (`src/app/Models/year-month-interface.ts`)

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

**💡 شرح مختصر للبنية والدور الوظيفي:**  
يصف هيكل بيانات الشهور الـ 12 للعام. يحتوي على أسماء الشهر بالعربية والإنجليزية، وإزاحة البداية (`startDayOffset`) لضبط اليوم الأول ليتوافق مع بداية الأسبوع العربي (السبت)، وشبكة أيام الشهر (`DayItem`) مع تمييز اليوم الحالي والأشهر المنقضية.

---

---

## 3. قسم الخدمات وإدارة الحالة المركزية (Services Folder)
### 📄 خدمة هوية المستخدمة وحفظ النية (planner-user.service.ts) (`src/app/Services/planner-user.service.ts`)

```typescript
import { Injectable, signal } from '@angular/core';

@Injectable({
  providedIn: 'root',
})
export class PlannerUser {
  private initialName = localStorage.getItem('sakeena_user_name') || '';
  private initialIntention = localStorage.getItem('sakeena_user_intention') || '';


  // Signals لتحديث البيانات لحظياً في كل الـ components
  userName = signal<string>(this.initialName);
  userIntention = signal<string>(this.initialIntention);
  saveUserData(name: string, intention: string) {
    const trimmedName = name.trim();
    // tirm  حذف  المسافات من البداية والنهايه
    const trimmedIntention = intention.trim();

    this.userName.set(trimmedName);
    this.userIntention.set(trimmedIntention);

    localStorage.setItem('sakeena_user_name', trimmedName);
    localStorage.setItem('sakeena_user_intention', trimmedIntention);
  }
}
```

**💡 شرح مختصر للبنية والدور الوظيفي:**  
خدمة مسجلة على مستوى الجذر (Singleton via `providedIn: "root"`)؛ تمثل المصدر الموثوق الوحيد لهوية المستخدمة (الاسم والشعار/النية). تستخدم Angular Signals (`userName` و `userIntention`) لتمكين التحديث الفوري اللحظي عبر التطبيق بأكمله بمجرد استدعاء دالة `saveUserData()` مع التخزين الفوري في `localStorage`.

---
### 📄 خدمة توحيد الشهر والتنقل الزمني (month-state.service.ts) (`src/app/Services/month-state.service.ts`)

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

**💡 شرح مختصر للبنية والدور الوظيفي:**  
المحور الزمني الموحد للتطبيق بأكمله. تدير إشارة التاريخ الحالي كـ Signal محمي للقراءة فقط (`asReadonly()`). وتوفر إشارات مشتقة محسوبة (`computed`) لمفتاح الشهر بصيغة `YYYY-MM` وللاسم العربي للشهر والسنة. تتضمن `effect` تلقائياً داخل الـ Constructor لحفظ الشهر المختار في `localStorage` فور تغييره، وتوفر دوال التنقل (`prevMonth`, `nextMonth`, `setDate`).

---
### 📄 خدمة المخطط الأسبوعي ومؤقت البومودورو والصوتيات (weekly-planner.service.ts) (`src/app/Services/weekly-planner.service.ts`)

```typescript
// الجزء الأول: التعريفات والـ Signals الأساسية

import { Injectable, signal, computed, effect, inject, OnDestroy } from '@angular/core';
import { PlannerTask, TaskPriority, TaskAlarmConfig, PrayerSlot } from '../Models/weekly-planner';
import { MonthStateService } from './month-state.service';
import { Title } from '@angular/platform-browser'; // 1. ضيفي ده فوق مع الـ imports

export type AmbientSoundType = 'none' | 'rain' | 'brownNoise';

@Injectable({
    providedIn: 'root'
})
export class WeeklyPlannerService implements OnDestroy {
    private titleService = inject(Title); // 2. حقن خدمة عنوان الصفحة
    private monthState = inject(MonthStateService);
    private readonly STORAGE_PREFIX = 'sakeena_planner_v2_';

    // ==================== 1. جزء المهام والتخطيط ====================
    private tasksSignal = signal<PlannerTask[]>([]);
    readonly tasks = this.tasksSignal.asReadonly();

    // ==================== 2. جزء مؤقت البومودورو والصوت ====================
    private intervalId: any = null;
    private audioCtx: AudioContext | null = null;
    private ambientSourceNode: AudioNode | null = null;
    private ambientGainNode: GainNode | null = null;
    // نهاية الجزء الأول: التعريفات والـ Signals الأساسية
    // الجزء التاني من weekly-planner.service.ts: Signals البومودورو والحسابات التلقائية (computed)
    readonly timerMode = signal<'focus' | 'shortBreak' | 'longBreak'>('focus');
    readonly ambientSound = signal<AmbientSoundType>('rain'); // صوت الخلفية أثناء التركيز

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
    // نهاية الجزء التاني من weekly-planner.service.ts: Signals البومودورو والحسابات التلقائية (computed)
    // الجزء التالت من weekly-planner.service.ts: الحسابات البصرية للعداد وتنسيق الوقت (computed للشاشة)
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

    // نهاية الجزء التالت من weekly-planner.service.ts: الحسابات البصرية للعداد وتنسيق الوقت (computed للشاشة)

    // الجزء الرابع من weekly-planner.service.ts: الـ constructor والحفظ والتحميل التلقائي

    constructor() {
        effect(() => {
            const monthKey = this.monthState.currentMonthKey();
            this.loadTasksFromStorage(monthKey);
        }, { allowSignalWrites: true });

        effect(() => {
            const monthKey = this.monthState.currentMonthKey();
            const currentTasks = this.tasksSignal();
            localStorage.setItem(`${this.STORAGE_PREFIX}${monthKey}`, JSON.stringify(currentTasks));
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

    // نهاية الجزء الرابع من weekly-planner.service.ts: الـ constructor والحفظ والتحميل التلقائي
    // الجزء الرابع من weekly-planner.service.ts: الـ constructor والحفظ والتحميل التلقائي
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
        //  الداله دي معموله عشان لو دوست علي check  قبل ما التايمر يخلص   ملوش داعي التايمر يفضل شغال 
        if (isNowCompleted && this.activeTaskId() === taskId) {
            this.activeTaskId.set(null);
            this.resetTimer();
        }
    }

    deleteTask(taskId: string): void {
        this.tasksSignal.update(tasks => tasks.filter(task => task.id !== taskId));
        //  حارس امان لو الشخص حذف مهمه كانت مربوطه بالعداد  يفك الربط  من المهمه عشان العداد مش يفضل مربوط بمهمه مش موجوده اصلا 
        if (this.activeTaskId() === taskId) {
            this.activeTaskId.set(null);
            this.resetTimer();
        }
    }

    //  زياده عداد جلسات التركيز
    incrementPomodoroSession(taskId: string): void {
        this.tasksSignal.update(tasks =>
            tasks.map(task =>
                task.id === taskId
                    ? { ...task, pomodoroSessionsCompleted: task.pomodoroSessionsCompleted + 1 }
                    : task
            )
        );
    }
    // الداله دي يتحول التاريخ المعقد لنص صريح عشان نقدر نخزنه في  local storge (YYYY-MM-DD)
    formatDate(date: Date): string {
        const year = date.getFullYear();
        const month = String(date.getMonth() + 1).padStart(2, '0');
        const day = String(date.getDate()).padStart(2, '0');
        return `${year}-${month}-${day}`;
    }
    // نهاية الجزء الرابع من weekly-planner.service.ts: الـ constructor والحفظ والتحميل التلقائي

    // دوال التحكم في مؤقت البومودورو
    // ==================== دوال البومودورو ====================
    // التبديل بين وضيع التركيز والاستراحه الطويله والقصيره 
    switchTimerMode(mode: 'focus' | 'shortBreak' | 'longBreak'): void {
        this.pauseTimer();
        this.timerMode.set(mode);
        this.remainingSeconds.set(this.selectedDurationMinutes() * 60);
    }
    // لما المستخدم يغير مده التلاته مره واحده ف بتعمل  if  تشوفهم اكبر من 0  تحفظه ف  signal  بتاعه وتوقف العداد ثواني تحسب عدد الثواني المتبقية 
    updateModeDurations(focus: number, shortBreak: number, longBreak: number): void {
        if (focus > 0) this.focusMinutes.set(focus);
        if (shortBreak > 0) this.shortBreakMinutes.set(shortBreak);
        if (longBreak > 0) this.longBreakMinutes.set(longBreak);

        this.pauseTimer();
        this.remainingSeconds.set(this.selectedDurationMinutes() * 60);
    }
    // داله اضافيه لازارار السرريعه اني اختار علطول بدل ما ادخل علي التخصيص نستخدمها بعدين 
    setDuration(minutes: number): void {
        if (minutes <= 0) return;
        const mode = this.timerMode();
        if (mode === 'focus') this.focusMinutes.set(minutes);
        else if (mode === 'shortBreak') this.shortBreakMinutes.set(minutes);
        else this.longBreakMinutes.set(minutes);

        this.pauseTimer();
        this.remainingSeconds.set(minutes * 60);
    }
    // الداله اللي بتربط المهمه بالتايمر وكمان بتشيل  الربط
    selectTaskForTimer(taskId: string | null): void {
        this.activeTaskId.set(taskId);
        if (taskId) {
            this.switchTimerMode('focus');
            this.startTimer();
        }
    }

    // تغيير نوع صوت الخلفية الهادي أثناء التركيز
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
    //  بتشغل التايمر 
    startTimer(): void {
        if (this.isRunning()) return;

        this.unlockAudio();

        if (this.remainingSeconds() <= 0) {
            this.resetTimer();
        }

        this.isRunning.set(true);

        // تشغيل صوت الخلفية الهادي إذا كان مفعلاً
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
    // ايقاف مؤقت لتايمر 
    pauseTimer(): void {
        this.isRunning.set(false);
        this.stopAmbientSound();
        if (this.intervalId) {
            clearInterval(this.intervalId);
            this.intervalId = null;
        }
    }
    // ايقاف التايمر خالص 
    resetTimer(): void {
        this.pauseTimer();
        this.remainingSeconds.set(this.selectedDurationMinutes() * 60);
    }

    private completeSession(): void {
        this.pauseTimer();
        this.remainingSeconds.set(0);
        this.playBellSound(); // صوت الجرس الناعم عند انتهاء الوقت

        if (this.timerMode() === 'focus') {
            const taskId = this.activeTaskId();
            if (taskId) {
                this.incrementPomodoroSession(taskId);
            }
        }
    }

    // ==================== محرك الصوت (خلفية هادية + جرس نهاية الجلسة) ====================
    // (تجهيز وتنشيط محرك الصوت)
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

    // صوت مطر خفيف أو ضوضاء تركيز دافئة مستمرة أثناء الجلسة
    private startAmbientSound(): void {
        try {
            this.unlockAudio();
            if (!this.audioCtx || this.ambientSound() === 'none') return;
            this.stopAmbientSound();

            const ctx = this.audioCtx;
            const bufferSize = ctx.sampleRate * 4;
            const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
            const data = buffer.getChannelData(0);

            // توليد صوت ناعم جداً (Brown / Pink Noise) مريح للأذن
            let lastOut = 0.0;
            for (let i = 0; i < bufferSize; i++) {
                const white = Math.random() * 2 - 1;
                data[i] = (lastOut + 0.02 * white) / 1.02;
                lastOut = data[i];
                data[i] *= 2.5;
            }
            // توصيل الفلتر ومفتاح الصوت وتشغيل الشريط 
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
            // gain ===>  مفتاح التحكم ف علو الصوت  fide in 
            const gain = ctx.createGain();
            gain.gain.setValueAtTime(0.001, ctx.currentTime);
            gain.gain.linearRampToValueAtTime(0.18, ctx.currentTime + 1.2); // دخول تدريجي ناعم
            // connect  توصيل الكبلات ببعض 
            noiseSource.connect(filter);  // -> من المشغّل للفلتر.
            filter.connect(gain);// من الفلتر لمفتاح الصوت.
            gain.connect(ctx.destination);// من مفتاح الصوت لسماعة الجهاز


            noiseSource.start();
            this.ambientSourceNode = noiseSource;
            this.ambientGainNode = gain;
        } catch (e) {
            console.warn('Ambient sound failed:', e);
        }
    }
    // بتشغل امتي  الداله الحلوه دي 
    // لما تدوسي Pause على التايمر، أو تغيّري الصوت لـ 'none'، أو قبل ما نشغّل صوت جديد عشان نضمن إن الصوت القديم اتقفل تماماً.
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
            // تجاهل لو كان متوقفاً بالفعل
        }
    }

    // صوت جرس تأمل هادي برنّة طويلة ناعمة عند انتهاء المؤقت
    playBellSound(): void {
        try {
            this.unlockAudio();
            if (!this.audioCtx) return;

            const ctx = this.audioCtx;
            const now = ctx.currentTime;

            // دقات جرس هادية ومتناغمة (Fundamental + Harmonic Overtone)
            const bellStrikes = [
                { delay: 0, freq: 528, duration: 2.4, volume: 0.25 },
                { delay: 0, freq: 1056, duration: 1.5, volume: 0.07 },
                { delay: 0.9, freq: 660, duration: 2.8, volume: 0.22 },
                { delay: 0.9, freq: 1320, duration: 1.6, volume: 0.06 }
            ];
            //  بتلف علي كل النغمات الي فوق وتبنيها 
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
    }
}
```

**💡 شرح مختصر للبنية والدور الوظيفي:**  
خدمة عملاقة وشاملة تدير شقين رئيسيين: 1) شق المهام والتخطيط: إدارة المهام المرتبطة بكل شهر وتخزينها تلقائياً بالاعتماد على `MonthStateService`، مع دالة توليد الفروض والأوراد اليومية الثابتة (`ensureCoreHabitsForDate`). 2) شق مؤقت التركيز (البومودورو) والمحرك الصوتي: تحكم كامل في مدة التركيز والاستراحات، تشغيل وإيقاف المؤقت، حساب مسار دائرة الـ SVG بدقة `strokeDashoffset`، واستخدام **Web Audio API** الخالص لتوليد أصوات خلفية مريحة للأذن (صوت المطر والضوضاء البنية) دون ملفات خارجية، بالإضافة إلى دقات جرس تأملي هارمونية (بتردد 528Hz و 660Hz) عند انتهاء الجلسة.

---

---

## 4. قسم الصفحات الرئيسية (Pages Folder)
يحتوي هذا القسم على صفحات التطبيق الثماني؛ ولكل صفحة تم تضمين ملفات الـ TypeScript والـ HTML والـ CSS (متضمنة كافة قواعد التجاوب الحديثة للموبايل) مع شرح وظيفي مختصر يوضح بنية الكود ودورة حياة البيانات والـ Signals الخاصة به.

### 4.1 صفحة الغلاف والهوية (Cover Page)

### 📄 متحكم صفحة الغلاف (cover-page.ts) (`src/app/pages/cover-page/cover-page.ts`)

```typescript
import { Component, inject } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { PlannerUser } from '../../Services/planner-user.service';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-cover-page',
  imports: [RouterLink, FormsModule],
  templateUrl: './cover-page.html',
  styleUrl: './cover-page.css',
})
export class CoverPage {
  currentDateText: string = '';

  ngOnInit(): void {
    this.formatCurrentDate()

  }

  formatCurrentDate(): void {
    const today = new Date();

    const hijriFormatter = new Intl.DateTimeFormat('ar-SA-u-ca-islamic-umalqura', {

      year: 'numeric'
    });
    const hijriDate = hijriFormatter.format(today);
    const gregorianYearFormatter = new Intl.DateTimeFormat('ar-EG', {

      year: 'numeric'
    });
    const gregorianYear = gregorianYearFormatter.format(today);
    this.currentDateText = `${hijriDate}  | ${gregorianYear} م`;
  }


  private userService = inject(PlannerUser)
  private route = inject(Router)
  username: string = '';
  intention: string = '';

  openPlanner() {
    if (!this.username.trim()) return;

    // حفظ البيانات عبر الـ Service
    this.userService.saveUserData(this.username, this.intention);
    localStorage.removeItem('sakeena_welcome_shown');
    // الانتقال للصفحة التالية
    this.route.navigate(['/goals']);
  }

}
```

**💡 شرح مختصر للبنية والدور الوظيفي:**  
بوابة استقبال المستخدمة؛ تقوم بصياغة التاريخين الهجري والميلادي فور التهيئة عبر `Intl.DateTimeFormat`. تقرأ اسم المستخدمة وشعارها عبر الربط الثنائي `[(ngModel)]`، وتستدعي `userService.saveUserData()` لبث الاسم وتخزينه، ثم تحذف راية `sakeena_welcome_shown` لتجهيز المودال الترحيبي في الصفحة التالية، وتوجه المسار برمجياً نحو `/goals`.

---
### 📄 قالب صفحة الغلاف (cover-page.html) (`src/app/pages/cover-page/cover-page.html`)

```html
<section>
    <div class="container">
        <div class="about">

            <img src="/LOGO.png" alt="">
            <h1>Sakeena | سكينة</h1>
            <p> أجندة الحياه الشاملة والمتوازنة بين اركان الروح و العقل و الجسد والبيت </p>
            <span> عام {{currentDateText}}</span>
            <div class="card">
                <!-- From Uiverse.io by ercnersoy -->
                <label for="name" class="text-right">صاحبة هذه الاجندة المباركة </label>
                <input type="text" id="name" name="text" class="input" dir="rtl" [(ngModel)]="username"
                    placeholder="اكتبي اسمك الكريم هنا......... ">
                <label for="vision" class="text-right">شعار ونية هذا العام </label>
                <input type="text" id="vision" name="text" class="input" dir="rtl" [(ngModel)]="intention"
                    placeholder="عام السعي الهادئ والاثر  ....">

            </div>
            <a routerLink="/goals" (click)="openPlanner()">افتحي الأجندة📖➔</a>
        </div>

    </div>


</section>
```

**💡 شرح مختصر للبنية والدور الوظيفي:**  
واجهة غلاف تحاكي تصميم الأجندة الورقية الفاخرة؛ تعرض شعار سكينة واسم التطبيق ورسالة الهوية، مع حقول إدخال أنيقة للاسم والنية وزر بارز للانتقال وبدء التخطيط.

---
### 📄 تنسيق صفحة الغلاف (cover-page.css) (`src/app/pages/cover-page/cover-page.css`)

```css
section {
    background-color: white;
    min-height: 100vh;
    padding: 30px 0;
    width: 80%;
    margin: 0 auto;
    border-radius: 10px;
    width: 60%;



}

.container {
    width: 80%;
    margin: 0 auto;
    min-height: 100vh;
    background-color: #2C4D35;
    border-radius: 15px;



}

.container div img {
    width: 15%;
    margin-top: 20px;

}

.about {
    display: flex;
    flex-direction: column;
    justify-content: center;
    align-items: center;
    gap: 25px;
    position: relative;






}

.about::before {
    content: "";
    position: absolute;
    top: 12px;
    right: 12px;
    bottom: -20px;
    left: 12px;
    border: 1.5px dashed rgba(255, 255, 255, 0.25);
    border-radius: 12px;
    /* هنا تحددي الـ radius للإطار المنقط */
    pointer-events: none;

}



.about span {
    border: 1px solid white;
    border-radius: 20px;
    padding: 10px;
    width: 25%;
    display: flex;
    justify-content: center;
}

.container h1,
p,
span {
    color: white;
    font-weight: bold;
}



.card {
    display: flex;
    flex-direction: column;
    gap: 10px;
    border: 1px solid rgba(255, 255, 255, 0.2);
    background-color: rgba(255, 255, 255, 0.05);
    padding: 20px;
    width: 50%;
    border-radius: 10px;



}

.card label {
    color: white;
    font-weight: bold;
}

/* From Uiverse.io by ercnersoy */
.input {
    border: none;
    padding: 1rem;
    border-radius: 1rem;
    background: #e8e8e8;
    box-shadow: 2px 2px 2px #c5c5c57b,
        -2px -2px 2px #ffffff5f;
    transition: 0.3s;
}

.input:focus {
    outline-color: #e8e8e84a;
    background: #e8e8e8;
    box-shadow: inset 20px 20px 60px #c5c5c5,
        inset -20px -20px 60px #ffffff;
    transition: 0.3s;
}

.about a {
    text-decoration: none;
    border: 1px solid #B6873D;
    background-color: #B6873D;
    padding: 10px;
    border-radius: 10px;
    margin-bottom: 20px;
    width: 25%;
    display: flex;
    justify-content: center;
    box-shadow: 0 4px 14px 0 rgba(182, 135, 61, 0.35);
    transition: all 0.3s ease;

}

.about a:hover {
    background-color: #b6883d8b;
    box-shadow: 0 6px 20px 0 rgba(182, 135, 61, 0.5);
    transform: translateY(-2px);


}

.about a:active {
    transform: translateY(0);
    box-shadow: 0 2px 8px 0 rgba(182, 135, 61, 0.3);
}

/* ========================================================
   استجابة صفحة الغلاف للشاشات الصغيرة والموبايل (Cover Page Responsive)
   ======================================================== */
@media (max-width: 768px) {
    section {
        width: 95%;
        padding: 16px 0;
        min-height: auto;
    }

    .container {
        width: 100%;
        min-height: auto;
        padding: 24px 16px;
    }

    .container div img {
        width: 80px;
        margin-top: 10px;
    }

    .about {
        gap: 16px;
    }

    .about h1 {
        font-size: 1.6rem;
        text-align: center;
    }

    .about p {
        font-size: 0.88rem;
        text-align: center;
        padding: 0 8px;
        line-height: 1.6;
    }

    .about span {
        width: auto;
        min-width: 60%;
        padding: 8px 16px;
        font-size: 0.85rem;
    }

    .card {
        width: 90%;
        padding: 16px 14px;
        gap: 8px;
    }

    .input {
        padding: 0.85rem;
        font-size: 14px;
    }

    .about a {
        width: 80%;
        padding: 12px 20px;
        font-size: 1rem;
        margin-bottom: 24px;
        min-height: 44px;
        align-items: center;
    }
}

@media (max-width: 480px) {
    section {
        width: 98%;
    }

    .container {
        padding: 20px 10px;
    }

    .card {
        width: 96%;
    }

    .about a {
        width: 85%;
    }
}
```

**💡 شرح مختصر للبنية والدور الوظيفي:**  
تنسيقات مخصصة بلون سكينة الأخضر الطبيعي (#2C4D35) مع إطار داخلي منقط (`::before dashed border`)، وتأثيرات ضغط وظلال ثلاثية الأبعاد لحقول الإدخال والزر الذهبي المتألق، مع ميديا كويري متقدمة لضبط العرض على الموبايل إلى 95% وللأزرار لـ 80%.

---

### 4.2 صفحة أهداف السنة (Goals Page)

### 📄 متحكم صفحة أهداف السنة (goals.ts) (`src/app/pages/goals/goals.ts`)

```typescript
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
```

**💡 شرح مختصر للبنية والدور الوظيفي:**  
يدير أهداف السنة الكبرى لأركان الحياة الأربعة عبر Signal المصفوفة `categories`. يعرض مودال ترحيبي خاص بالاسم والنية عند الزيارة الأولى بعد الغلاف. كما يدير إشارات فتح بطاقة كتابة الهدف `isCardOpen`، وتعديل حالة إنجاز الأهداف مع الحفظ التلقائي المباشر في `localStorage` بصيغة JSON.

---
### 📄 قالب صفحة أهداف السنة (goals.html) (`src/app/pages/goals/goals.html`)

```html
<!-- Modal Backdrop & Container -->
@if (isModalOpen() && userName()) {
<div class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fadeIn">

    <!-- نافذة المودال -->
    <div dir="rtl"
        class="relative w-full max-w-lg rounded-3xl bg-[#1b3329] border border-[#c29342]/40 text-white p-7 md:p-9 shadow-2xl overflow-hidden animate-scaleUp">

        <!-- إضاءة خلفية هادئة -->
        <div class="absolute -top-16 -right-16 w-48 h-48 rounded-full bg-[#c29342]/15 blur-3xl pointer-events-none">
        </div>
        <div class="absolute -bottom-16 -left-16 w-48 h-48 rounded-full bg-[#2d4e3f]/40 blur-3xl pointer-events-none">
        </div>

        <!-- زر إغلاق صغير أقصى اليسار -->
        <button (click)="closeModal()"
            class="absolute top-5 left-5 text-[#b8cbbf] hover:text-white hover:bg-white/10 w-8 h-8 rounded-full flex items-center justify-center transition-colors">
            ✕
        </button>

        <!-- محتوى المودال -->
        <div class="relative z-10 text-center flex flex-col items-center">

            <!-- وسم ترحيبي ذهبي -->
            <div
                class="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-[#c29342]/20 border border-[#c29342]/40 text-[#f5e6c8] text-xs font-medium mb-4">
                <span>✨ بداية مباركة بإذن الله</span>
            </div>

            <!-- العنوان الرئيسي والترحيب بالاسم -->
            <h2 class="text-2xl md:text-3xl font-bold text-[#fdfbf7] mb-2 leading-relaxed">
                أهلاً بكِ في عامكِ الجديد، <br>
                <span class="text-[#e2b765]">{{ userName() }}</span> 🌿
            </h2>

            <!-- النية والشعار داخل كارت صغير لطيف -->
            @if (userIntention()) {
            <div class="w-full my-5 p-4 rounded-2xl bg-white/5 border border-white/10">
                <p class="text-xs text-[#a3b8ad] mb-1">نيتكِ وشعاركِ لهذا المسار</p>
                <p class="text-base font-semibold text-[#f0f4f1] italic">
                    "{{ userIntention() }}"
                </p>
            </div>
            }

            <!-- العبارة الملهمة -->
            <p class="text-xs md:text-sm text-[#b8cbbf] leading-relaxed max-w-sm mb-6">
                خطوة هادئة، وسعيٌ متزن، وفتحٌ من الله يملأ أيامكِ سكينة وبركة وتوفيقاً.
            </p>

            <!-- زر البدء الرئيسي -->
            <button (click)="closeModal()"
                class="w-full py-3.5 px-6 rounded-xl bg-gradient-to-r from-[#c29342] to-[#d4a853] hover:brightness-105 active:scale-[0.99] text-[#1a2f26] font-bold text-sm shadow-lg shadow-[#c29342]/20 transition-all">
                ابدأي كتابة أهدافك الآن 📖
            </button>

        </div>
    </div>
</div>
}

<!-- المحتوى الأصلي لصفحة الأهداف يكمل هنا عادي -->
<div class="cards">
    <p class="heading">أهداف السنة</p>


    <div class="cards-grid">
        @for (cat of categories(); track cat.id) {
        <div class="glow-card" (click)="openAddModal(cat)">
            <div class="card-inner">

                <div class="card-header">
                    <span class="cat-title" [style.color]="cat.color">{{ cat.title }}</span>
                    <span class="cat-icon">{{ cat.icon }}</span>
                </div>

                <div class="goals-container">
                    @if (cat.goals.length === 0) {
                    <div class="empty-state">
                        اضغطي هنا لإضافة هدف جديد ✍️
                    </div>
                    } @else {
                    <ul class="goals-list">
                        @for (goal of cat.goals; track goal.id) {
                        <li class="goal-item" [class.completed]="goal.completed" (click)="$event.stopPropagation()">

                            <label class="checkbox-container">
                                <input type="checkbox" [checked]="goal.completed" (change)="toggleGoal(goal)" />
                                <span class="checkmark"></span>
                                <span class="goal-text">{{ goal.text }}</span>
                            </label>

                            <button class="delete-btn" (click)="deleteGoal(cat, goal.id, $event)">✕</button>
                        </li>
                        }
                    </ul>
                    }
                </div>

                <div class="card-footer">
                    <span class="add-hint">+ إضافة هدف جديد</span>
                </div>

            </div>
        </div>
        }
    </div>

    @if (isCardOpen()) {
    <div class="modal-backdrop" (click)="closecard()">
        <div class="modal-box" (click)="$event.stopPropagation()">

            <div class="modal-header">
                <div class="modal-title-wrapper">
                    <span class="modal-icon">{{ selectedCategory()?.icon }}</span>
                    <h3 [style.color]="selectedCategory()?.color">{{ selectedCategory()?.title }}</h3>
                </div>
                <button class="close-btn" (click)="closecard()">✕</button>
            </div>

            <p class="modal-subtitle">اكتبي هدفك الجديد بنية صادقة وخطة واضحة:</p>

            <textarea [(ngModel)]="newGoalText" [placeholder]="selectedCategory()?.placeholder || 'اكتبي هدفك هنا...'"
                rows="3" class="goal-textarea" (keydown.enter)="$event.preventDefault(); saveGoal()"></textarea>

            <div class="modal-actions">
                <button class="cancel-btn" (click)="closecard()">إلغاء</button>
                <button class="save-btn" [style.background-color]="selectedCategory()?.color" (click)="saveGoal()">
                    حفظ الهدف
                </button>
            </div>

        </div>
    </div>
    }
</div>
```

**💡 شرح مختصر للبنية والدور الوظيفي:**  
يتضمن مودال الترحيب البديع المشع باللون الزمردي والذهبي، متبوعاً بشبكة كروت الأركان الأربعة المتوهجة، وقوائم الأهداف المدمجة مع مربعات اختيار تفاعلية وأزرار حذف مع عزل النقرات بـ `$event.stopPropagation()`، بالإضافة لمودال إضافة الهدف.

---
### 📄 تنسيق صفحة أهداف السنة (goals.css) (`src/app/pages/goals/goals.css`)

```css
@keyframes fadeIn {
    from {
        opacity: 0;
    }

    to {
        opacity: 1;
    }
}

@keyframes scaleUp {
    from {
        opacity: 0;
        transform: scale(0.92) translateY(12px);
    }

    to {
        opacity: 1;
        transform: scale(1) translateY(0);
    }
}

.animate-fadeIn {
    animation: fadeIn 0.3s ease-out forwards;
}

.animate-scaleUp {
    animation: scaleUp 0.35s cubic-bezier(0.16, 1, 0.3, 1) forwards;
}

.cards {
    margin-top: 20px;
    background-color: rgba(255, 255, 255, 0.758);
    width: 65%;
    margin: 0 auto;
    border-radius: 10px;
    min-height: 100vh;
    position: relative;
    padding: 140px 30px 40px 30px;
    box-sizing: border-box;
}

.heading {
    font-size: 30px;
    font-weight: 900;
    color: #1c1917;
    position: absolute;
    top: 5%;
    right: 40px;
    margin: 0;
    border-bottom: 3px dashed rgba(0, 0, 0, 0.35);
    /* البوردر المنقط هنا بديل الـ div */
}


.cards-grid {
    display: grid;
    grid-template-columns: repeat(2, 1fr);
    gap: 28px;
    width: 100%;
    justify-items: center;
}

@property --angle {
    syntax: "<angle>";
    initial-value: 0deg;
    inherits: false;
}

.glow-card {
    position: relative;
    width: 100%;
    max-width: 440px;
    height: 340px;
    border-radius: 20px;
    display: flex;
    justify-content: center;
    align-items: center;
    cursor: pointer;
    background: transparent;
}

.glow-card::before,
.glow-card::after {
    content: '';
    position: absolute;
    inset: -2px;
    border-radius: 22px;
    background: conic-gradient(from var(--angle),
            transparent 60%,
            rgba(16, 185, 129, 0.2) 75%,
            #34d399 88%,
            #059669 95%,
            transparent 100%);
    animation: spinLight 4s linear infinite;
    z-index: 1;
}

.glow-card::after {
    filter: blur(14px);
    opacity: 0.35;
    inset: -4px;
}

.glow-card .card-inner {
    position: relative;
    z-index: 2;
    width: 100%;
    height: 100%;
    background-color: #f7f4ee;
    border-radius: 18px;
    padding: 20px;
    display: flex;
    flex-direction: column;
    justify-content: space-between;
    gap: 12px;
    color: #292524;
    text-align: right;
    border: 1px solid rgba(214, 206, 194, 0.7);
    box-sizing: border-box;
    transition: background-color 0.3s ease;
}

.glow-card:hover::after {
    opacity: 0.6;
    filter: blur(20px);
}

.glow-card:hover .card-inner {
    background-color: #ede8df;
}

@keyframes spinLight {
    from {
        --angle: 0deg;
    }

    to {
        --angle: 360deg;
    }
}

.card-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    border-bottom: 1px solid rgba(0, 0, 0, 0.08);
    padding-bottom: 10px;
}

.cat-icon {
    font-size: 20px;
}

.cat-title {
    font-weight: 700;
    font-size: 16px;
}

.goals-container {
    flex: 1;
    overflow-y: auto;
    margin: 8px 0;
    padding-left: 4px;
}

.empty-state {
    border: 1px dashed #d6cec2;
    padding: 18px 12px;
    border-radius: 12px;
    text-align: center;
    color: #8c827a;
    font-size: 13px;
    margin-top: 20px;
    background: rgba(255, 255, 255, 0.4);
}

.goals-list {
    list-style: none;
    padding: 0;
    margin: 0;
    display: flex;
    flex-direction: column;
    gap: 8px;
}

.goal-item {
    background: rgba(255, 255, 255, 0.85);
    padding: 8px 12px;
    border-radius: 10px;
    border: 1px solid rgba(214, 206, 194, 0.6);
    display: flex;
    justify-content: space-between;
    align-items: center;
    gap: 8px;
    transition: all 0.2s ease;
}

.goal-item.completed .goal-text {
    text-decoration: line-through;
    color: #a8a29e;
}

.checkbox-container {
    display: flex;
    align-items: center;
    gap: 10px;
    cursor: pointer;
    flex: 1;
    font-size: 13.5px;
}

.checkbox-container input {
    accent-color: #059669;
    width: 17px;
    height: 17px;
    cursor: pointer;
}

.delete-btn {
    background: transparent;
    border: none;
    color: #a8a29e;
    cursor: pointer;
    font-size: 14px;
    padding: 2px 6px;
    border-radius: 4px;
    transition: color 0.2s ease;
}

.delete-btn:hover {
    color: #ef4444;
}

.card-footer {
    text-align: center;
    padding-top: 6px;
    border-top: 1px dashed rgba(0, 0, 0, 0.08);
}

.add-hint {
    font-size: 12.5px;
    color: #059669;
    font-weight: 600;
}

.modal-backdrop {
    position: fixed;
    inset: 0;
    background-color: rgba(28, 25, 23, 0.45);
    backdrop-filter: blur(4px);
    display: flex;
    justify-content: center;
    align-items: center;
    z-index: 1000;
}

.modal-box {
    background-color: #f7f4ee;
    border: 1px solid rgba(214, 206, 194, 0.9);
    border-radius: 20px;
    width: 90%;
    max-width: 460px;
    padding: 24px;
    box-shadow: 0 20px 35px -10px rgba(0, 0, 0, 0.15);
    text-align: right;
    direction: rtl;
}

.modal-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 12px;
}

.modal-title-wrapper {
    display: flex;
    align-items: center;
    gap: 8px;
}

.modal-title-wrapper h3 {
    margin: 0;
    font-size: 18px;
    font-weight: 700;
}

.close-btn {
    background: transparent;
    border: none;
    font-size: 18px;
    color: #78716c;
    cursor: pointer;
}

.modal-subtitle {
    font-size: 13px;
    color: #57534e;
    margin: 0 0 14px 0;
}

.goal-textarea {
    width: 100%;
    box-sizing: border-box;
    background: #ffffff;
    border: 1px solid rgba(214, 206, 194, 0.9);
    border-radius: 12px;
    padding: 12px;
    font-size: 14px;
    color: #1c1917;
    outline: none;
    resize: none;
    font-family: inherit;
    transition: border-color 0.2s;
}

.goal-textarea:focus {
    border-color: #059669;
}

.modal-actions {
    display: flex;
    justify-content: flex-end;
    gap: 10px;
    margin-top: 18px;
}

.cancel-btn {
    background: transparent;
    border: 1px solid #d6cec2;
    color: #57534e;
    padding: 8px 16px;
    border-radius: 10px;
    cursor: pointer;
    font-size: 13px;
}

.save-btn {
    color: #ffffff;
    border: none;
    padding: 8px 22px;
    border-radius: 10px;
    cursor: pointer;
    font-size: 13px;
    font-weight: 600;
    transition: opacity 0.2s;
}

.save-btn:hover {
    opacity: 0.9;
}

/* ========================================================
   استجابة صفحة الأهداف للشاشات الصغيرة والموبايل (Goals Responsive)
   ======================================================== */
@media (max-width: 768px) {
    .cards {
        width: 95%;
        padding: 90px 16px 30px;
        margin: 10px auto;
        min-height: auto;
    }

    .heading {
        font-size: 24px;
        right: 20px;
        top: 24px;
    }

    .cards-grid {
        grid-template-columns: 1fr;
        gap: 20px;
    }

    .glow-card {
        max-width: 100%;
        height: auto;
        min-height: 260px;
    }

    .glow-card .card-inner {
        height: auto;
        min-height: 260px;
        padding: 16px;
    }

    .modal-box {
        width: 94%;
        padding: 18px 16px;
        max-width: 100%;
    }

    .checkbox-container {
        min-height: 38px;
    }
}

@media (max-width: 480px) {
    .cards {
        width: 98%;
        padding: 80px 10px 24px;
    }

    .heading {
        font-size: 20px;
        right: 14px;
        top: 20px;
    }

    .modal-box {
        padding: 16px 12px;
    }
}
```

**💡 شرح مختصر للبنية والدور الوظيفي:**  
يحتوي على أنيميشن دوران الإضاءة المخروطية المبهرة (`@keyframes spinLight`) المحيطة بالكروت المتوهجة (`glow-card`)، وتنسيقات النافذة المنبثقة، وتجاوب كامل على الموبايل يحول الشبكة إلى عمود واحد مع padding مريح ومساحة لمس مريحة للمربعات.

---

### 4.3 صفحة لوحة الرؤية البصرية (Vision Board Page)

### 📄 متحكم لوحة الرؤية (vision.ts) (`src/app/pages/vision/vision.ts`)

```typescript
import { Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { VisionItem } from '../../Models/vision-interface';

@Component({
  selector: 'app-vision',
  standalone: true,
  imports: [FormsModule],
  templateUrl: './vision.html',
  styleUrl: './vision.css',
})
export class Vision implements OnInit {
  categories: string[] = [
    'جانب الروح والعبادة',
    'التعلم والمهارات',
    'الصحة واللياقة',
    'البيت والعائلة',
    'أهداف شخصية ومالية'
  ];

  visionItems: VisionItem[] = [];
  tempImage: string | null = null;
  selectedCategory: string = this.categories[0];
  targetNote: string = '';
  isModalOpen: boolean = false;

  ngOnInit(): void {
    this.loadVisionItems();
  }

  // ضغط وتصغير الصورة تلقائياً لتقليل حجم الـ Base64 وحماية الـ LocalStorage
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

          // جودة 0.6 تعطي صورة خفيفة جداً بدقة ممتازة للكارت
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

    // 1. إضافة العنصر في الواجهة
    this.visionItems.unshift(newItem);

    // 2. إغلاق المودال وتصفير الحقول فوراً
    this.closeModal();

    // 3. الحفظ في الـ LocalStorage داخل Try/Catch لمنع تعليق التطبيق
    this.saveToLocalStorage();
  }

  deleteItem(id: number): void {
    this.visionItems = this.visionItems.filter(item => item.id !== id);
    this.saveToLocalStorage();
  }

  closeModal(): void {
    this.isModalOpen = false;
    this.tempImage = null;
    this.targetNote = '';
    this.selectedCategory = this.categories[0];
  }

  private saveToLocalStorage(): void {
    try {
      localStorage.setItem('sakeena_vision_board', JSON.stringify(this.visionItems));
    } catch (error) {
      console.warn('تجاوزت سعة التخزين المحلي، تم الإبقاء على الكارت في العرض الحالي فقط:', error);
    }
  }

  private loadVisionItems(): void {
    try {
      const saved = localStorage.getItem('sakeena_vision_board');
      if (saved) {
        this.visionItems = JSON.parse(saved);
      }
    } catch (err) {
      console.error('فشل قراءة بيانات اللوحة من التخزين المحلي:', err);
    }
  }
}
```

**💡 شرح مختصر للبنية والدور الوظيفي:**  
مكون مسؤول عن معرض الرؤية السنوية. يحتوي على خوارزمية ذكية لضغط وتصغير الصور عبر عنصر `HTMLCanvasElement` (الحد الأقصى للبعد 600px وبجودة JPEG 0.6) لتحويلها لـ Base64 خفيف جداً يمنع تجاوز سعة التخزين المحلي، مع تغليف عمليات الحفظ في `try/catch` للحماية من الانهيار.

---
### 📄 قالب لوحة الرؤية (vision.html) (`src/app/pages/vision/vision.html`)

```html
<div class="card-vision" dir="rtl">

    <!-- الهيدر: العنوان يمين والزرار شمال -->
    <div class="vision-header">
        <div class="text-right">
            <h2 class="text-xl font-bold text-[#274935]">لوحة الرؤية البصرية (vision-board)</h2>
            <p class="text-xs text-stone-500 mt-1">اضيفي صورك الخاصة اللي تعبر ما تتمنيه ف هذه السنه</p>
        </div>

        <div>
            <input type="file" #fileInput id="imageUpload" accept="image/*" class="hidden"
                (change)="onFileSelected($event)" />

            <button type="button" (click)="fileInput.click()"
                class="inline-flex items-center gap-2 px-5 py-2.5 rounded-full text-xs font-semibold text-[#f4efe6] bg-[#274935] hover:bg-[#1d3728] active:scale-95 shadow-sm transition-all cursor-pointer">
                <svg xmlns="http://www.w3.org/2000/svg" class="w-4 h-4 stroke-[2.5]" fill="none" viewBox="0 0 24 24"
                    stroke="currentColor">
                    <path stroke-linecap="round" stroke-linejoin="round" d="M12 4v16m8-8H4" />
                </svg>
                <span>إضافة صورة للوحة</span>
            </button>
        </div>
    </div>

    <!-- شبكة الكروت أو الحالة الفارغة -->
    @if (visionItems.length > 0) {
    <div class="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 w-full mt-4">
        @for (item of visionItems; track item.id) {
        <div
            class="group relative rounded-2xl overflow-hidden bg-[#fbf9f5] shadow-sm border border-stone-200 hover:shadow-md transition-all">

            <button type="button" (click)="deleteItem(item.id)"
                class="absolute top-2 left-2 z-10 w-7 h-7 rounded-full bg-red-600/80 hover:bg-red-700 text-white flex items-center justify-center opacity-0 group-hover:opacity-100 transition shadow cursor-pointer">
                ✕
            </button>

            <div class="w-full h-44 overflow-hidden bg-stone-100">
                <img [src]="item.imageUrl" alt="Vision target"
                    class="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" />
            </div>

            <div
                class="absolute top-2.5 right-2.5 bg-[#274935]/90 text-[#f4efe6] text-[10px] font-medium px-2.5 py-1 rounded-full shadow">
                {{ item.category }}
            </div>

            @if (item.note) {
            <div class="p-2.5 text-right bg-white border-t border-stone-100">
                <p class="text-xs font-medium text-stone-800 truncate">{{ item.note }}</p>
            </div>
            }

        </div>
        }
    </div>
    } @else {
    <div class="flex flex-col items-center justify-center flex-1 py-16 text-stone-400">
        <svg xmlns="http://www.w3.org/2000/svg" class="w-12 h-12 mb-2 stroke-[1.2] text-stone-300" fill="none"
            viewBox="0 0 24 24" stroke="currentColor">
            <path stroke-linecap="round" stroke-linejoin="round"
                d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
        </svg>
        <p class="text-xs">لوحتك فارغة حالياً، اضغطي على "إضافة صورة للوحة" للبدء</p>
    </div>
    }

</div>

<!-- المودال: يقفل عند الضغط خارج المربع الأبيض -->
@if (isModalOpen) {
<div class="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4"
    (click)="closeModal()">

    <div class="bg-white border border-[#274935]/20 rounded-2xl w-full max-w-sm p-5 shadow-2xl space-y-4"
        (click)="$event.stopPropagation()">

        <h3 class="text-base font-bold text-[#274935] text-center">تحديد نوع الهدف للوحة</h3>

        <div class="relative w-full h-40 rounded-xl overflow-hidden shadow-inner border border-stone-200">
            <img [src]="tempImage" alt="Preview" class="w-full h-full object-cover" />
        </div>

        <div class="space-y-1 text-right">
            <label class="text-xs font-semibold text-stone-700">الصورة دي تابعة لأي جانب؟</label>
            <select [(ngModel)]="selectedCategory"
                class="w-full text-xs rounded-lg border border-stone-300 p-2.5 bg-white text-stone-800 focus:outline-none focus:ring-1 focus:ring-[#274935]">
                @for (cat of categories; track cat) {
                <option [value]="cat">{{ cat }}</option>
                }
            </select>
        </div>

        <div class="space-y-1 text-right">
            <label class="text-xs font-semibold text-stone-700">توكيد أو ملاحظة (اختياري)</label>
            <input type="text" [(ngModel)]="targetNote" placeholder="اكتبي ما تتمنين تحقيقه..."
                class="w-full text-xs rounded-lg border border-stone-300 p-2.5 bg-white text-stone-800 focus:outline-none focus:ring-1 focus:ring-[#274935]" />
        </div>

        <div class="flex items-center gap-2 pt-2">
            <button type="button" (click)="saveVisionItem()"
                class="flex-1 py-2.5 rounded-xl text-xs font-bold text-[#f4efe6] bg-[#274935] hover:bg-[#1d3728] active:scale-95 transition shadow cursor-pointer">
                حفظ في اللوحة
            </button>
            <button type="button" (click)="closeModal()"
                class="px-4 py-2.5 rounded-xl text-xs font-semibold text-stone-600 bg-stone-100 hover:bg-stone-200 active:scale-95 transition cursor-pointer">
                إلغاء
            </button>
        </div>

    </div>
</div>
}
```

**💡 شرح مختصر للبنية والدور الوظيفي:**  
يعرض هيدر تفاعلي لرفع الصور مع زر إدخال ملف مخفي، وشبكة صور متجاوبة (Responsive Grid) تعرض صور الأهداف مع شارات التصنيفات وملاحظات التوكيد، بالإضافة لحالة فارغة إرشادية ومودال معاينة وتصنيف الصورة.

---
### 📄 تنسيق لوحة الرؤية (vision.css) (`src/app/pages/vision/vision.css`)

```css
.card-vision {
    display: flex;
    flex-direction: column;
    gap: 20px;
    background-color: rgba(255, 255, 255, 0.9);
    margin: 0 auto;
    width: 65%;
    min-height: 70vh;
    border-radius: 16px;
    padding: 24px;
}

.vision-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    width: 100%;
    padding-bottom: 16px;
    border-bottom: 1px solid #f0eee6;
}

/* ========================================================
   استجابة لوحة الرؤية للشاشات الصغيرة والموبايل (Vision Board Responsive)
   ======================================================== */
@media (max-width: 768px) {
    .card-vision {
        width: 95%;
        padding: 16px;
        min-height: auto;
    }

    .vision-header {
        flex-direction: column;
        align-items: flex-start;
        gap: 12px;
    }

    .vision-header > div:last-child {
        width: 100%;
    }

    .vision-header button {
        width: 100%;
        justify-content: center;
        padding: 10px 16px;
        min-height: 42px;
    }
}

@media (max-width: 480px) {
    .card-vision {
        width: 98%;
        padding: 12px;
    }
}
```

**💡 شرح مختصر للبنية والدور الوظيفي:**  
يضبط أبعاد كارت الرؤية وتنسيق الهيدر، مع ميديا كويري للموبايل تجعل العرض 95% وتكدس الهيدر رأسياً لسهولة رفع الصور والضغط.

---

### 4.4 صفحة نظرة العام التقويمية (Year View Page)

### 📄 متحكم نظرة العام (year-view.ts) (`src/app/pages/year-view/year-view.ts`)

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

**💡 شرح مختصر للبنية والدور الوظيفي:**  
يبني تقويم شهور العام الـ 12 ذاتياً دون أي مكتبات خارجية عبر خوارزمية رياضية تحسب عدد أيام كل شهر وتعالج السنوات الكبيسة، وتضبط إزاحة الأسبوع العربي المبتدئ بالسبت عبر المعادلة `startDayOffset = (firstDayIndex + 1) % 7`، وتوفر دوال التنقل بين الأعوام.

---
### 📄 قالب نظرة العام (year-view.html) (`src/app/pages/year-view/year-view.html`)

```html
<div class="p-6 max-w-7xl mx-auto space-y-6 text-stone-800 cards">

    <!-- Header: شريط التحكم الراقي المتناسق مع خلفية الموقع -->
    <div
        class="flex flex-col sm:flex-row items-center justify-between gap-4 bg-white/90 border border-stone-200/80 rounded-2xl p-5 shadow-sm backdrop-blur-sm">
        <div class="text-right">
            <h2 class="text-2xl font-bold text-stone-800">📅 نظرة العام</h2>
            <p class="text-sm text-stone-500 mt-0.5">
                استعرض أيام وشهور السنة وخطط لأهدافك بكل سكينة
            </p>
        </div>

        <!-- Year Navigation -->
        <div class="year-nav-container flex items-center gap-3">
            <div class="year-selector">
                <button type="button" (click)="goToPreviousYear()" class="year-nav-btn" title="السنة السابقة">
                    &#10095;
                </button>
                <span class="year-display">{{ selectedYear }}</span>
                <button type="button" (click)="goToNextYear()" class="year-nav-btn" title="السنة القادمة">
                    &#10094;
                </button>
            </div>

            <button *ngIf="selectedYear !== currentSystemYear" (click)="goToCurrentYear()"
                class="current-year-reset-btn"
                title="الرجوع للعام الحالي">
                العام الحالي
            </button>
        </div>
    </div>

    <!-- 12 Months Grid -->
    <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
        <div *ngFor="let month of months"
            class="rounded-2xl border transition-all duration-200 p-4 flex flex-col justify-between bg-white shadow-xs hover:shadow-md"
            [ngClass]="{
        'border-emerald-600 ring-2 ring-emerald-500/20 bg-emerald-50/20': month.isCurrentMonth,
        'border-stone-200': !month.isCurrentMonth
      }">

            <!-- رأس الكارت: اسم الشهر والتصنيف -->
            <div>
                <div class="flex items-start justify-between mb-2">
                    <div>
                        <h3 class="text-base font-bold text-stone-800 flex items-center gap-1.5">
                            {{ month.nameAr }}
                            <span class="text-xs font-normal text-stone-400">({{ month.nameEn }})</span>
                        </h3>
                    </div>

                    <span *ngIf="month.isCurrentMonth"
                        class="text-[11px] font-bold px-2 py-0.5 rounded-md bg-emerald-100 text-emerald-800 border border-emerald-300">
                        الشهر الحالي
                    </span>
                    <span *ngIf="month.isPastMonth"
                        class="text-[10px] font-medium px-1.5 py-0.5 rounded bg-stone-100 text-stone-400">
                        مضى
                    </span>
                    <span *ngIf="!month.isCurrentMonth && !month.isPastMonth"
                        class="text-[10px] font-medium px-1.5 py-0.5 rounded bg-amber-50 text-amber-700 border border-amber-200">
                        قادم
                    </span>
                </div>

                <!-- شريط أيام الأسبوع (س، ح، ن...) -->
                <div
                    class="grid grid-cols-7 gap-1 text-center text-[10px] font-semibold text-stone-400 mb-1.5 pb-1 border-b border-stone-100">
                    <span *ngFor="let d of weekDays">{{ d }}</span>
                </div>

                <!-- شبكة أيام الشهر كاملة من 1 لآخر الشهر -->
                <div class="grid grid-cols-7 gap-1 text-center">
                    <!-- مسافات البداية الفاضية -->
                    <div *ngFor="let empty of month.emptyDays" class="h-6"></div>

                    <!-- أيام الشهر الفعلية -->
                    <div *ngFor="let item of month.days"
                        class="h-6 flex items-center justify-center text-xs rounded-md transition-colors" [ngClass]="{
              'bg-emerald-600 text-white font-bold shadow-xs': item.isToday,
              'text-stone-700 hover:bg-stone-100 cursor-pointer': !item.isToday && !month.isPastMonth,
              'text-stone-400': month.isPastMonth && !item.isToday
            }" [title]="'يوم ' + item.dayNumber">
                        {{ item.dayNumber }}
                    </div>
                </div>
            </div>

            <!-- أسفل الكارت: تفاصيل سريعة وزر الانتقال -->
            <div class="mt-4 pt-2.5 border-t border-stone-100 flex items-center justify-between text-xs text-stone-500">
                <span>{{ month.daysCount }} يوم</span>
                <button
                    class="px-2.5 py-1 rounded-lg text-xs font-medium text-emerald-700 hover:bg-emerald-50 border border-transparent hover:border-emerald-200 transition">
                    تفاصيل الشهر ➜
                </button>
            </div>

        </div>
    </div>

</div>
```

**💡 شرح مختصر للبنية والدور الوظيفي:**  
شريط تحكم متقدم لاختيار السنة تم توحيده مع شريط الشهور: كبسولة بيضاء فاخرة بأزرار شيفرون بيج أنيقة وبدون إيموجي زرقاء، مع إبراز رقم السنة بمنتصف الشريط وزر الرجوع للعام الحالي، وشبكة تضم 12 كارت شهري بتصميم مصفوفي جذاب.

---
### 📄 تنسيق نظرة العام (year-view.css) (`src/app/pages/year-view/year-view.css`)

```css
.cards {
    width: 75%;
}

/* ========================================================
   شريط التحكم في السنة المتطابق مع شريط الشهور
   ======================================================== */
.year-selector {
    display: flex;
    align-items: center;
    gap: 18px;
    background: #ffffff;
    padding: 8px 18px;
    border-radius: 14px;
    box-shadow: 0 4px 14px rgba(0, 0, 0, 0.04);
    border: 1px solid #e7e5e4;
}

.year-selector .year-display {
    font-size: 1.25rem;
    font-weight: 700;
    color: #2c3e35;
    min-width: 70px;
    text-align: center;
}

.year-selector .year-nav-btn {
    background: #f4efe6;
    border: none;
    border-radius: 10px;
    width: 36px;
    height: 36px;
    display: flex;
    align-items: center;
    justify-content: center;
    cursor: pointer;
    font-size: 1rem;
    color: #3b5344;
    transition: all 0.2s ease;
}

.year-selector .year-nav-btn:hover {
    background: #e2dad0;
    transform: scale(1.05);
}

.current-year-reset-btn {
    background: #2d6a4f;
    color: #ffffff;
    border: none;
    padding: 8px 14px;
    border-radius: 10px;
    font-size: 0.8rem;
    font-weight: 600;
    cursor: pointer;
    transition: all 0.2s ease;
    box-shadow: 0 2px 6px rgba(45, 106, 79, 0.15);
    white-space: nowrap;
}

.current-year-reset-btn:hover {
    background: #1b4332;
    transform: scale(1.03);
}

/* ========================================================
   استجابة صفحة نظرة العام للموبايل (Year View Responsive)
   ======================================================== */
@media (max-width: 768px) {
    .cards {
        width: 96% !important;
        padding: 12px !important;
        margin: 10px auto !important;
    }

    .year-nav-container {
        width: 100%;
        justify-content: center;
        flex-wrap: wrap;
    }

    .year-selector {
        padding: 6px 14px;
        gap: 14px;
    }

    .year-selector .year-display {
        font-size: 1.15rem;
        min-width: 60px;
    }
}

@media (max-width: 480px) {
    .cards {
        width: 98% !important;
        padding: 8px !important;
    }

    .year-selector {
        padding: 6px 10px;
        gap: 10px;
    }

    .year-selector .year-nav-btn {
        width: 32px;
        height: 32px;
    }
}
```

**💡 شرح مختصر للبنية والدور الوظيفي:**  
تنسيق متطابق مع شريط الشهور (`year-selector`)، كبسولة بيضاء ذات حواف مستديرة وظلال ناعمة، مع ميديا كويري تمنح الحاوية عرض 96% وتعدل المسافات الداخلية على الموبايل.

---

### 4.5 صفحة تخطيط الشهر والتقويم (Month Plan Page)

### 📄 متحكم تخطيط الشهر (month-plan.ts) (`src/app/pages/month-plan/month-plan.ts`)

```typescript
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
```

**💡 شرح مختصر للبنية والدور الوظيفي:**  
يرتبط مباشرة بـ `MonthStateService`؛ يولد مصفوفة أيام التقويم ديناميكياً باستخدام الإشارة المحسوبة `calendarDays = computed(...)`، ويقرأ المواعيد المسجلة لكل يوم بمفتاح خاص من `localStorage`، ويوفر إضافة وحذف المواعيد في نافذة منبثقة تفاعلية.

---
### 📄 قالب تخطيط الشهر (month-plan.html) (`src/app/pages/month-plan/month-plan.html`)

```html
<div class="calendar-container">
    <!-- رأس التقويم والتنقل -->
    <div class="calendar-header">
        <div class="month-selector">
            <button class="nav-btn" (click)="monthService.prevMonth()">&#10095;</button>
            <h2>{{ monthService.currentMonthLabel() }}</h2>
            <button class="nav-btn" (click)="monthService.nextMonth()">&#10094;</button>
        </div>
    </div>

    <!-- أسماء أيام الأسبوع -->
    <div class="weekdays-grid">
        @for (dayName of weekDays; track dayName) {
        <div class="weekday-cell">
            {{ dayName }}
        </div>
        }
    </div>

    <!-- شبكة الأيام -->
    <div class="days-grid">
        @for (day of calendarDays(); track day.date.toISOString()) {
        <div class="day-cell" [class.other-month]="!day.isCurrentMonth" [class.today]="day.isToday"
            (click)="openDayEvents(day)">
            @if (day.isCurrentMonth) {
            <div class="day-number">
                {{ day.dayNumber }}
            </div>

            <!-- المواعيد المسجلة في اليوم -->
            <div class="events-preview">
                @for (ev of day.events; track $index) {
                <span class="event-badge">{{ ev }}</span>
                }
            </div>
            }
        </div>
        }
    </div>

    <!-- Modal / نافذة سريعة لإضافة وحذف المواعيد -->
    @if (selectedDay) {
    <div class="event-modal-backdrop" (click)="selectedDay = null">
        <div class="event-modal" (click)="$event.stopPropagation()">
            <h3>مواعيد يوم {{ selectedDay.dayNumber }} {{ monthService.currentMonthLabel() }}</h3>

            <div class="events-list">
                @if (selectedDay.events.length === 0) {
                <p class="empty-msg">لا توجد مواعيد مسجلة لهذا اليوم</p>
                } @else {
                @for (ev of selectedDay.events; track $index) {
                <div class="event-item">
                    <span class="event-text">• {{ ev }}</span>
                    <button class="delete-btn" (click)="deleteEvent($index, $event)" title="حذف الموعد">✕</button>
                </div>
                }
                }
            </div>

            <div class="add-event-box">
                <input type="text" [(ngModel)]="newEventTitle" placeholder="أضف موعد أو مهمة..."
                    (keyup.enter)="addEvent()" />
                <button (click)="addEvent()">إضافة</button>
            </div>

            <button class="close-btn" (click)="selectedDay = null">إغلاق</button>
        </div>
    </div>
    }
</div>
```

**💡 شرح مختصر للبنية والدور الوظيفي:**  
جدول تقويمي كلاسيكي مع شريط أسماء أيام الأسبوع وخلايا الأيام التي تُظهر أرقام الأيام وشارات المواعيد، مع مودال لإضافة وحذف مواعيد اليوم المختار عند النقر.

---
### 📄 تنسيق تخطيط الشهر (month-plan.css) (`src/app/pages/month-plan/month-plan.css`)

```css
.calendar-container {
    padding: 24px;
    direction: rtl;
    font-family: inherit;
    width: 70%;
    margin: 0 auto;
}

.calendar-container .calendar-header {
    display: flex;
    justify-content: center;
    align-items: center;
    margin-bottom: 24px;
}

.calendar-container .calendar-header .month-selector {
    display: flex;
    align-items: center;
    gap: 20px;
    background: #ffffff;
    padding: 8px 18px;
    border-radius: 14px;
    box-shadow: 0 4px 14px rgba(0, 0, 0, 0.04);
}

.calendar-container .calendar-header .month-selector h2 {
    font-size: 1.35rem;
    margin: 0;
    min-width: 170px;
    text-align: center;
    font-weight: 700;
    color: #2c3e35;
}

.calendar-container .calendar-header .month-selector .nav-btn {
    background: #f4efe6;
    border: none;
    border-radius: 10px;
    width: 36px;
    height: 36px;
    display: flex;
    align-items: center;
    justify-content: center;
    cursor: pointer;
    font-size: 1rem;
    color: #3b5344;
    transition: all 0.2s ease;
}

.calendar-container .calendar-header .month-selector .nav-btn:hover {
    background: #e2dad0;
    transform: scale(1.05);
}

.calendar-container .weekdays-grid {
    display: grid;
    grid-template-columns: repeat(7, 1fr);
    text-align: center;
    font-weight: 700;
    margin-bottom: 12px;
    color: #5f6c63;
    font-size: 0.95rem;
}

.calendar-container .days-grid {
    display: grid;
    grid-template-columns: repeat(7, 1fr);
    gap: 12px;
}

.calendar-container .days-grid .day-cell {
    min-height: 100px;
    background: #ffffff;
    border: 1px solid rgba(0, 0, 0, 0.05);
    border-radius: 14px;
    padding: 10px;
    cursor: pointer;
    display: flex;
    flex-direction: column;
    transition: all 0.25s cubic-bezier(0.4, 0, 0.2, 1);
    position: relative;
    box-shadow: 0 2px 6px rgba(0, 0, 0, 0.02);
}

.calendar-container .days-grid .day-cell:hover {
    transform: translateY(-2px);
    box-shadow: 0 6px 16px rgba(0, 0, 0, 0.06);
    border-color: #c9d8ce;
}

.calendar-container .days-grid .day-cell.other-month {
    background: #fbfbf9;
    opacity: 0.35;
    cursor: default;
    border-color: transparent;
    box-shadow: none;
}

.calendar-container .days-grid .day-cell.other-month:hover {
    transform: none;
}

/* تأثير اللمبة والوهج لليوم الحالي (Today Glow) */
.calendar-container .days-grid .day-cell.today {
    background: linear-gradient(145deg, #ffffff, #f1f8f3);
    border: 2px solid #2d6a4f;
    box-shadow: 0 0 15px rgba(45, 106, 79, 0.28), 0 4px 12px rgba(45, 106, 79, 0.12);
    animation: todayGlow 3s infinite alternate ease-in-out;
}

@keyframes todayGlow {
    0% {
        box-shadow: 0 0 10px rgba(45, 106, 79, 0.2), inset 0 0 6px rgba(45, 106, 79, 0.05);
    }

    100% {
        box-shadow: 0 0 20px rgba(45, 106, 79, 0.4), inset 0 0 10px rgba(45, 106, 79, 0.1);
    }
}

.calendar-container .days-grid .day-cell .day-number {
    font-weight: 700;
    font-size: 0.95rem;
    color: #333;
    margin-bottom: 6px;
    display: inline-block;
    align-self: flex-start;
}

.calendar-container .days-grid .day-cell.today .day-number {
    color: #1b4332;
    background: #d8f3dc;
    padding: 1px 7px;
    border-radius: 6px;
}

.calendar-container .days-grid .day-cell .events-preview {
    display: flex;
    flex-direction: column;
    gap: 4px;
    overflow: hidden;
}

.calendar-container .days-grid .day-cell .events-preview .event-badge {
    background: #e8f5ed;
    color: #245840;
    font-size: 0.78rem;
    font-weight: 500;
    padding: 3px 8px;
    border-radius: 6px;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
    border-right: 3px solid #2d6a4f;
}

/* Modal Styles */
.event-modal-backdrop {
    position: fixed;
    inset: 0;
    background: rgba(20, 25, 22, 0.45);
    backdrop-filter: blur(4px);
    display: flex;
    align-items: center;
    justify-content: center;
    z-index: 999;
}

.event-modal-backdrop .event-modal {
    background: #ffffff;
    padding: 24px;
    border-radius: 18px;
    width: 400px;
    max-width: 90%;
    box-shadow: 0 12px 32px rgba(0, 0, 0, 0.15);
    animation: modalIn 0.2s ease-out;
}

@keyframes modalIn {
    from {
        opacity: 0;
        transform: scale(0.95);
    }

    to {
        opacity: 1;
        transform: scale(1);
    }
}

.event-modal-backdrop .event-modal h3 {
    margin: 0 0 16px 0;
    font-size: 1.15rem;
    font-weight: 700;
    color: #21352a;
}

.event-modal-backdrop .event-modal .events-list {
    max-height: 180px;
    overflow-y: auto;
    margin-bottom: 16px;
    padding-left: 4px;
}

.event-modal-backdrop .event-modal .events-list .empty-msg {
    color: #8c968f;
    font-size: 0.9rem;
    text-align: center;
    margin: 14px 0;
}

.event-modal-backdrop .event-modal .events-list .event-item {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 8px 10px;
    border-radius: 8px;
    margin-bottom: 6px;
    background: #f8faf8;
    font-size: 0.9rem;
    color: #2c3e35;
}

.event-modal-backdrop .event-modal .events-list .event-item .delete-btn {
    background: transparent;
    border: none;
    color: #d90429;
    cursor: pointer;
    padding: 2px 6px;
    border-radius: 4px;
    font-size: 0.85rem;
    transition: background 0.2s;
}

.event-modal-backdrop .event-modal .events-list .event-item .delete-btn:hover {
    background: #ffe3e3;
}

.event-modal-backdrop .event-modal .add-event-box {
    display: flex;
    gap: 8px;
    margin-bottom: 14px;
}

.event-modal-backdrop .event-modal .add-event-box input {
    flex: 1;
    padding: 10px 14px;
    border: 1.5px solid #dbe3dd;
    border-radius: 10px;
    outline: none;
    font-size: 0.9rem;
}

.event-modal-backdrop .event-modal .add-event-box input:focus {
    border-color: #2d6a4f;
}

.event-modal-backdrop .event-modal .add-event-box button {
    background: #2d6a4f;
    color: #fff;
    border: none;
    padding: 10px 16px;
    border-radius: 10px;
    cursor: pointer;
    font-weight: 600;
    transition: background 0.2s;
}

.event-modal-backdrop .event-modal .add-event-box button:hover {
    background: #1b4332;
}

.event-modal-backdrop .event-modal .close-btn {
    width: 100%;
    background: #f1f3f1;
    color: #555;
    border: none;
    padding: 10px;
    border-radius: 10px;
    cursor: pointer;
    font-weight: 600;
}

.event-modal-backdrop .event-modal .close-btn:hover {
    background: #e4e7e4;
}

/* ========================================================
   استجابة تخطيط الشهر والتقويم للموبايل (Month Plan Responsive)
   ======================================================== */
@media (max-width: 768px) {
    .calendar-container {
        width: 98% !important;
        padding: 12px 6px !important;
        margin: 0 auto;
    }

    .calendar-container .calendar-header {
        margin-bottom: 14px;
    }

    .calendar-container .calendar-header .month-selector {
        gap: 12px;
        padding: 6px 14px;
    }

    .calendar-container .calendar-header .month-selector h2 {
        font-size: 1.1rem;
        min-width: 130px;
    }

    .calendar-container .weekdays-grid {
        margin-bottom: 6px;
    }

    .calendar-container .weekdays-grid .weekday-cell {
        font-size: 0.75rem;
        padding: 2px 0;
    }

    .calendar-container .days-grid {
        gap: 4px;
    }

    .calendar-container .days-grid .day-cell {
        min-height: 62px;
        padding: 4px;
        border-radius: 8px;
    }

    .calendar-container .days-grid .day-cell .day-number {
        font-size: 0.75rem;
    }

    .calendar-container .days-grid .day-cell .events-preview .event-badge {
        font-size: 0.65rem;
        padding: 2px 4px;
        border-radius: 4px;
        margin-bottom: 2px;
        line-height: 1.1;
    }

    .event-modal-backdrop .event-modal {
        width: 94%;
        padding: 18px 14px;
        border-radius: 16px;
    }

    .event-modal-backdrop .event-modal h3 {
        font-size: 1.1rem;
    }
}

@media (max-width: 480px) {
    .calendar-container {
        width: 100% !important;
        padding: 8px 3px !important;
    }

    .calendar-container .days-grid {
        gap: 3px;
    }

    .calendar-container .days-grid .day-cell {
        min-height: 56px;
        padding: 2px;
    }

    .calendar-container .weekdays-grid .weekday-cell {
        font-size: 0.68rem;
    }
}
```

**💡 شرح مختصر للبنية والدور الوظيفي:**  
تنسيقات تقويم حائط مكتبي هادئ؛ مجهز بالكامل للموبايل بتقليص ارتفاع الخلايا (62px) وتقليل الفجوة (4px) وتنسيق شارات المواعيد بحجم مريح دون كسر العرض.

---

### 4.6 صفحة متتبع العادات والوزن والمراجعة (Habits Page)

### 📄 متحكم متتبع العادات والتقييم (habits.ts) (`src/app/pages/habits/habits.ts`)

```typescript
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
```

**💡 شرح مختصر للبنية والدور الوظيفي:**  
يدير التخطيط الشهري الشامل؛ يحسب عدد أيام الشهر المختار تلقائياً (28 إلى 31 يوماً)، ويحمل ويسجل بيانات الشهر (`MonthlyGoalData`) بمفتاح الشهر النشط، ويتيح إضافة وتعديل أهداف الأركان الأربعة، وتفعيل/إلغاء خانات العادات اليومية لكل يوم في الشهر، وحفظ إجابات أسئلة التقييم ومتابعة الوزن.

---
### 📄 قالب متتبع العادات والتقييم (habits.html) (`src/app/pages/habits/habits.html`)

```html
<div class="monthly-goals-wrapper" dir="rtl">

    <!-- شريط التنقل بين الشهور -->
    <header class="month-navigator">
        <button type="button" (click)="monthstate.nextMonth()" class="nav-btn" aria-label="الشهر القادم">
            <span>❮</span>
        </button>

        <div class="month-title">
            <h2>{{ monthstate.currentMonthLabel() }}</h2>
            <span class="subtitle">خطة ومراجعة الشهر</span>
        </div>

        <button type="button" (click)="monthstate.prevMonth()" class="nav-btn" aria-label="الشهر السابق">
            <span>❯</span>
        </button>
    </header>

    <!-- كارت متابعة الوزن -->
    <section class="weight-tracker-card">
        <div class="weight-label">
            <span class="icon">⚖️</span>
            <span class="text">متابعة الوزن</span>
        </div>
        <div class="weight-inputs">
            <label>
                <span>أول الشهر:</span>
                <input type="number" step="0.1" [(ngModel)]="monthlyData().weightStart" (ngModelChange)="saveData()"
                    placeholder="كجم" />
            </label>
            <label>
                <span>آخر الشهر:</span>
                <input type="number" step="0.1" [(ngModel)]="monthlyData().weightEnd" (ngModelChange)="saveData()"
                    placeholder="كجم" />
            </label>
        </div>
    </section>

    <!-- شبكة الأركان الأربعة -->
    <section class="pillars-grid">

        <!-- الجانب الديني -->
        <article class="pillar-box">
            <div class="pillar-header">
                <div class="pillar-title">
                    <span class="icon">🕌</span>
                    <h3>الجانب الديني</h3>
                </div>
                <span class="count-badge">{{ monthlyData().pillars.religious.length }}</span>
            </div>
            <div class="goals-content">
                @for (g of monthlyData().pillars.religious; track g.id) {
                <div class="goal-item">
                    <label class="goal-check">
                        <input type="checkbox" [checked]="g.completed" (change)="toggleGoal('religious', g.id)" />
                        <span [class.completed]="g.completed">{{ g.title }}</span>
                    </label>
                    <button type="button" (click)="removeGoal('religious', g.id)" class="del-btn">✕</button>
                </div>
                }
            </div>
            <button type="button" class="add-goal-btn" (click)="openAddModal('religious')">
                <span>+</span> أضف هدفاً...
            </button>
        </article>

        <!-- الصحة واللياقة -->
        <article class="pillar-box">
            <div class="pillar-header">
                <div class="pillar-title">
                    <span class="icon">💪</span>
                    <h3>الصحة واللياقة</h3>
                </div>
                <span class="count-badge">{{ monthlyData().pillars.healthFitness.length }}</span>
            </div>
            <div class="goals-content">
                @for (g of monthlyData().pillars.healthFitness; track g.id) {
                <div class="goal-item">
                    <label class="goal-check">
                        <input type="checkbox" [checked]="g.completed" (change)="toggleGoal('healthFitness', g.id)" />
                        <span [class.completed]="g.completed">{{ g.title }}</span>
                    </label>
                    <button type="button" (click)="removeGoal('healthFitness', g.id)" class="del-btn">✕</button>
                </div>
                }
            </div>
            <button type="button" class="add-goal-btn" (click)="openAddModal('healthFitness')">
                <span>+</span> أضف هدفاً...
            </button>
        </article>

        <!-- الشغل والمذاكرة -->
        <article class="pillar-box">
            <div class="pillar-header">
                <div class="pillar-title">
                    <span class="icon">💻</span>
                    <h3>الشغل والمذاكرة</h3>
                </div>
                <span class="count-badge">{{ monthlyData().pillars.learningCareer.length }}</span>
            </div>
            <div class="goals-content">
                @for (g of monthlyData().pillars.learningCareer; track g.id) {
                <div class="goal-item">
                    <label class="goal-check">
                        <input type="checkbox" [checked]="g.completed" (change)="toggleGoal('learningCareer', g.id)" />
                        <span [class.completed]="g.completed">{{ g.title }}</span>
                    </label>
                    <button type="button" (click)="removeGoal('learningCareer', g.id)" class="del-btn">✕</button>
                </div>
                }
            </div>
            <button type="button" class="add-goal-btn" (click)="openAddModal('learningCareer')">
                <span>+</span> أضف هدفاً...
            </button>
        </article>

        <!-- الجانب الشخصي -->
        <article class="pillar-box">
            <div class="pillar-header">
                <div class="pillar-title">
                    <span class="icon">🌱</span>
                    <h3>الجانب الشخصي</h3>
                </div>
                <span class="count-badge">{{ monthlyData().pillars.personalMindset.length }}</span>
            </div>
            <div class="goals-content">
                @for (g of monthlyData().pillars.personalMindset; track g.id) {
                <div class="goal-item">
                    <label class="goal-check">
                        <input type="checkbox" [checked]="g.completed" (change)="toggleGoal('personalMindset', g.id)" />
                        <span [class.completed]="g.completed">{{ g.title }}</span>
                    </label>
                    <button type="button" (click)="removeGoal('personalMindset', g.id)" class="del-btn">✕</button>
                </div>
                }
            </div>
            <button type="button" class="add-goal-btn" (click)="openAddModal('personalMindset')">
                <span>+</span> أضف هدفاً...
            </button>
        </article>

    </section>

    <!-- متتبع العادات اليومي -->
    <section class="habit-tracker-section">
        <div class="tracker-header">
            <div class="title-quote">
                <h3><span class="icon">📊</span> متتبع العادات اليومي (Habit Tracker)</h3>
                <p class="quote">"التحول الحقيقي لا يصنعه الحماس العابر، بل الالتزام اليومي الذي تثبته في خانة بعد خانة"
                </p>
            </div>
            <div class="add-habit-inline">
                <input #newHabitInput (keyup.enter)="addHabit(newHabitInput)" placeholder="اسم عادة جديدة..." />
                <button type="button" (click)="addHabit(newHabitInput)">إضافة عادة</button>
            </div>
        </div>

        <div class="tracker-table-wrapper">
            <table class="habit-table">
                <thead>
                    <tr>
                        <th class="habit-name-col">العادة / النشاط</th>
                        @for (day of daysArray(); track day) {
                        <th class="day-col">{{ day }}</th>
                        }
                        <th class="action-col"></th>
                    </tr>
                </thead>
                <tbody>
                    @for (h of monthlyData().habits; track h.id; let hIndex = $index) {
                    <tr>
                        <td class="habit-name-cell">{{ h.name }}</td>
                        @for (day of daysArray(); track day; let dIndex = $index) {
                        <td class="day-cell">
                            <input type="checkbox" [checked]="h.daysCompleted[dIndex]"
                                (change)="toggleHabitDay(hIndex, dIndex)" />
                        </td>
                        }
                        <td class="action-cell">
                            <button type="button" (click)="removeHabit(hIndex)" class="del-btn">✕</button>
                        </td>
                    </tr>
                    }
                </tbody>
            </table>
        </div>
    </section>

    <!-- أسئلة التقييم ومراجعة الشهر -->
    <section class="review-section">
        <div class="review-header">
            <div class="review-title">
                <span class="icon">📝</span>
                <div>
                    <h3>مراجعة وتقييم الشهر</h3>
                    <p>تفريغ صريح للنتائج واستخلاص الدروس</p>
                </div>
            </div>
        </div>

        <div class="questions-grid">
            <div class="question-field">
                <label>إيه اللي اكتسبته واتعلمته في الشهر ده؟</label>
                <textarea [(ngModel)]="monthlyData().review.gainedSkills" (ngModelChange)="saveData()" rows="3"
                    placeholder="مهارات، أفكار، إدراك جديد..."></textarea>
            </div>

            <div class="question-field">
                <label>إيه أكبر إنجازاتك اللي فخورة بيها الشهر ده؟</label>
                <textarea [(ngModel)]="monthlyData().review.achievements" (ngModelChange)="saveData()" rows="3"
                    placeholder="مشاريع منتهية، استمرارية، التزام..."></textarea>
            </div>

            <div class="question-field">
                <label>إيه اللي كان المفروض يخلص ومنجزتيهوش؟</label>
                <textarea [(ngModel)]="monthlyData().review.uncompleted" (ngModelChange)="saveData()" rows="3"
                    placeholder="أهداف مؤجلة أو ناقصة..."></textarea>
            </div>

            <div class="question-field">
                <label>إيه العائق أو السبب في عدم الإنجاز؟</label>
                <textarea [(ngModel)]="monthlyData().review.obstacles" (ngModelChange)="saveData()" rows="3"
                    placeholder="إدارة وقت، تسويف، ظروف طارئة..."></textarea>
            </div>
        </div>

        <div class="question-field full-width">
            <label>إيه شعورك العام تجاه الشهر ده ومستوى رضاكِ عن نفسك؟</label>
            <textarea [(ngModel)]="monthlyData().review.feelingsAndReflection" (ngModelChange)="saveData()" rows="2"
                placeholder="كلمتين صريحتين تلخص حالتك النفسية مع نهاية الشهر..."></textarea>
        </div>
    </section>

    <!-- مودال إضافة هدف -->
    @if (isModalOpen()) {
    <div class="modal-backdrop" (click)="closeModal()">
        <div class="modal-card" (click)="$event.stopPropagation()">
            <div class="modal-header">
                <h4>إضافة هدف جديد</h4>
                <button type="button" class="close-x" (click)="closeModal()">✕</button>
            </div>
            <div class="modal-body">
                <label>اسم الهدف أو المهمة:</label>
                <input type="text" [ngModel]="modalGoalTitle()" (ngModelChange)="modalGoalTitle.set($event)"
                    (keyup.enter)="confirmAddGoal()" placeholder="اكتبي هدفك للشهر ده..." autofocus />
            </div>
            <div class="modal-actions">
                <button type="button" class="btn-cancel" (click)="closeModal()">إلغاء</button>
                <button type="button" class="btn-save" (click)="confirmAddGoal()">حفظ الهدف</button>
            </div>
        </div>
    </div>
    }

</div>
```

**💡 شرح مختصر للبنية والدور الوظيفي:**  
يتضمن: كارت متابعة الوزن في أول وآخر الشهر، شبكة الأركان الأربعة مع عدادات الأهداف وأزرار إضافتها وشطبها، جدول متتبع العادات الشهري المتكامل مع شريط أسماء الأيام، وقسم مراجعة وتقييم الشهر بأسئلته الخمسة الصريحة ومودال إضافة هدف جديد.

---
### 📄 تنسيق متتبع العادات والتقييم (habits.css) (`src/app/pages/habits/habits.css`)

```css
.monthly-goals-wrapper {
    max-width: 1140px;
    margin: 0 auto;
    padding: 1.75rem 1.25rem 4rem;
    display: flex;
    flex-direction: column;
    gap: 1.75rem;
    color: #244534;
    font-family: inherit;
}

/* ========================================================
   البوردر الملون بدرجات هوية سكينة (أخضر زيتي + بيج + ذهبي مطفي)
   ======================================================== */
.month-navigator,
.weight-tracker-card,
.pillar-box,
.habit-tracker-section,
.review-section {
    position: relative;
    border-radius: 1.35rem;
    background-color: #ffffff;
    border: 2px solid transparent;
    background-clip: padding-box, border-box;
    background-origin: padding-box, border-box;
    background-image:
        linear-gradient(#ffffff, #ffffff),
        linear-gradient(135deg, #244534, #829a88, #c5a880, #efe9dc, #244534);
    background-size: 100% 100%, 300% 300%;
    animation: sakeenaBorder 7s ease-in-out infinite;
    box-shadow: 0 8px 24px rgba(36, 69, 52, 0.05);
    transition: transform 0.25s ease, box-shadow 0.25s ease;
}

.month-navigator:hover,
.weight-tracker-card:hover,
.pillar-box:hover,
.habit-tracker-section:hover,
.review-section:hover {
    transform: translateY(-2px);
    box-shadow: 0 12px 28px rgba(36, 69, 52, 0.1);
}

@keyframes sakeenaBorder {
    0% {
        background-position: 0% 50%, 0% 50%;
    }

    50% {
        background-position: 0% 50%, 100% 50%;
    }

    100% {
        background-position: 0% 50%, 0% 50%;
    }
}

/* ========================================================
   1. شريط التنقل
   ======================================================== */
.month-navigator {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 0.9rem 1.75rem;
}

.month-navigator .nav-btn {
    background: #f7f4ee;
    border: 1px solid #efe9dc;
    width: 2.5rem;
    height: 2.5rem;
    border-radius: 50%;
    cursor: pointer;
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 1rem;
    color: #244534;
    transition: all 0.2s ease;
}

.month-navigator .nav-btn:hover {
    background: #244534;
    color: #ffffff;
    border-color: #244534;
    transform: scale(1.08);
}

.month-navigator .month-title {
    text-align: center;
}

.month-navigator .month-title h2 {
    margin: 0;
    font-size: 1.35rem;
    font-weight: 800;
    color: #244534;
}

.month-navigator .month-title .subtitle {
    font-size: 0.775rem;
    color: #829a88;
    font-weight: 600;
}

/* ========================================================
   2. كارت الوزن
   ======================================================== */
.weight-tracker-card {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 1rem 1.75rem;
}

.weight-tracker-card .weight-label {
    display: flex;
    align-items: center;
    gap: 0.65rem;
    font-size: 0.95rem;
    font-weight: 800;
    color: #244534;
}

.weight-tracker-card .weight-inputs {
    display: flex;
    gap: 1.5rem;
}

.weight-tracker-card .weight-inputs label {
    display: flex;
    align-items: center;
    gap: 0.6rem;
    font-size: 0.85rem;
    color: #4a5d51;
    font-weight: 600;
}

.weight-tracker-card .weight-inputs input {
    width: 5.5rem;
    padding: 0.45rem 0.65rem;
    text-align: center;
    border: 1.5px solid #efe9dc;
    border-radius: 0.75rem;
    outline: none;
    background: #fdfcf9;
    color: #244534;
    font-weight: 700;
    transition: all 0.2s;
}

.weight-tracker-card .weight-inputs input:focus {
    border-color: #244534;
    background: #ffffff;
    box-shadow: 0 0 0 3px rgba(36, 69, 52, 0.1);
}

/* ========================================================
   3. شبكة الأركان الأربعة
   ======================================================== */
.pillars-grid {
    display: grid;
    grid-template-columns: repeat(2, 1fr);
    gap: 1.5rem;
}

@media (max-width: 820px) {
    .pillars-grid {
        grid-template-columns: 1fr;
    }
}

.pillar-box {
    padding: 1.35rem;
    display: flex;
    flex-direction: column;
    min-height: 230px;
}

.pillar-box .pillar-header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    border-bottom: 1.5px solid #f7f4ee;
    padding-bottom: 0.85rem;
}

.pillar-box .pillar-title {
    display: flex;
    align-items: center;
    gap: 0.55rem;
}

.pillar-box .pillar-title h3 {
    margin: 0;
    font-size: 1rem;
    font-weight: 800;
    color: #244534;
}

.pillar-box .count-badge {
    font-size: 0.75rem;
    font-weight: 700;
    background: #f7f4ee;
    color: #244534;
    padding: 0.2rem 0.65rem;
    border-radius: 999px;
    border: 1px solid #efe9dc;
}

.pillar-box .goals-content {
    flex: 1;
    display: flex;
    flex-direction: column;
    gap: 0.55rem;
    padding: 0.85rem 0;
    max-height: 165px;
    overflow-y: auto;
}

.pillar-box .goal-item {
    display: flex;
    align-items: center;
    justify-content: space-between;
    background: #fbf9f5;
    padding: 0.55rem 0.85rem;
    border-radius: 0.75rem;
    font-size: 0.85rem;
    border: 1px solid #f2ede4;
    transition: all 0.2s;
}

.pillar-box .goal-item:hover {
    background: #f7f4ee;
}

.pillar-box .goal-item .goal-check {
    display: flex;
    align-items: center;
    gap: 0.65rem;
    cursor: pointer;
    flex: 1;
}

.pillar-box .goal-item input[type="checkbox"] {
    cursor: pointer;
    accent-color: #244534;
    width: 17px;
    height: 17px;
}

.pillar-box .goal-item .completed {
    text-decoration: line-through;
    color: #a4b3a9;
}

.pillar-box .goal-item .del-btn {
    background: transparent;
    border: none;
    color: #c8d3cc;
    cursor: pointer;
    font-size: 0.95rem;
    padding: 0.2rem 0.4rem;
}

.pillar-box .goal-item .del-btn:hover {
    color: #b91c1c;
}

.pillar-box .add-goal-btn {
    margin-top: auto;
    width: 100%;
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 0.45rem;
    background: #fbf9f5;
    border: 1.5px dashed #dcd3c4;
    border-radius: 0.85rem;
    padding: 0.65rem;
    color: #556b5e;
    font-size: 0.85rem;
    font-weight: 700;
    cursor: pointer;
    transition: all 0.2s;
}

.pillar-box .add-goal-btn:hover {
    background: #f7f4ee;
    border-color: #244534;
    color: #244534;
}

/* ========================================================
   4. متتبع العادات اليومي (Habit Tracker)
   ======================================================== */
.habit-tracker-section {
    padding: 1.6rem;
    display: flex;
    flex-direction: column;
    gap: 1.35rem;
}

.habit-tracker-section .tracker-header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    flex-wrap: wrap;
    gap: 1.25rem;
    border-bottom: 1.5px solid #f7f4ee;
    padding-bottom: 1.1rem;
}

.habit-tracker-section .title-quote h3 {
    margin: 0;
    font-size: 1.1rem;
    font-weight: 800;
    color: #244534;
}

.habit-tracker-section .title-quote .quote {
    margin: 0.35rem 0 0;
    font-size: 0.8rem;
    color: #718779;
    font-style: italic;
}

.habit-tracker-section .add-habit-inline {
    display: flex;
    gap: 0.5rem;
}

.habit-tracker-section .add-habit-inline input {
    padding: 0.55rem 0.95rem;
    border: 1.5px solid #efe9dc;
    border-radius: 0.75rem;
    font-size: 0.825rem;
    outline: none;
    background: #fdfcf9;
    color: #244534;
    transition: all 0.2s;
}

.habit-tracker-section .add-habit-inline input:focus {
    background: #ffffff;
    border-color: #244534;
}

.habit-tracker-section .add-habit-inline button {
    background: #244534;
    color: #ffffff;
    border: none;
    padding: 0.55rem 1.1rem;
    border-radius: 0.75rem;
    font-size: 0.825rem;
    font-weight: 700;
    cursor: pointer;
    transition: transform 0.15s, background 0.2s;
}

.habit-tracker-section .add-habit-inline button:hover {
    background: #1b3527;
    transform: translateY(-1px);
}

.tracker-table-wrapper {
    overflow-x: auto;
    border-radius: 0.95rem;
    border: 1px solid #efe9dc;
    background: #fdfcf9;
}

.habit-table {
    width: 100%;
    border-collapse: collapse;
    font-size: 0.785rem;
}

.habit-table th,
.habit-table td {
    padding: 0.65rem 0.35rem;
    text-align: center;
    border: 1px solid #f2ede4;
}

.habit-table thead th {
    background: #f7f4ee;
    color: #244534;
    font-weight: 700;
}

.habit-table .habit-name-col,
.habit-table .habit-name-cell {
    text-align: right;
    min-width: 175px;
    font-weight: 700;
    color: #244534;
    padding-right: 1.1rem;
    background: #ffffff;
}

.habit-table .day-col {
    min-width: 27px;
}

.habit-table .day-cell input[type="checkbox"] {
    cursor: pointer;
    accent-color: #244534;
    width: 16px;
    height: 16px;
}

.habit-table .action-cell .del-btn {
    background: transparent;
    border: none;
    color: #c8d3cc;
    cursor: pointer;
    font-size: 0.9rem;
}

.habit-table .action-cell .del-btn:hover {
    color: #b91c1c;
}

/* ========================================================
   5. قسم مراجعة وتقييم الشهر
   ======================================================== */
.review-section {
    padding: 1.6rem;
    display: flex;
    flex-direction: column;
    gap: 1.35rem;
}

.review-section .review-header {
    border-bottom: 1.5px solid #f7f4ee;
    padding-bottom: 1rem;
}

.review-section .review-title {
    display: flex;
    align-items: center;
    gap: 0.75rem;
}

.review-section .review-title h3 {
    margin: 0;
    font-size: 1.1rem;
    font-weight: 800;
    color: #244534;
}

.review-section .review-title p {
    margin: 0.25rem 0 0;
    font-size: 0.8rem;
    color: #829a88;
}

.review-section .questions-grid {
    display: grid;
    grid-template-columns: repeat(2, 1fr);
    gap: 1.35rem;
}

@media (max-width: 820px) {
    .review-section .questions-grid {
        grid-template-columns: 1fr;
    }
}

.review-section .question-field {
    display: flex;
    flex-direction: column;
    gap: 0.5rem;
}

.review-section .question-field.full-width {
    width: 100%;
}

.review-section .question-field label {
    font-size: 0.85rem;
    font-weight: 700;
    color: #355a45;
}

.review-section .question-field textarea {
    width: 100%;
    box-sizing: border-box;
    padding: 0.75rem 1rem;
    background: #fbf9f5;
    border: 1.5px solid #efe9dc;
    border-radius: 0.85rem;
    font-size: 0.825rem;
    font-family: inherit;
    resize: vertical;
    outline: none;
    line-height: 1.55;
    color: #244534;
    transition: all 0.2s;
}

.review-section .question-field textarea:focus {
    background: #ffffff;
    border-color: #244534;
    box-shadow: 0 0 0 3px rgba(36, 69, 52, 0.08);
}

/* ========================================================
   6. المودال
   ======================================================== */
.modal-backdrop {
    position: fixed;
    inset: 0;
    background: rgba(36, 69, 52, 0.4);
    backdrop-filter: blur(4px);
    display: grid;
    place-items: center;
    z-index: 1000;
}

.modal-card {
    background: #ffffff;
    width: 90%;
    max-width: 440px;
    border-radius: 1.35rem;
    padding: 1.6rem;
    box-shadow: 0 20px 40px rgba(36, 69, 52, 0.2);
    display: flex;
    flex-direction: column;
    gap: 1.35rem;
    animation: modalScale 0.2s ease-out;
}

@keyframes modalScale {
    from {
        transform: scale(0.95);
        opacity: 0;
    }

    to {
        transform: scale(1);
        opacity: 1;
    }
}

.modal-card .modal-header {
    display: flex;
    align-items: center;
    justify-content: space-between;
}

.modal-card .modal-header h4 {
    margin: 0;
    font-size: 1.05rem;
    font-weight: 800;
    color: #244534;
}

.modal-card .modal-header .close-x {
    background: transparent;
    border: none;
    font-size: 1.15rem;
    cursor: pointer;
    color: #829a88;
}

.modal-card .modal-header .close-x:hover {
    color: #244534;
}

.modal-card .modal-body {
    display: flex;
    flex-direction: column;
    gap: 0.55rem;
}

.modal-card .modal-body label {
    font-size: 0.85rem;
    font-weight: 700;
    color: #355a45;
}

.modal-card .modal-body input {
    padding: 0.75rem 1rem;
    border: 1.5px solid #efe9dc;
    border-radius: 0.85rem;
    font-size: 0.875rem;
    outline: none;
    color: #244534;
}

.modal-card .modal-body input:focus {
    border-color: #244534;
    box-shadow: 0 0 0 3px rgba(36, 69, 52, 0.1);
}

.modal-card .modal-actions {
    display: flex;
    justify-content: flex-end;
    gap: 0.75rem;
}

.modal-card .btn-cancel {
    background: #f7f4ee;
    color: #4a5d51;
    border: none;
    padding: 0.6rem 1.25rem;
    border-radius: 0.75rem;
    font-size: 0.85rem;
    font-weight: 700;
    cursor: pointer;
}

.modal-card .btn-cancel:hover {
    background: #efe9dc;
}

.modal-card .btn-save {
    background: #244534;
    color: #ffffff;
    border: none;
    padding: 0.6rem 1.4rem;
    border-radius: 0.75rem;
    font-size: 0.85rem;
    font-weight: 700;
    cursor: pointer;
}

.modal-card .btn-save:hover {
    background: #1b3527;
}

/* ========================================================
   استجابة صفحة العادات ومراجعة الشهر للموبايل (Habits Responsive)
   ======================================================== */
@media (max-width: 768px) {
    .monthly-goals-wrapper {
        padding: 1rem 0.75rem 4rem;
        gap: 1.25rem;
    }

    .month-navigator {
        padding: 0.75rem 1rem;
    }

    .month-navigator .month-title h2 {
        font-size: 1.2rem;
    }

    /* تكديس بطاقة متابعة الوزن */
    .weight-tracker-card {
        flex-direction: column;
        align-items: flex-start;
        gap: 12px;
        padding: 1rem;
    }

    .weight-tracker-card .weight-inputs {
        width: 100%;
        flex-wrap: wrap;
        gap: 12px;
    }

    .weight-tracker-card .weight-inputs label {
        flex: 1 1 120px;
        width: 100%;
    }

    .weight-tracker-card .weight-inputs input {
        width: 100%;
        min-height: 40px;
    }

    /* تحويل شبكة الأركان الأربعة إلى عمود واحد */
    .pillars-grid {
        grid-template-columns: 1fr;
        gap: 1.25rem;
    }

    /* ترويسة متتبع العادات */
    .habit-tracker-section .tracker-header {
        flex-direction: column;
        align-items: stretch;
        gap: 14px;
        padding: 1rem;
    }

    .habit-tracker-section .add-habit-inline {
        width: 100%;
        display: flex;
        gap: 8px;
    }

    .habit-tracker-section .add-habit-inline input {
        flex: 1;
        min-width: 0;
        min-height: 40px;
    }

    .habit-tracker-section .add-habit-inline button {
        white-space: nowrap;
        min-height: 40px;
        padding: 0.65rem 1.1rem;
    }

    /* التمرير الأفقي لجدول العادات مع تثبيت اسم العادة */
    .tracker-table-wrapper {
        overflow-x: auto;
        -webkit-overflow-scrolling: touch;
        width: 100%;
        max-width: 100%;
    }

    .habit-table .habit-name-col,
    .habit-table .habit-name-cell {
        position: sticky;
        right: 0;
        z-index: 2;
        background-color: #ffffff;
        box-shadow: -2px 0 6px rgba(0, 0, 0, 0.04);
        min-width: 110px;
        max-width: 130px;
    }

    .habit-table .day-col {
        min-width: 32px;
        padding: 0.5rem 0.2rem;
    }

    .habit-table .day-cell input[type="checkbox"] {
        width: 20px;
        height: 20px;
        cursor: pointer;
    }

    /* شبكة أسئلة التقييم الشهري */
    .review-section {
        padding: 1.25rem 1rem;
    }

    .review-section .questions-grid {
        grid-template-columns: 1fr;
        gap: 1rem;
    }

    .review-section .question-field textarea {
        min-height: 80px;
    }

    /* المودال */
    .modal-card {
        width: 94%;
        padding: 1.25rem;
    }
}

@media (max-width: 480px) {
    .monthly-goals-wrapper {
        padding: 0.75rem 0.5rem 3.5rem;
    }

    .habit-table .habit-name-col,
    .habit-table .habit-name-cell {
        min-width: 95px;
        font-size: 0.8rem;
    }
}
```

**💡 شرح مختصر للبنية والدور الوظيفي:**  
تنسيقات دقيقة وموسعة تتضمن: تكديس بطاقة الوزن، تحويل الأركان إلى عمود واحد، تثبيت عمود اسم العادة بتقنية Sticky Right مع تمكين التمرير الأفقي السلس للموبايل.

---

### 4.7 صفحة ميزانية ومصروفات الشهر (Budgets Page)

### 📄 متحكم الميزانية والمصروفات (budgets.ts) (`src/app/pages/budgets/budgets.ts`)

```typescript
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
```

**💡 شرح مختصر للبنية والدور الوظيفي:**  
يرتبط بـ `MonthStateService` لإدارة النفقات الشهرية؛ يستخدم سلسلة من إشارات الـ `computed` لحساب إجمالي المصروفات، والمتبقي للصرف، والمصروف على الضروريات مقابل الرفاهيات تلقائياً فورياً، مع دعم إضافة وحذف المعاملات المالية والتخزين التلقائي عبر `effect`.

---
### 📄 قالب الميزانية والمصروفات (budgets.html) (`src/app/pages/budgets/budgets.html`)

```html
<div class="budget-container">
    <!-- شريط الشهر من السيرفيس الأصلية مباشرة -->
    <header class="header-section">
        <div class="month-selector-bar">
            <button class="nav-btn" (click)="monthState.prevMonth()" title="الشهر السابق">&#8594;</button>
            <div class="current-month-display">
                <h2 class="month-title">مصروفات {{ monthState.currentMonthLabel() }}</h2>
                <span class="month-badge">{{ monthState.currentMonthKey() }}</span>
            </div>
            <button class="nav-btn" (click)="monthState.nextMonth()" title="الشهر القادم">&#8592;</button>
        </div>
    </header>

    <!-- كروت النظرة العامة -->
    <section class="overview-grid">
        <div class="card card-income">
            <span class="card-label">إجمالي الدخل المتاح</span>
            <div class="input-wrapper">
                <input type="number" [ngModel]="totalIncome()" (ngModelChange)="setTotalIncome(+$event)"
                    placeholder="0.00" />
                <span class="currency">ج.م</span>
            </div>
        </div>

        <div class="card card-savings">
            <span class="card-label">المخصص للتحويش</span>
            <div class="input-wrapper">
                <input type="number" [ngModel]="allocatedSavings()" (ngModelChange)="setAllocatedSavings(+$event)"
                    placeholder="0.00" />
                <span class="currency">ج.م</span>
            </div>
        </div>

        <div class="card card-balance" [class.negative]="remainingBalance() < 0">
            <span class="card-label">المتبقي للصرف</span>
            <div class="card-value">{{ remainingBalance() }} <small>ج.م</small></div>
        </div>
    </section>

    <!-- فورم تسجيل بند المصروفات -->
    <section class="add-expense-card">
        <h3>تسجيل بند مصروفات</h3>
        <form (ngSubmit)="addExpense()" class="form-row">
            <input type="text" [(ngModel)]="newTitle" name="title" placeholder="اسم الحاجة (مثلاً: بن قهوة، اشتراك..)"
                required />

            <input type="number" [(ngModel)]="newAmount" name="amount" placeholder="السعر" required />

            <select [(ngModel)]="newCategory" name="category">
                <option value="needs">ضروريات (يتصرف عادي)</option>
                <option value="wants">رفاهيات</option>
                <option value="savings">إيداع تحويش</option>
            </select>

            <button type="submit">إضافة</button>
        </form>
    </section>

    <!-- جدول المعاملات -->
    <section class="table-wrapper">
        <table class="expenses-table">
            <thead>
                <tr>
                    <th>التاريخ</th>
                    <th>البند</th>
                    <th>التصنيف</th>
                    <th>السعر</th>
                    <th>إجراء</th>
                </tr>
            </thead>
            <tbody>
                @for (item of expenses(); track item.id) {
                <tr>
                    <td>{{ item.date }}</td>
                    <td>{{ item.title }}</td>
                    <td>
                        <span class="badge" [class]="item.category">
                            @switch (item.category) {
                            @case ('needs') { ضروريات }
                            @case ('wants') { رفاهيات }
                            @case ('savings') { تحويش }
                            }
                        </span>
                    </td>
                    <td class="amount">{{ item.amount }} ج.م</td>
                    <td>
                        <button class="btn-delete" (click)="deleteExpense(item.id)">حذف</button>
                    </td>
                </tr>
                } @empty {
                <tr>
                    <td colspan="5" class="empty-state">
                        لسه مسجلتيش أي مصاريف لشهر {{ monthState.currentMonthLabel() }} ✨
                    </td>
                </tr>
                }
            </tbody>

            <!-- إجمالي المصروفات في تذييل الجدول -->
            @if (expenses().length > 0) {
            <tfoot>
                <tr class="total-row">
                    <td colspan="3" class="total-label">
                        إجمالي مصروفات {{ monthState.currentMonthLabel() }}
                        <span class="sub-breakdown">
                            (ضروريات: {{ spentNeeds() }} ج.م | رفاهيات: {{ spentWants() }} ج.م)
                        </span>
                    </td>
                    <td class="total-amount">{{ totalSpent() }} ج.م</td>
                    <td></td>
                </tr>
            </tfoot>
            }
        </table>
    </section>
</div>
```

**💡 شرح مختصر للبنية والدور الوظيفي:**  
شريط التنقل الشهري، كروت ملخص الدخل والادخار والمتبقي (الذي يتلون بالأحمر في حالة العجز)، فورم تسجيل المصروف السريع، وجدول المعاملات المالية المفصل بتصنيفاته وحالة الجدول الفارغ وإجماليات التذييل.

---
### 📄 تنسيق الميزانية والمصروفات (budgets.css) (`src/app/pages/budgets/budgets.css`)

```css
/* الحاوية الأساسية */
.budget-container {
    max-width: 1050px;
    margin: 0 auto;
    padding: 1.5rem;
    direction: rtl;
    font-family: inherit;
}

/* شريط التنقل بين الشهور */
.budget-container .header-section {
    display: flex;
    justify-content: center;
    margin-bottom: 2rem;
}

.budget-container .month-selector-bar {
    display: flex;
    align-items: center;
    gap: 1.5rem;
    padding: 0.8rem 2rem;
    border-radius: 20px;
    border: 2px solid transparent;
    background:
        linear-gradient(#ffffff, #ffffff) padding-box,
        linear-gradient(135deg, #264933, #a3b899, #d4a373, #264933) border-box;
    background-size: 100% 100%, 300% 300%;
    animation: moveGradientBorder 7s ease infinite;
    box-shadow: 0 8px 20px -4px rgba(38, 73, 51, 0.08);
}

.budget-container .month-selector-bar .nav-btn {
    background: #f4f7f5;
    border: 1px solid rgba(38, 73, 51, 0.15);
    color: #264933;
    width: 40px;
    height: 40px;
    border-radius: 50%;
    font-size: 1.2rem;
    font-weight: 700;
    cursor: pointer;
    display: flex;
    align-items: center;
    justify-content: center;
    transition: all 0.25s ease;
}

.budget-container .month-selector-bar .nav-btn:hover {
    background: #264933;
    color: #ffffff;
    transform: scale(1.08);
}

.budget-container .month-selector-bar .current-month-display {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 0.2rem;
}

.budget-container .month-selector-bar .month-title {
    font-size: 1.35rem;
    font-weight: 800;
    color: #264933;
    margin: 0;
}

.budget-container .month-selector-bar .month-badge {
    font-size: 0.8rem;
    color: #64748b;
    font-family: monospace;
    background: #f1f5f3;
    padding: 0.15rem 0.6rem;
    border-radius: 10px;
}

/* شبكة كروت النظرة العامة */
.budget-container .overview-grid {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(260px, 1fr));
    gap: 1.25rem;
    margin-bottom: 2rem;
}

.budget-container .overview-grid .card {
    position: relative;
    padding: 1.4rem;
    border-radius: 18px;
    border: 2px solid transparent;
    background:
        linear-gradient(#ffffff, #ffffff) padding-box,
        linear-gradient(135deg, #264933, #a3b899, #d4a373, #264933) border-box;
    background-size: 100% 100%, 300% 300%;
    animation: moveGradientBorder 6s ease infinite;
    box-shadow: 0 10px 25px -5px rgba(38, 73, 51, 0.06);
    transition: transform 0.3s ease, box-shadow 0.3s ease;
}

.budget-container .overview-grid .card:hover {
    transform: translateY(-4px);
    box-shadow: 0 16px 32px -6px rgba(38, 73, 51, 0.16);
    animation-duration: 3s;
}

.budget-container .overview-grid .card .card-label {
    font-size: 0.9rem;
    font-weight: 600;
    color: #264933;
    display: block;
    margin-bottom: 0.75rem;
    opacity: 0.9;
}

.budget-container .overview-grid .card .card-value {
    font-size: 1.75rem;
    font-weight: 800;
    color: #1e293b;
}

.budget-container .overview-grid .card .card-value small {
    font-size: 0.9rem;
    font-weight: 500;
    color: #64748b;
}

.budget-container .overview-grid .card .input-wrapper {
    display: flex;
    align-items: center;
    gap: 0.6rem;
    background: #f8faf9;
    border: 1px solid rgba(38, 73, 51, 0.15);
    border-radius: 12px;
    padding: 0.3rem 0.75rem;
    transition: border-color 0.2s ease;
}

.budget-container .overview-grid .card .input-wrapper:focus-within {
    border-color: #264933;
    background: #ffffff;
    box-shadow: 0 0 0 3px rgba(38, 73, 51, 0.1);
}

.budget-container .overview-grid .card .input-wrapper input {
    width: 100%;
    border: none;
    background: transparent;
    outline: none;
    font-size: 1.25rem;
    font-weight: 700;
    color: #1e293b;
}

.budget-container .overview-grid .card .input-wrapper .currency {
    font-size: 0.85rem;
    font-weight: 700;
    color: #264933;
}

.budget-container .overview-grid .card.card-balance.negative .card-value {
    color: #dc2626;
}

/* فورم إضافة المصروفات */
.budget-container .add-expense-card {
    padding: 1.5rem;
    border-radius: 18px;
    margin-bottom: 2rem;
    border: 2px solid transparent;
    background:
        linear-gradient(#ffffff, #ffffff) padding-box,
        linear-gradient(135deg, #264933, #a3b899, #d4a373, #264933) border-box;
    background-size: 100% 100%, 300% 300%;
    animation: moveGradientBorder 8s ease infinite;
    box-shadow: 0 10px 25px -5px rgba(38, 73, 51, 0.04);
}

.budget-container .add-expense-card h3 {
    margin-top: 0;
    margin-bottom: 1.2rem;
    font-size: 1.15rem;
    font-weight: 700;
    color: #264933;
}

.budget-container .add-expense-card .form-row {
    display: grid;
    grid-template-columns: 2fr 1fr 1.5fr auto;
    gap: 1rem;
}

.budget-container .add-expense-card .form-row input,
.budget-container .add-expense-card .form-row select {
    padding: 0.75rem 1rem;
    border: 1.5px solid #e2e8f0;
    border-radius: 12px;
    outline: none;
    font-size: 0.95rem;
    transition: all 0.2s ease;
}

.budget-container .add-expense-card .form-row input:focus,
.budget-container .add-expense-card .form-row select:focus {
    border-color: #264933;
    box-shadow: 0 0 0 3px rgba(38, 73, 51, 0.1);
}

.budget-container .add-expense-card .form-row button {
    background: #264933;
    color: #ffffff;
    border: none;
    padding: 0 2rem;
    border-radius: 12px;
    cursor: pointer;
    font-weight: 700;
    font-size: 1rem;
    transition: all 0.25s ease;
    box-shadow: 0 4px 12px rgba(38, 73, 51, 0.25);
}

.budget-container .add-expense-card .form-row button:hover {
    background: #1c3625;
    transform: translateY(-2px);
    box-shadow: 0 6px 16px rgba(38, 73, 51, 0.35);
}

/* جدول المعاملات */
.budget-container .table-wrapper {
    border-radius: 18px;
    overflow: hidden;
    border: 2px solid transparent;
    background:
        linear-gradient(#ffffff, #ffffff) padding-box,
        linear-gradient(135deg, #264933, #a3b899, #d4a373, #264933) border-box;
    background-size: 100% 100%, 300% 300%;
    animation: moveGradientBorder 8s ease infinite;
    box-shadow: 0 10px 25px -5px rgba(38, 73, 51, 0.04);
}

.budget-container .table-wrapper .expenses-table {
    width: 100%;
    border-collapse: collapse;
    text-align: right;
}

.budget-container .table-wrapper .expenses-table th {
    background: #f4f7f5;
    color: #264933;
    font-size: 0.9rem;
    font-weight: 700;
    padding: 1rem 1.25rem;
    border-bottom: 1.5px solid rgba(38, 73, 51, 0.1);
}

.budget-container .table-wrapper .expenses-table td {
    padding: 1.1rem 1.25rem;
    border-bottom: 1px solid #f1f5f9;
    vertical-align: middle;
}

.budget-container .table-wrapper .expenses-table .amount {
    font-weight: 700;
    color: #1e293b;
    font-size: 1.05rem;
}

/* البادجات وتأثير نبض اللمبة */
.budget-container .table-wrapper .expenses-table .badge {
    position: relative;
    display: inline-flex;
    align-items: center;
    gap: 0.45rem;
    padding: 0.35rem 0.85rem;
    border-radius: 30px;
    font-size: 0.8rem;
    font-weight: 600;
}

.budget-container .table-wrapper .expenses-table .badge::before {
    content: '';
    width: 7px;
    height: 7px;
    border-radius: 50%;
    display: inline-block;
    animation: lampGlow 1.8s infinite ease-in-out;
}

.budget-container .table-wrapper .expenses-table .badge.needs {
    background: #eff6ff;
    color: #1d4ed8;
    border: 1px solid rgba(29, 78, 216, 0.2);
}

.budget-container .table-wrapper .expenses-table .badge.needs::before {
    background: #2563eb;
    box-shadow: 0 0 0 0 rgba(37, 99, 235, 0.7);
}

.budget-container .table-wrapper .expenses-table .badge.wants {
    background: #fdf2f8;
    color: #be185d;
    border: 1px solid rgba(190, 24, 93, 0.2);
}

.budget-container .table-wrapper .expenses-table .badge.wants::before {
    background: #db2777;
    box-shadow: 0 0 0 0 rgba(219, 39, 119, 0.7);
}

.budget-container .table-wrapper .expenses-table .badge.savings {
    background: #edf5f0;
    color: #264933;
    border: 1px solid rgba(38, 73, 51, 0.25);
}

.budget-container .table-wrapper .expenses-table .badge.savings::before {
    background: #264933;
    box-shadow: 0 0 0 0 rgba(38, 73, 51, 0.7);
}

@keyframes lampGlow {
    0% {
        transform: scale(0.95);
        box-shadow: 0 0 0 0 rgba(38, 73, 51, 0.6);
    }

    70% {
        transform: scale(1.1);
        box-shadow: 0 0 0 6px rgba(38, 73, 51, 0);
    }

    100% {
        transform: scale(0.95);
        box-shadow: 0 0 0 0 rgba(38, 73, 51, 0);
    }
}

.budget-container .table-wrapper .expenses-table .btn-delete {
    background: #fee2e2;
    color: #ef4444;
    border: none;
    padding: 0.35rem 0.8rem;
    border-radius: 8px;
    cursor: pointer;
    font-size: 0.85rem;
    font-weight: 600;
    transition: all 0.2s ease;
}

.budget-container .table-wrapper .expenses-table .btn-delete:hover {
    background: #ef4444;
    color: #ffffff;
}

.budget-container .table-wrapper .expenses-table .empty-state {
    text-align: center;
    color: #64748b;
    padding: 3rem 1rem;
    font-size: 1rem;
}

/* تذييل الجدول */
.budget-container .table-wrapper .expenses-table tfoot .total-row {
    background-color: #fcfdfd;
    font-weight: 700;
    border-top: 2px solid rgba(38, 73, 51, 0.15);
}

.budget-container .table-wrapper .expenses-table tfoot td {
    padding: 1.2rem 1.25rem;
}

.budget-container .table-wrapper .expenses-table tfoot .total-label {
    color: #264933;
    font-size: 1rem;
}

.budget-container .table-wrapper .expenses-table tfoot .sub-breakdown {
    font-size: 0.8rem;
    color: #64748b;
    font-weight: 500;
    margin-right: 0.75rem;
}

.budget-container .table-wrapper .expenses-table tfoot .total-amount {
    color: #dc2626;
    font-size: 1.2rem;
    font-weight: 800;
}

/* أنيميشن تدفق ألوان البوردر الجرادينت */
@keyframes moveGradientBorder {
    0% {
        background-position: 0% 50%, 0% 50%;
    }

    50% {
        background-position: 0% 50%, 100% 50%;
    }

    100% {
        background-position: 0% 50%, 0% 50%;
    }
}

/* ========================================================
   استجابة صفحة الميزانية والمصروفات للموبايل (Budgets Responsive)
   ======================================================== */
@media (max-width: 768px) {
    .budget-container {
        padding: 1rem 0.75rem;
    }

    .budget-container .header-section {
        margin-bottom: 1.25rem;
    }

    .budget-container .month-selector-bar {
        padding: 0.6rem 1rem;
        gap: 0.75rem;
        border-radius: 16px;
    }

    .budget-container .month-selector-bar .nav-btn {
        width: 34px;
        height: 34px;
        font-size: 1rem;
    }

    .budget-container .month-selector-bar .month-title {
        font-size: 1.1rem;
    }

    /* تحويل شبكة كروت النظرة العامة إلى عمود واحد */
    .budget-container .overview-grid {
        grid-template-columns: 1fr;
        gap: 1rem;
    }

    .budget-container .add-expense-card {
        padding: 1.25rem 1rem;
    }

    /* تحويل فورم إضافة المصروف إلى عمود واحد */
    .budget-container .add-expense-card .form-row {
        grid-template-columns: 1fr;
        gap: 0.75rem;
    }

    .budget-container .add-expense-card .form-row input,
    .budget-container .add-expense-card .form-row select {
        width: 100%;
        min-height: 42px;
    }

    .budget-container .add-expense-card .form-row button {
        width: 100%;
        padding: 0.85rem;
        min-height: 42px;
    }

    /* التمرير الأفقي لجدول المصروفات لمنع كسر الشاشة */
    .budget-container .table-wrapper {
        overflow-x: auto;
        -webkit-overflow-scrolling: touch;
        width: 100%;
        max-width: 100%;
        border-radius: 14px;
    }

    .budget-container .table-wrapper .expenses-table {
        min-width: 520px;
    }

    .budget-container .table-wrapper .expenses-table th,
    .budget-container .table-wrapper .expenses-table td {
        padding: 0.75rem 0.75rem;
    }
}

@media (max-width: 480px) {
    .budget-container {
        padding: 0.75rem 0.5rem;
    }

    .budget-container .month-selector-bar {
        padding: 0.5rem 0.75rem;
        gap: 0.5rem;
    }

    .budget-container .overview-grid .card {
        padding: 1rem;
    }
}
```

**💡 شرح مختصر للبنية والدور الوظيفي:**  
تنسيقات شريط الشهر ذو الإطار اللوني المتحرك بتدرج ساحر (`moveGradientBorder`)، مع ميديا كويري تحول فورم تسجيل المصاريف إلى عمود رأسي وتوفر تمرير أفقي للجدول المالي.

---

### 4.8 صفحة المخطط الأسبوعي واليومي ومؤقت البومودورو (Weekly Planner Page)

### 📄 متحكم المخطط الأسبوعي (weekly-planner.ts) (`src/app/pages/weekly-planner/weekly-planner.ts`)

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

**💡 شرح مختصر للبنية والدور الوظيفي:**  
المتحكم المركزي للتخطيط اليومي والأسبوعي؛ يقسم الشهر إلى أسابيع عبر `monthWeeks = computed(...)`، ويدير مؤشر الأسبوع الحالي، ومودال تفاصيل اليوم المختار مع تحميل العبادات والأوراد الأساسية الثابتة، وربط المهمة بمؤقت البومودورو في `WeeklyPlannerService` وتخصيص مدد الجلسات والمنبهات.

---
### 📄 قالب المخطط الأسبوعي (weekly-planner.html) (`src/app/pages/weekly-planner/weekly-planner.html`)

```html
<div class="max-w-7xl mx-auto p-4 md:p-6 space-y-6 text-stone-800" dir="rtl">

    <!-- 1. مؤقت البومودورو القابل للطيّ والتوسيع (Collapsible) -->
    <div class="bg-[#FFFDF9] rounded-2xl shadow-sm border border-[#E5DEC9] overflow-hidden transition-all duration-300">

        <!-- الشريط العلوي الملموم -->
        <div (click)="isTimerExpanded.set(!isTimerExpanded())"
            class="px-5 py-3.5 flex flex-wrap items-center justify-between gap-4 cursor-pointer hover:bg-[#FAF6EE] transition select-none">

            <div class="flex items-center gap-3 min-w-0">
                <span [class.bg-emerald-600]="planner.timerMode() === 'focus'"
                    [class.bg-amber-500]="planner.timerMode() !== 'focus'" [class.animate-pulse]="planner.isRunning()"
                    class="w-2.5 h-2.5 rounded-full shrink-0">
                </span>

                <span class="font-bold text-sm text-stone-800 shrink-0">
                    🌿 مؤقت التركيز
                </span>

                <span
                    class="text-xs px-2.5 py-0.5 rounded-full bg-[#F4EFE6] text-stone-600 border border-[#E5DEC9] truncate max-w-[180px] sm:max-w-xs">
                    @if (planner.timerMode() === 'focus') {
                    {{ activeTask() ? '🎯 ' + activeTask()!.title : 'جلسة تركيز (' + planner.focusMinutes() + 'د)' }}
                    } @else if (planner.timerMode() === 'shortBreak') {
                    استراحة قصيرة ({{ planner.shortBreakMinutes() }}د)
                    } @else {
                    استراحة طويلة ({{ planner.longBreakMinutes() }}د)
                    }
                </span>
            </div>

            <div (click)="$event.stopPropagation()" class="flex items-center gap-2">
                <!-- زرار اختيار الصوت الهادي ظاهر مباشرة -->
                <button (click)="planner.cycleAmbientSound()" title="تغيير صوت الخلفية أثناء التركيز"
                    class="px-2.5 py-1.5 rounded-xl bg-[#F4EFE6] hover:bg-[#EAE2D3] text-stone-700 border border-[#E5DEC9] text-xs font-medium transition">
                    @if (planner.ambientSound() === 'rain') {
                    <span>🌧️ مطر هادي</span>
                    } @else if (planner.ambientSound() === 'brownNoise') {
                    <span>🌊 همس تركيز</span>
                    } @else {
                    <span>🔇 صامت</span>
                    }
                </button>

                <span
                    class="font-mono font-bold text-lg text-emerald-800 bg-[#F8F5EE] px-3 py-1 rounded-xl border border-[#E5DEC9]"
                    dir="ltr">
                    {{ planner.formattedTime() }}
                </span>

                @if (!planner.isRunning()) {
                <button (click)="planner.startTimer()"
                    class="px-3.5 py-1.5 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-bold transition">
                    ابدأ
                </button>
                } @else {
                <button (click)="planner.pauseTimer()"
                    class="px-3.5 py-1.5 rounded-xl bg-amber-600 hover:bg-amber-700 text-white text-xs font-bold transition">
                    إيقاف
                </button>
                }

                <button (click)="isTimerExpanded.set(!isTimerExpanded())"
                    [title]="isTimerExpanded() ? 'طيّ المؤقت' : 'توسيع المؤقت'"
                    class="p-1.5 rounded-xl bg-[#F4EFE6] hover:bg-[#EAE2D3] text-stone-600 transition">
                    <svg [class.rotate-180]="isTimerExpanded()"
                        class="w-4 h-4 stroke-current transition-transform duration-300" fill="none" stroke-width="2.2"
                        viewBox="0 0 24 24">
                        <path stroke-linecap="round" stroke-linejoin="round" d="M19 9l-7 7-7-7" />
                    </svg>
                </button>
            </div>
        </div>

        <!-- المحتوى الموسع -->
        @if (isTimerExpanded()) {
        <div class="p-6 md:p-8 border-t border-[#EFE9DC] flex flex-col items-center justify-center bg-[#FFFDF9]">

            <!-- التبويبات العلوية -->
            <div class="flex flex-wrap items-center justify-center gap-2 sm:gap-6 border-b border-[#EFE9DC] pb-3 mb-6">
                <button (click)="planner.switchTimerMode('focus')"
                    [class.text-emerald-800]="planner.timerMode() === 'focus'"
                    [class.border-emerald-700]="planner.timerMode() === 'focus'"
                    [class.font-bold]="planner.timerMode() === 'focus'"
                    class="pb-2 px-2 text-sm sm:text-base text-stone-500 border-b-2 border-transparent hover:text-emerald-800 transition flex items-center gap-1.5">
                    <span>تركيز</span>
                    <span class="text-xs px-2 py-0.5 rounded-full bg-[#F4EFE6] text-stone-600">{{ planner.focusMinutes()
                        }}د</span>
                </button>

                <button (click)="planner.switchTimerMode('shortBreak')"
                    [class.text-emerald-800]="planner.timerMode() === 'shortBreak'"
                    [class.border-emerald-700]="planner.timerMode() === 'shortBreak'"
                    [class.font-bold]="planner.timerMode() === 'shortBreak'"
                    class="pb-2 px-2 text-sm sm:text-base text-stone-500 border-b-2 border-transparent hover:text-emerald-800 transition flex items-center gap-1.5">
                    <span>استراحة قصيرة</span>
                    <span class="text-xs px-2 py-0.5 rounded-full bg-[#F4EFE6] text-stone-600">{{
                        planner.shortBreakMinutes() }}د</span>
                </button>

                <button (click)="planner.switchTimerMode('longBreak')"
                    [class.text-emerald-800]="planner.timerMode() === 'longBreak'"
                    [class.border-emerald-700]="planner.timerMode() === 'longBreak'"
                    [class.font-bold]="planner.timerMode() === 'longBreak'"
                    class="pb-2 px-2 text-sm sm:text-base text-stone-500 border-b-2 border-transparent hover:text-emerald-800 transition flex items-center gap-1.5">
                    <span>استراحة طويلة</span>
                    <span class="text-xs px-2 py-0.5 rounded-full bg-[#F4EFE6] text-stone-600">{{
                        planner.longBreakMinutes() }}د</span>
                </button>
            </div>

            <!-- الحلقة الدائرية للتايمر -->
            <div class="pomodoro-circle-wrapper relative w-64 h-64 sm:w-72 sm:h-72 flex items-center justify-center my-2 max-w-full">
                <svg class="w-full h-full -rotate-90 transform" viewBox="0 0 250 250">
                    <circle cx="125" cy="125" r="110" stroke="#EFE9DC" stroke-width="10" fill="transparent" />
                    <circle cx="125" cy="125" r="110"
                        [attr.stroke]="planner.timerMode() === 'focus' ? '#047857' : '#d97706'" stroke-width="10"
                        stroke-linecap="round" fill="transparent" [style.stroke-dasharray]="planner.circleCircumference"
                        [style.stroke-dashoffset]="planner.strokeDashoffset()"
                        class="transition-all duration-700 ease-out" />
                </svg>

                <div class="absolute inset-0 flex flex-col items-center justify-center text-center px-6">
                    <div class="text-4xl sm:text-5xl font-mono font-bold tracking-wider text-stone-800" dir="ltr">
                        {{ planner.formattedTime() }}
                    </div>

                    @if (planner.selectedDurationMinutes() >= 60) {
                    <span class="text-[11px] text-emerald-700 font-medium mt-1">
                        ({{ planner.formattedDurationLabel() }})
                    </span>
                    }

                    <div
                        class="mt-3 px-3 py-1 rounded-full bg-[#F8F5EE] border border-[#E5DEC9] flex items-center gap-1.5 max-w-[190px]">
                        <span [class.bg-emerald-600]="planner.timerMode() === 'focus'"
                            [class.bg-amber-500]="planner.timerMode() !== 'focus'"
                            class="w-2 h-2 rounded-full shrink-0">
                        </span>
                        <span class="text-xs font-medium text-stone-600 truncate">
                            @if (planner.timerMode() === 'focus') {
                            {{ activeTask() ? activeTask()!.title : 'جلسة تركيز' }}
                            } @else if (planner.timerMode() === 'shortBreak') {
                            استراحة قصيرة
                            } @else {
                            استراحة طويلة
                            }
                        </span>
                    </div>
                </div>
            </div>

            <!-- شريط التحكم السفلي (الصوت الهادي + ابدأ + تخصيص المدد + تجربة الجرس) -->
            <div class="mt-6 flex flex-wrap items-center justify-center gap-2.5 w-full max-w-xl">
                <!-- زرار صوت الخلفية الهادي -->
                <button (click)="planner.cycleAmbientSound()" title="صوت خلفية هادي أثناء التركيز"
                    class="px-3.5 py-3 rounded-2xl bg-[#F4EFE6] hover:bg-[#EAE2D3] text-stone-700 border border-[#E5DEC9] text-xs font-semibold transition">
                    @if (planner.ambientSound() === 'rain') {
                    <span>🌧️ مطر هادي</span>
                    } @else if (planner.ambientSound() === 'brownNoise') {
                    <span>🌊 همس تركيز</span>
                    } @else {
                    <span>🔇 بدون صوت</span>
                    }
                </button>

                <!-- الزرار الرئيسي العريض -->
                @if (!planner.isRunning()) {
                <button (click)="planner.startTimer()"
                    class="flex-1 min-w-[130px] py-3 px-8 rounded-2xl bg-emerald-700 hover:bg-emerald-800 text-white font-bold text-base shadow-sm transition">
                    ابدأ
                </button>
                } @else {
                <button (click)="planner.pauseTimer()"
                    class="flex-1 min-w-[130px] py-3 px-8 rounded-2xl bg-amber-600 hover:bg-amber-700 text-white font-bold text-base shadow-sm transition">
                    إيقاف مؤقت
                </button>
                }

                <!-- زرار سماع جرس انتهاء المؤقت -->
                <button (click)="planner.playBellSound()" title="سماع صوت جرس انتهاء الوقت"
                    class="p-3 rounded-2xl bg-[#F4EFE6] hover:bg-[#EAE2D3] text-stone-700 border border-[#E5DEC9] text-xs font-semibold transition">
                    🔔
                </button>

                <!-- زرار تخصيص المدد -->
                <button (click)="openTimerSettings()" title="تخصيص مدد التركيز والاستراحة"
                    class="px-3.5 py-3 rounded-2xl bg-[#F4EFE6] hover:bg-[#EAE2D3] text-stone-700 border border-[#E5DEC9] text-xs font-semibold transition">
                    تخصيص المدد
                </button>

                <!-- زرار إعادة الضبط -->
                <button (click)="planner.resetTimer()" title="إعادة ضبط"
                    class="p-3 rounded-2xl bg-[#F4EFE6] hover:bg-[#EAE2D3] text-stone-700 border border-[#E5DEC9] transition">
                    <svg class="w-4 h-4 stroke-current" fill="none" stroke-width="2" viewBox="0 0 24 24">
                        <path stroke-linecap="round" stroke-linejoin="round"
                            d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                    </svg>
                </button>
            </div>

            <!-- لوحة تعديل مدد التركيز والاستراحة -->
            @if (isTimerSettingsOpen()) {
            <div class="mt-5 w-full max-w-lg bg-[#F8F5EE] p-4 rounded-2xl border border-[#E5DEC9] space-y-3">
                <p class="text-xs font-bold text-stone-700 text-center">حددي المدة بالدقائق لكل جلسة:</p>
                <div class="grid grid-cols-3 gap-3 text-center">
                    <div class="bg-[#FFFDF9] p-2.5 rounded-xl border border-[#E5DEC9]">
                        <label class="block text-[11px] text-stone-500 mb-1">التركيز (دقيقة)</label>
                        <input type="number" [(ngModel)]="editFocusMins" min="1" max="300"
                            class="w-full text-center font-bold text-sm text-emerald-800 bg-transparent focus:outline-none" />
                    </div>
                    <div class="bg-[#FFFDF9] p-2.5 rounded-xl border border-[#E5DEC9]">
                        <label class="block text-[11px] text-stone-500 mb-1">استراحة قصيرة</label>
                        <input type="number" [(ngModel)]="editShortBreakMins" min="1" max="60"
                            class="w-full text-center font-bold text-sm text-amber-700 bg-transparent focus:outline-none" />
                    </div>
                    <div class="bg-[#FFFDF9] p-2.5 rounded-xl border border-[#E5DEC9]">
                        <label class="block text-[11px] text-stone-500 mb-1">استراحة طويلة</label>
                        <input type="number" [(ngModel)]="editLongBreakMins" min="1" max="120"
                            class="w-full text-center font-bold text-sm text-amber-700 bg-transparent focus:outline-none" />
                    </div>
                </div>
                <div class="flex justify-center gap-2 pt-1">
                    <button (click)="saveTimerSettings()"
                        class="px-5 py-1.5 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-semibold transition">
                        حفظ المدد
                    </button>
                    <button (click)="isTimerSettingsOpen.set(false)"
                        class="px-4 py-1.5 rounded-xl bg-white text-stone-600 border border-[#E5DEC9] text-xs font-medium transition">
                        إلغاء
                    </button>
                </div>
            </div>
            }

        </div>
        }

    </div>

    <!-- 2. شريط اختيار الشهر والأسابيع -->
    <div
        class="flex flex-wrap items-center justify-between gap-4 bg-[#FFFDF9] p-4 rounded-2xl shadow-sm border border-[#E5DEC9]">
        <div class="flex items-center gap-2">
            <button (click)="monthState.prevMonth()" title="الشهر السابق"
                class="p-2 rounded-xl bg-[#F4EFE6] hover:bg-[#EAE2D3] text-stone-700 transition">
                <svg class="w-4 h-4 stroke-current" fill="none" stroke-width="2.2" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" d="M9 5l7 7-7 7" />
                </svg>
            </button>
            <h2 class="text-lg font-bold text-stone-800 min-w-[140px] text-center">
                {{ monthState.currentMonthLabel() }}
            </h2>
            <button (click)="monthState.nextMonth()" title="الشهر القادم"
                class="p-2 rounded-xl bg-[#F4EFE6] hover:bg-[#EAE2D3] text-stone-700 transition">
                <svg class="w-4 h-4 stroke-current" fill="none" stroke-width="2.2" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" d="M15 19l-7-7 7-7" />
                </svg>
            </button>
        </div>

        <div class="week-buttons-container flex flex-wrap gap-2">
            @for (week of monthWeeks(); track week.weekNumber) {
            <button (click)="selectedWeekNumber.set(week.weekNumber)"
                [class.bg-emerald-700]="selectedWeekNumber() === week.weekNumber"
                [class.text-white]="selectedWeekNumber() === week.weekNumber"
                [class.border-emerald-700]="selectedWeekNumber() === week.weekNumber"
                class="px-4 py-1.5 rounded-xl text-sm font-semibold bg-[#F8F5EE] text-stone-700 border border-[#E5DEC9] hover:bg-[#EFE9DC] transition">
                {{ week.label }}
            </button>
            }
        </div>
    </div>

    <!-- 3. شبكة أيام الأسبوع (4 إلى 5 أيام في الصف) -->
    <div class="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
        @for (day of currentWeekDays(); track day.dateStr) {
        <div (click)="openDayModal(day.dateStr)" [class.ring-2]="day.isToday" [class.ring-emerald-600]="day.isToday"
            class="bg-[#FFFDF9] rounded-2xl p-4 shadow-sm border border-[#E5DEC9] hover:border-emerald-600 hover:shadow-md cursor-pointer flex flex-col justify-between min-h-[230px] transition group">
            <div>
                <div class="flex items-center justify-between pb-2.5 mb-3 border-b border-[#EFE9DC]">
                    <div>
                        <span class="font-bold text-stone-800 text-base block">{{ day.dayName }}</span>
                        <span class="text-xs text-stone-500">{{ day.dateStr }}</span>
                    </div>
                    @if (day.isToday) {
                    <span class="text-[11px] px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 font-bold">
                        اليوم
                    </span>
                    }
                </div>

                <div class="space-y-1.5">
                    @for (task of getTasksForDay(day.dateStr).slice(0, 5); track task.id) {
                    <div class="text-xs flex items-center gap-2 text-stone-700 truncate">
                        <span class="shrink-0">{{ task.completed ? '✅' : '⬜' }}</span>
                        <span [class.line-through]="task.completed" [class.opacity-60]="task.completed"
                            class="truncate">
                            {{ task.title }}
                        </span>
                    </div>
                    } @empty {
                    <div class="py-8 text-center space-y-1">
                        <p class="text-xs text-stone-400">اضغطي لفتح اليوم</p>
                        <p class="text-[11px] text-emerald-700/80">5 فروض + الأوراد الثابتة</p>
                    </div>
                    }
                </div>
            </div>

            <div class="pt-3 mt-3 border-t border-[#EFE9DC] space-y-1.5">
                <div class="flex items-center justify-between text-[11px]">
                    <span class="text-stone-500">الإنجاز: {{ getDayProgress(day.dateStr) }}%</span>
                    <span class="text-emerald-700 font-semibold group-hover:underline">فتح اليوم ←</span>
                </div>
                <div class="w-full bg-[#EFE9DC] h-1.5 rounded-full overflow-hidden">
                    <div class="bg-emerald-600 h-full transition-all" [style.width.%]="getDayProgress(day.dateStr)">
                    </div>
                </div>
            </div>
        </div>
        }
    </div>

    <!-- 4. الـ Modal المنبثق عند الضغط على أي يوم -->
    @if (isDayModalOpen()) {
    <div (click)="closeDayModal()"
        class="fixed inset-0 z-50 bg-stone-900/45 backdrop-blur-xs flex items-center justify-center p-3 md:p-6">

        <div (click)="$event.stopPropagation()"
            class="bg-[#FAF7F0] w-full max-w-4xl max-h-[90vh] rounded-3xl shadow-2xl border border-[#E5DEC9] flex flex-col overflow-hidden">

            <div
                class="bg-[#FFFDF9] px-6 py-4 border-b border-[#E5DEC9] flex items-center justify-between gap-4 shrink-0">
                <div>
                    <h3 class="text-lg md:text-xl font-bold text-stone-800">{{ selectedDateArabicLabel() }}</h3>
                    <p class="text-xs text-stone-500 mt-0.5">تقسيم اليوم حسب الصلوات الخمس مع الأوراد والعبادات الثابتة
                    </p>
                </div>

                <div class="flex items-center gap-3">
                    <span
                        class="px-3 py-1 rounded-xl bg-emerald-50 text-emerald-800 border border-emerald-200 text-xs md:text-sm font-bold">
                        الإنجاز: {{ selectedDayProgress() }}%
                    </span>
                    <button (click)="closeDayModal()"
                        class="w-9 h-9 rounded-xl bg-[#F4EFE6] hover:bg-red-100 hover:text-red-700 text-stone-600 font-bold flex items-center justify-center transition">
                        ✕
                    </button>
                </div>
            </div>

            <div class="bg-[#FFFDF9] px-6 py-3.5 border-b border-[#E5DEC9] shrink-0">
                <div class="day-modal-form grid grid-cols-1 md:grid-cols-12 gap-2">
                    <input type="text" [(ngModel)]="newTaskTitle" (keyup.enter)="createTask()"
                        placeholder="اكتبي مهمة جديدة في هذا اليوم..."
                        class="md:col-span-4 px-3.5 py-2 rounded-xl border border-[#E5DEC9] bg-[#F8F5EE] text-sm focus:outline-none focus:border-emerald-600" />

                    <select [(ngModel)]="newTaskSlot"
                        class="md:col-span-2 px-2.5 py-2 rounded-xl border border-[#E5DEC9] bg-[#F8F5EE] text-xs md:text-sm text-stone-700">
                        @for (sec of prayerSections; track sec.key) {
                        <option [value]="sec.key">{{ sec.icon }} {{ sec.label }}</option>
                        }
                    </select>

                    <select [(ngModel)]="newTaskPriority"
                        class="md:col-span-2 px-2.5 py-2 rounded-xl border border-[#E5DEC9] bg-[#F8F5EE] text-xs md:text-sm text-stone-700">
                        <option value="high">عالية 🔴</option>
                        <option value="medium">متوسطة 🟡</option>
                        <option value="low">عادية 🟢</option>
                    </select>

                    <select [(ngModel)]="newTaskAlarmType"
                        class="md:col-span-2 px-2.5 py-2 rounded-xl border border-[#E5DEC9] bg-[#F8F5EE] text-xs md:text-sm text-stone-700">
                        <option value="none">بدون منبه</option>
                        <option value="reminder">تذكير 🔔</option>
                        <option value="persistent_alarm">منبه ملح ⏰</option>
                    </select>

                    @if (newTaskAlarmType !== 'none') {
                    <input type="time" [(ngModel)]="newTaskAlarmTime"
                        class="md:col-span-2 px-2.5 py-2 rounded-xl border border-[#E5DEC9] bg-[#F8F5EE] text-xs md:text-sm text-stone-700" />
                    }

                    <button (click)="createTask()"
                        class="md:col-span-2 px-4 py-2 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white font-semibold text-sm transition">
                        + إضافة
                    </button>
                </div>
            </div>

            <div class="p-6 overflow-y-auto space-y-4">
                @for (section of prayerSections; track section.key) {
                <div class="bg-[#FFFDF9] rounded-2xl p-4 shadow-xs border border-[#E5DEC9] space-y-2.5">
                    <div class="flex items-center justify-between pb-2 border-b border-[#EFE9DC]">
                        <h4 class="font-bold text-stone-800 flex items-center gap-2 text-sm md:text-base">
                            <span>{{ section.icon }}</span>
                            <span>{{ section.label }}</span>
                        </h4>
                        <span class="text-xs text-stone-400">
                            {{ getTasksForSlot(section.key).length }} بنود
                        </span>
                    </div>

                    <div class="space-y-2">
                        @for (task of getTasksForSlot(section.key); track task.id) {
                        <div [class.opacity-60]="task.completed" [class.bg-emerald-50/70]="task.isCoreHabit"
                            [class.border-emerald-200/80]="task.isCoreHabit" [class.bg-[#F8F5EE]]="!task.isCoreHabit"
                            [class.border-[#EAE2D3]]="!task.isCoreHabit"
                            class="flex items-center justify-between gap-2 p-2.5 rounded-xl border transition">
                            <div class="flex items-center gap-3 min-w-0">
                                <input type="checkbox" [checked]="task.completed"
                                    (change)="planner.toggleTaskCompletion(task.id)"
                                    class="w-4 h-4 accent-emerald-700 rounded cursor-pointer shrink-0" />
                                <div class="truncate">
                                    <div class="flex items-center gap-2">
                                        <p [class.line-through]="task.completed"
                                            class="text-sm font-medium text-stone-800 truncate">
                                            {{ task.title }}
                                        </p>
                                        @if (task.isCoreHabit) {
                                        <span
                                            class="text-[10px] px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 font-semibold shrink-0">
                                            أساسي
                                        </span>
                                        }
                                    </div>

                                    @if (!task.isCoreHabit) {
                                    <div class="flex items-center gap-2 text-[11px] text-stone-500 mt-0.5">
                                        <span>
                                            {{ task.priority === 'high' ? '🔴 عالية' : task.priority === 'medium' ? '🟡
                                            متوسطة' : '🟢 عادية' }}
                                        </span>
                                        @if (task.pomodoroSessionsCompleted > 0) {
                                        <span class="text-emerald-700 font-medium">⏱ {{ task.pomodoroSessionsCompleted
                                            }} جلسة</span>
                                        }
                                        @if (task.alarm.type !== 'none') {
                                        <span class="text-amber-700">
                                            {{ task.alarm.type === 'persistent_alarm' ? '⏰' : '🔔' }} {{ task.alarm.time
                                            }}
                                        </span>
                                        }
                                    </div>
                                    }
                                </div>
                            </div>

                            <div class="flex items-center gap-1.5 shrink-0">
                                @if (!task.completed&& !task.isCoreHabit) {
                                <button (click)="planner.selectTaskForTimer(task.id)"
                                    [class.bg-emerald-700]="planner.activeTaskId() === task.id"
                                    [class.text-white]="planner.activeTaskId() === task.id"
                                    [class.bg-white]="planner.activeTaskId() !== task.id"
                                    [class.text-emerald-800]="planner.activeTaskId() !== task.id"
                                    class="px-3 py-1 text-xs font-semibold rounded-lg border border-emerald-200 hover:bg-emerald-700 hover:text-white transition">
                                    {{ planner.activeTaskId() === task.id ? 'قيد التركيز' : 'ابدأ' }}
                                </button>
                                }
                                @if (!task.isCoreHabit) {
                                <button (click)="planner.deleteTask(task.id)" title="حذف"
                                    class="p-1.5 text-xs rounded-lg hover:bg-red-100 text-red-600 transition">
                                    ✕
                                </button>
                                }
                            </div>
                        </div>
                        }
                    </div>
                </div>
                }
            </div>

        </div>
    </div>
    }

</div>
```

**💡 شرح مختصر للبنية والدور الوظيفي:**  
أغنى قوالب المشروع؛ يشمل شريط مؤقت البومودورو القابل للطي والتوسيع مع حلقة SVG الدائرية التفاعلية وزر تبديل الأصوات الهادئة ومودال تخصيص الدقائق، وشريط التنقل بين أسابيع الشهر، وبطاقات أيام الأسبوع مع أشرطة نسب الإنجاز، ومودال تفاصيل اليوم مقسماً حسب الصلوات الخمس مع المهام والأوراد الثابتة وأزرار بدء جلسات التركيز.

---
### 📄 تنسيق المخطط الأسبوعي (weekly-planner.css) (`src/app/pages/weekly-planner/weekly-planner.css`)

```css
/* إخفاء أسهم المتصفح الافتراضية في خانة الدقائق */
input[type='number']::-webkit-inner-spin-button,
input[type='number']::-webkit-outer-spin-button {
    -webkit-appearance: none;
    margin: 0;
}

/* ========================================================
   استجابة المخطط الأسبوعي ومؤقت البومودورو للموبايل
   ======================================================== */
@media (max-width: 768px) {
    /* أزرار الأسابيع قابلة للتمرير الأفقي السلس */
    .week-buttons-container {
        display: flex;
        overflow-x: auto;
        -webkit-overflow-scrolling: touch;
        padding-bottom: 4px;
        gap: 6px;
        width: 100%;
        scrollbar-width: none;
    }

    .week-buttons-container::-webkit-scrollbar {
        display: none;
    }

    /* تحسين مساحة الضغط للمهام ومربعات الاختيار */
    input[type='checkbox'] {
        width: 20px;
        height: 20px;
        min-width: 20px;
        cursor: pointer;
    }

    /* مدخلات المودال مريحة للمس */
    .day-modal-form input,
    .day-modal-form select,
    .day-modal-form button {
        min-height: 42px;
        font-size: 14px;
    }
}

@media (max-width: 400px) {
    /* ضبط التايمر للشاشات شديدة الصغر */
    .pomodoro-circle-wrapper {
        width: 210px !important;
        height: 210px !important;
    }

    .pomodoro-circle-wrapper .text-4xl,
    .pomodoro-circle-wrapper .text-5xl {
        font-size: 2.1rem !important;
    }
}
```

**💡 شرح مختصر للبنية والدور الوظيفي:**  
تحسينات اللمس والتجاوب للأجهزة الصغيرة؛ ضبط حجم حلقة التايمر الدائرية على أصغر الشاشات (< 400px)، وتوفير تمرير أفقي لأزرار الأسابيع، وتكبير مربعات الاختيار لتسهيل التفاعل باللمس.

---

---

## 5. المكونات العامة والتوجيه (Core Components & Routing)
يشمل هذا القسم المكونات المشتركة الدائمة في إطار التطبيق الخارجي، بالإضافة لملفات إعداد التوجيه وتكوين Angular 19 والتنسيق الرئيسي.
### 📄 شريط التنقل العلوي (navbar.ts) (`src/app/Components/navbar/navbar.ts`)

```typescript
import { Component, inject, OnInit, signal } from '@angular/core';
import { PlannerUser } from '../../Services/planner-user.service';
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

**💡 شرح مختصر للبنية والدور الوظيفي:**  
يستمع لأحداث التوجيه `Router.events` ويحولها لـ Signal عبر `toSignal` لمعرفة هل المستخدمة في صفحة الغلاف أم لا (`isCoverPage`)، يدير حالة القائمة المنسدلة بالموبايل `isMobileMenuOpen` ويغلقها تلقائياً عند الانتقال، ويقرأ اسم المستخدمة من `PlannerUser` ويعرض التاريخين الهجري والميلادي بتنسيق دقيق.

---
### 📄 قالب شريط التنقل العلوي (navbar.html) (`src/app/Components/navbar/navbar.html`)

```html
<!-- زر الهامبرجر العائم في الموبايل -->
<div class="mobile-nav-bar" dir="rtl">
    <button type="button" (click)="toggleMobileMenu()" class="mobile-hamburger-btn"
        [class.active]="isMobileMenuOpen()"
        [attr.aria-label]="isMobileMenuOpen() ? 'إغلاق القائمة' : 'فتح القائمة'"
        [title]="isMobileMenuOpen() ? 'إغلاق القائمة' : 'فتح القائمة'">
        @if (!isMobileMenuOpen()) {
        <svg class="w-5 h-5 stroke-current" fill="none" stroke-width="2.2" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" d="M4 6h16M4 12h16M4 18h16" />
        </svg>
        } @else {
        <svg class="w-5 h-5 stroke-current" fill="none" stroke-width="2.2" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" d="M6 18L18 6M6 6l12 12" />
        </svg>
        }
    </button>
</div>

<!-- خلفية شفافة تغلق القائمة عند النقر خارجها في الموبايل -->
@if (isMobileMenuOpen()) {
<div class="mobile-menu-backdrop" (click)="closeMobileMenu()"></div>
}

<!-- شريط النافبار الأصلي (دائم الظهور في سطح المكتب، وقائمة منسدلة عند الطلب في الموبايل) -->
<div class="menu sticky top-0 z-50 bg-[#2C4D35] w-full shadow-md" [class.mobile-open]="isMobileMenuOpen()">
    <ul>
        <li class="brand-item flex items-center gap-2">
            <img src="/LOGO.png" alt="Sakeena Logo">
            <p class="capitalize"> sakeena life planner</p>
        </li>

        @if (!isCoverPage() && userName()) {
        <!-- الكبسولة مع تفعيل اتجاه RTL -->
        <div dir="rtl"
            class="navbar-user-capsule flex items-center gap-2.5 px-3.5 py-1.5 rounded-full bg-[#f4f7f4] border border-[#e2eae2] shadow-sm">

            <!-- 1. الدائرة بحرف الاسم على اليمين أولاً -->
            <div
                class="w-8 h-8 rounded-full bg-gradient-to-tr from-[#2d4a3e] to-[#406856] text-[#e8f0eb] flex items-center justify-center font-bold text-sm shadow-inner shrink-0">
                {{ userName().charAt(0) }}
            </div>

            <!-- 2. النصوص بمحاذاة اليمين -->
            <div class="flex flex-col text-right">
                <span class="text-[10px] text-[#718b7e] font-medium leading-none mb-1">مرحباً بكِ</span>
                <div class="flex items-center gap-1.5 leading-none">
                    <span class="text-xs font-bold text-[#1f382e]">
                        {{ userName() }}
                    </span>
                    <span class="inline-block w-1.5 h-1.5 rounded-full bg-[#c29342]"></span>
                </div>
            </div>

        </div>
        }

        <li class="date-item">
            {{currentDateText}}
        </li>
    </ul>
</div>
```

**💡 شرح مختصر للبنية والدور الوظيفي:**  
يحتوي على زر الهامبرجر العائم في الموبايل، وخلفية الإغلاق الشفافة، وشعار سكينة، والكبسولة التفاعلية التي تظهر حرف الاسم والاسم الكامل عند التنقل داخل الأجندة، مع شريط التاريخ المزدوج.

---
### 📄 تنسيق شريط التنقل العلوي (navbar.css) (`src/app/Components/navbar/navbar.css`)

```css
/* From Uiverse.io by mymiamo */

.menu {
    width: 90%;
    margin: 15px auto;
    padding: 12px 24px;
    border-radius: 20px;

    background: #ffffff;

    border: 1px solid #e2ddd3;

    box-shadow: 0 4px 15px rgba(0, 0, 0, 0.04);

    display: flex;
    justify-content: space-between;
    align-items: center;
    z-index: 50;
}

.menu ul {
    width: 100%;
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 0 2rem;
}

.menu ul li img {
    width: 60px;
}

/* افتراضياً يتم إخفاء أزرار الموبايل على الشاشات الكبيرة */
.mobile-nav-bar,
.mobile-menu-backdrop {
    display: none;
}

/* ========================================================
   استجابة شريط التنقل العلوي للموبايل (Mobile Hamburger Toggle)
   ======================================================== */
@media (max-width: 768px) {
    /* زر الهامبرجر العائم في الزاوية العلوية */
    .mobile-nav-bar {
        display: flex;
        position: fixed;
        top: 14px;
        right: 16px;
        z-index: 60;
        pointer-events: auto;
    }

    .mobile-hamburger-btn {
        display: flex;
        align-items: center;
        justify-content: center;
        width: 44px;
        height: 44px;
        border-radius: 12px;
        background: #2C4D35;
        color: #ffffff;
        border: 1.5px solid rgba(255, 255, 255, 0.2);
        box-shadow: 0 4px 14px rgba(44, 77, 53, 0.25);
        cursor: pointer;
        transition: all 0.22s cubic-bezier(0.4, 0, 0.2, 1);
    }

    .mobile-hamburger-btn:hover {
        background: #24422e;
        transform: scale(1.04);
    }

    .mobile-hamburger-btn.active {
        background: #ffffff;
        color: #2C4D35;
        border-color: #2C4D35;
        box-shadow: 0 4px 16px rgba(0, 0, 0, 0.12);
    }

    /* خلفية ضبابية لتسهيل الإغلاق عند النقر بالخارج */
    .mobile-menu-backdrop {
        display: block;
        position: fixed;
        inset: 0;
        background: rgba(0, 0, 0, 0.35);
        backdrop-filter: blur(2px);
        z-index: 54;
    }

    /* إخفاء محتوى النافبار افتراضياً لتوفير المساحة الرأسية */
    .menu {
        display: none !important;
    }

    /* إظهار القائمة المنسدلة بسلاسة عند فتح زر الهامبرجر */
    .menu.mobile-open {
        display: flex !important;
        position: fixed !important;
        top: 66px !important;
        right: 14px !important;
        left: 14px !important;
        width: auto !important;
        margin: 0 !important;
        padding: 16px !important;
        border-radius: 18px !important;
        background: #ffffff !important;
        border: 1px solid #e2ddd3 !important;
        box-shadow: 0 10px 30px rgba(0, 0, 0, 0.12) !important;
        z-index: 55 !important;
        flex-direction: column !important;
        animation: mobileMenuFade 0.22s ease-out forwards;
    }

    .menu.mobile-open ul {
        display: flex !important;
        flex-direction: column !important;
        align-items: center !important;
        justify-content: center !important;
        gap: 12px !important;
        padding: 0 !important;
        width: 100% !important;
    }

    .menu.mobile-open ul li {
        width: 100%;
        display: flex;
        justify-content: center;
        align-items: center;
    }

    .menu.mobile-open ul li.brand-item img {
        width: 42px;
    }

    .menu.mobile-open ul li.brand-item p {
        font-size: 0.95rem;
        font-weight: 700;
        color: #2C4D35;
    }

    .menu.mobile-open .navbar-user-capsule {
        padding: 5px 12px !important;
        gap: 8px !important;
        margin: 0 auto;
    }

    .menu.mobile-open .date-item {
        font-size: 0.78rem;
        color: #57534e;
        text-align: center;
        border-top: 1px dashed #e2ddd3;
        padding-top: 10px;
        width: 90% !important;
    }
}

@keyframes mobileMenuFade {
    from {
        opacity: 0;
        transform: translateY(-8px);
    }
    to {
        opacity: 1;
        transform: translateY(0);
    }
}
```

**💡 شرح مختصر للبنية والدور الوظيفي:**  
قائمة عائمة مثبتة في أعلى الصفحة بزوايا دائرية وظلال ناعمة على سطح المكتب، ومجهزة على الموبايل لتكون مخفية افتراضياً وتفتح كقائمة منسدلة أنيقة عند الضغط على زر الهامبرجر العائم ذي اللون الأخضر الزيتي والأبيض.

---
### 📄 القائمة الجانبية (sidebar.ts) (`src/app/Components/sidebar/sidebar.ts`)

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

**💡 شرح مختصر للبنية والدور الوظيفي:**  
يدير حالة فتح وطي القائمة الجانبية `isExpanded: boolean`.

---
### 📄 قالب القائمة الجانبية (sidebar.html) (`src/app/Components/sidebar/sidebar.html`)

```html
<div dir="rtl" class="sidebar-wrapper fixed right-6 top-28 z-50 flex flex-col items-center transition-all duration-300 ease-in-out"
    [class.w-52]="isExpanded" [class.w-16]="!isExpanded">
    <nav
        class="sidebar-nav w-full ease-in-out duration-300 rounded-2xl bg-white border border-stone-200 shadow-sm shadow-stone-300/40 p-2 space-y-1.5 overflow-hidden">
        <!-- زر فتح وإغلاق السايد بار -->
        <button type="button" (click)="toggleSidebar()"
            class="sidebar-toggle-btn w-full h-10 flex items-center justify-center text-stone-500 hover:text-stone-800 hover:bg-stone-100 rounded-xl transition-colors mb-1"
            [title]="isExpanded ? 'تصغير القائمة' : 'توسيع القائمة'">
            <svg class="w-5 h-5 transition-transform duration-300" [class.rotate-180]="isExpanded" viewBox="0 0 24 24"
                fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <polyline points="15 18 9 12 15 6"></polyline>
            </svg>
        </button>

        <!-- 1. الغلاف والهوية -->
        <a routerLink="/cover" routerLinkActive="bg-[#ede8df] text-stone-900 shadow-sm border-stone-200"
            class="sidebar-link relative w-full h-12 px-3 ease-in-out duration-200 border border-transparent flex items-center gap-3 text-stone-600 rounded-xl cursor-pointer hover:bg-stone-50"
            title="الغلاف والهوية">
            <svg class="w-5 h-5 flex-shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"
                stroke-linecap="round" stroke-linejoin="round">
                <path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"></path>
                <path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"></path>
            </svg>
            <span class="sidebar-link-text text-sm font-semibold select-none whitespace-nowrap transition-opacity duration-200"
                [class.opacity-100]="isExpanded" [class.hidden]="!isExpanded">
                الغلاف والهوية
            </span>
        </a>

        <!-- 2. أهداف السنة -->
        <a routerLink="/goals" routerLinkActive="bg-[#ede8df] text-stone-900 shadow-sm border-stone-200"
            class="sidebar-link relative w-full h-12 px-3 ease-in-out duration-200 border border-transparent flex items-center gap-3 text-stone-600 rounded-xl cursor-pointer hover:bg-stone-50"
            title="أهداف السنة">
            <svg class="w-5 h-5 flex-shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"
                stroke-linecap="round" stroke-linejoin="round">
                <circle cx="12" cy="12" r="10"></circle>
                <circle cx="12" cy="12" r="6"></circle>
                <circle cx="12" cy="12" r="2"></circle>
            </svg>
            <span class="sidebar-link-text text-sm font-semibold select-none whitespace-nowrap transition-opacity duration-200"
                [class.opacity-100]="isExpanded" [class.hidden]="!isExpanded">
                أهداف السنة
            </span>
        </a>

        <!-- 3. لوحة الرؤية -->
        <a routerLink="/vision" routerLinkActive="bg-[#ede8df] text-stone-900 shadow-sm border-stone-200"
            class="sidebar-link relative w-full h-12 px-3 ease-in-out duration-200 border border-transparent flex items-center gap-3 text-stone-600 rounded-xl cursor-pointer hover:bg-stone-50"
            title="لوحة الرؤية">
            <svg class="w-5 h-5 flex-shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"
                stroke-linecap="round" stroke-linejoin="round">
                <rect width="18" height="18" x="3" y="3" rx="2" ry="2"></rect>
                <circle cx="9" cy="9" r="2"></circle>
                <path d="m21 15-3.086-3.086a2 2 0 0 0-2.828 0L6 21"></path>
            </svg>
            <span class="sidebar-link-text text-sm font-semibold select-none whitespace-nowrap transition-opacity duration-200"
                [class.opacity-100]="isExpanded" [class.hidden]="!isExpanded">
                لوحة الرؤية
            </span>
        </a>

        <!-- 4. نظرة السنة -->
        <a routerLink="/year-view" routerLinkActive="bg-[#ede8df] text-stone-900 shadow-sm border-stone-200"
            class="sidebar-link relative w-full h-12 px-3 ease-in-out duration-200 border border-transparent flex items-center gap-3 text-stone-600 rounded-xl cursor-pointer hover:bg-stone-50"
            title="نظرة السنة">
            <svg class="w-5 h-5 flex-shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"
                stroke-linecap="round" stroke-linejoin="round">
                <rect width="18" height="18" x="3" y="4" rx="2" ry="2"></rect>
                <line x1="16" x2="16" y1="2" y2="6"></line>
                <line x1="8" x2="8" y1="2" y2="6"></line>
                <line x1="3" x2="21" y1="10" y2="10"></line>
            </svg>
            <span class="sidebar-link-text text-sm font-semibold select-none whitespace-nowrap transition-opacity duration-200"
                [class.opacity-100]="isExpanded" [class.hidden]="!isExpanded">
                نظرة السنة
            </span>
        </a>

        <!-- 5. تخطيط الشهر -->
        <a routerLink="/month-plan" routerLinkActive="bg-[#ede8df] text-stone-900 shadow-sm border-stone-200"
            class="sidebar-link relative w-full h-12 px-3 ease-in-out duration-200 border border-transparent flex items-center gap-3 text-stone-600 rounded-xl cursor-pointer hover:bg-stone-50"
            title="تخطيط الشهر">
            <svg class="w-5 h-5 flex-shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"
                stroke-linecap="round" stroke-linejoin="round">
                <rect width="18" height="18" x="3" y="4" rx="2" ry="2"></rect>
                <line x1="16" x2="16" y1="2" y2="6"></line>
                <line x1="8" x2="8" y1="2" y2="6"></line>
                <line x1="3" x2="21" y1="10" y2="10"></line>
            </svg>
            <span class="sidebar-link-text text-sm font-semibold select-none whitespace-nowrap transition-opacity duration-200"
                [class.opacity-100]="isExpanded" [class.hidden]="!isExpanded">
                تخطيط الشهر
            </span>
        </a>

        <!-- 6. أهداف الشهر -->
        <a routerLink="/habits" routerLinkActive="bg-[#ede8df] text-stone-900 shadow-sm border-stone-200"
            class="sidebar-link relative w-full h-12 px-3 ease-in-out duration-200 border border-transparent flex items-center gap-3 text-stone-600 rounded-xl cursor-pointer hover:bg-stone-50"
            title="أهداف الشهر">
            <svg class="w-5 h-5 flex-shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"
                stroke-linecap="round" stroke-linejoin="round">
                <path d="M3 12a9 9 0 0 1 9-9 9.75 9.75 0 0 1 6.74 2.74L21 8"></path>
                <path d="M21 3v5h-5"></path>
                <path d="M21 12a9 9 0 0 1-9 9 9.75 9.75 0 0 1-6.74-2.74L3 16"></path>
                <path d="M8 16H3v5"></path>
            </svg>
            <span class="sidebar-link-text text-sm font-semibold select-none whitespace-nowrap transition-opacity duration-200"
                [class.opacity-100]="isExpanded" [class.hidden]="!isExpanded">
                أهداف الشهر
            </span>
        </a>

        <!-- 7. ميزانية الشهر -->
        <a routerLink="/budgets" routerLinkActive="bg-[#ede8df] text-stone-900 shadow-sm border-stone-200"
            class="sidebar-link relative w-full h-12 px-3 ease-in-out duration-200 border border-transparent flex items-center gap-3 text-stone-600 rounded-xl cursor-pointer hover:bg-stone-50"
            title="ميزانية الشهر">
            <svg class="w-5 h-5 flex-shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"
                stroke-linecap="round" stroke-linejoin="round">
                <path
                    d="M19 7V4a1 1 0 0 0-1-1H5a2 2 0 0 0 0 4h15a1 1 0 0 1 1 1v4h-3a2 2 0 0 0 0 4h3a1 1 0 0 0 1-1v-2a1 1 0 0 0-1-1">
                </path>
                <path d="M3 5v14a2 2 0 0 0 2 2h15a1 1 0 0 0 1-1v-4"></path>
            </svg>
            <span class="sidebar-link-text text-sm font-semibold select-none whitespace-nowrap transition-opacity duration-200"
                [class.opacity-100]="isExpanded" [class.hidden]="!isExpanded">
                ميزانية الشهر
            </span>
        </a>

        <!-- 8. التخطيط الأسبوعي واليومي -->
        <a routerLink="/weekly-planner" routerLinkActive="bg-[#ede8df] text-stone-900 shadow-sm border-stone-200"
            class="sidebar-link relative w-full h-12 px-3 ease-in-out duration-200 border border-transparent flex items-center gap-3 text-stone-600 rounded-xl cursor-pointer hover:bg-stone-50"
            title="التخطيط اليومي">
            <svg class="w-5 h-5 flex-shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"
                stroke-linecap="round" stroke-linejoin="round">
                <rect width="18" height="18" x="3" y="4" rx="2" ry="2"></rect>
                <line x1="16" x2="16" y1="2" y2="6"></line>
                <line x1="8" x2="8" y1="2" y2="6"></line>
                <line x1="3" x2="21" y1="10" y2="10"></line>
            </svg>
            <span class="sidebar-link-text text-sm font-semibold select-none whitespace-nowrap transition-opacity duration-200"
                [class.opacity-100]="isExpanded" [class.hidden]="!isExpanded">
                التخطيط اليومي
            </span>
        </a>
    </nav>
</div>
```

**💡 شرح مختصر للبنية والدور الوظيفي:**  
قائمة جانبية عائمة في الجهة اليمنى (`dir="rtl"`) مع أيقونات SVG أنيقة لكافة أقسام التطبيق الثمانية، وتلوين تلقائي للرابط النشط عبر `routerLinkActive`، وتتحول لشريط تنقل سفلي في الموبايل.

---
### 📄 تنسيق القائمة الجانبية وشريط التنقل السفلي (sidebar.css) (`src/app/Components/sidebar/sidebar.css`)

```css
/* ========================================================
   تحويل السايدبار إلى شريط تنقل سفلي في الموبايل (Bottom Navigation Bar)
   ======================================================== */
@media (max-width: 768px) {
    .sidebar-wrapper {
        position: fixed !important;
        bottom: 0 !important;
        left: 0 !important;
        right: 0 !important;
        top: auto !important;
        width: 100% !important;
        z-index: 50 !important;
        margin: 0 !important;
        padding: 0 !important;
        flex-direction: row !important;
    }

    .sidebar-nav {
        border-radius: 20px 20px 0 0 !important;
        border-bottom: none !important;
        border-left: none !important;
        border-right: none !important;
        box-shadow: 0 -4px 20px rgba(0, 0, 0, 0.08) !important;
        display: flex !important;
        flex-direction: row !important;
        justify-content: space-around !important;
        align-items: center !important;
        padding: 6px 4px !important;
        margin: 0 !important;
        gap: 2px !important;
        overflow-x: auto !important;
        overflow-y: hidden !important;
        -webkit-overflow-scrolling: touch;
        scrollbar-width: none;
    }

    .sidebar-nav::-webkit-scrollbar {
        display: none;
    }

    .sidebar-toggle-btn {
        display: none !important;
    }

    .sidebar-link {
        width: auto !important;
        height: auto !important;
        min-height: 48px !important;
        min-width: 44px !important;
        flex: 1 1 0% !important;
        flex-direction: column !important;
        justify-content: center !important;
        align-items: center !important;
        gap: 2px !important;
        padding: 6px 2px !important;
        border-radius: 12px !important;
        text-align: center !important;
    }

    .sidebar-link svg {
        width: 20px !important;
        height: 20px !important;
        flex-shrink: 0 !important;
    }

    .sidebar-link-text {
        display: block !important;
        opacity: 1 !important;
        font-size: 9px !important;
        line-height: 1.1 !important;
        white-space: nowrap !important;
        font-weight: 600 !important;
    }
}

@media (max-width: 480px) {
    .sidebar-nav {
        padding: 4px 2px !important;
        justify-content: space-between !important;
    }

    .sidebar-link {
        min-width: 40px !important;
        padding: 4px 2px !important;
    }

    .sidebar-link-text {
        font-size: 8.5px !important;
    }
}
```

**💡 شرح مختصر للبنية والدور الوظيفي:**  
ينفذ التحول الذكي: قائمة عائمة على سطح المكتب، وتتحول على الموبايل (<= 768px) لشريط تنقل سفلي ثابت (Bottom Navigation Bar) مع إخفاء زر الطي/التوسيع وتوزيع الأيقونات بمرونة.

---
### 📄 ملف التوجيه والمسارات (app.routes.ts) (`src/app/app.routes.ts`)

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

**💡 شرح مختصر للبنية والدور الوظيفي:**  
يعرّف مسارات التطبيق الثمانية مع التوجيه الافتراضي لصفحة الغلاف (`cover`).

---
### 📄 إعدادات التطبيق (app.config.ts) (`src/app/app.config.ts`)

```typescript
import { ApplicationConfig, provideBrowserGlobalErrorListeners, provideZoneChangeDetection } from '@angular/core';
import { provideRouter, withViewTransitions } from '@angular/router';


import { routes } from './app.routes';

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideZoneChangeDetection({ eventCoalescing: true }),
    provideRouter(routes, withViewTransitions())
  ]
};
```

**💡 شرح مختصر للبنية والدور الوظيفي:**  
يوفر مزودات Angular 19 الحديثة بما فيها `provideRouter(routes)` و `provideZoneChangeDetection`.

---
### 📄 المكون الجذري للتطبيق (app.ts و app.html) (`src/app/app.ts`)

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

**💡 شرح مختصر للبنية والدور الوظيفي:**  
يجمع شريط التنقل `app-navbar` والقائمة الجانبية `app-sidebar` وحاوية المسارات الرئيسية `<router-outlet>`.

---
### 📄 تنسيق المكون الجذري (app.css) (`src/app/app.css`)

```css
main {
    position: relative;
    width: 100%;
    min-height: calc(100vh - 70px);
    overflow-x: hidden;
}

/* ========================================================
   استجابة الشاشات الصغيرة والموبايل (Mobile & Tablet)
   ======================================================== */
@media (max-width: 768px) {
    main {
        padding-bottom: 85px;
        overflow-x: hidden;
    }
}
```

**💡 شرح مختصر للبنية والدور الوظيفي:**  
يضمن إضافة مسافة أمان سفلية في الموبايل (`padding-bottom: 85px`) لمنع تداخل شريط التنقل السفلي مع محتويات الصفحات، مع منع التمرير الأفقي.

---

---

## 6. مصفوفة الـ Signals الشاملة ودورة حياة البيانات

| اسم الـ Signal / الحالة | النوع (Type) | المالك (Owner) | المصدر الأساسي | المستهلكون والأثر في الواجهة | آلية واستراتيجية التخزين |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **`userName`** | `WritableSignal<string>` | `PlannerUser` | إدخال `CoverPage` أو LocalStorage | كبسولة الـ Navbar + نافذة ترحيب `Goals` | `sakeena_user_name` |
| **`userIntention`** | `WritableSignal<string>` | `PlannerUser` | إدخال `CoverPage` أو LocalStorage | كارت الشعار بمودال ترحيب `Goals` | `sakeena_user_intention` |
| **`isMobileMenuOpen`** | `WritableSignal<boolean>` | `Navbar` Component | نقر زر الهامبرجر / أحداث التوجيه | فتح وإغلاق قائمة النافبار المنسدلة بالموبايل | حالة تفاعلية مؤقتة (UI State) |
| **`currentDateSignal`** | `WritableSignal<Date>` | `MonthStateService` | التاريخ المحفوظ أو تاريخ اليوم | توحيد التقويم في كافة صفحات الشهر | `sakeena_selected_month` |
| **`currentMonthKey`** | `Signal<string>` (`computed`) | `MonthStateService` | مشتق من `currentDateSignal` | مفتاح عزل بيانات الشهور (`YYYY-MM`) | مشتق ديناميكياً (`YYYY-MM`) |
| **`currentMonthLabel`** | `Signal<string>` (`computed`) | `MonthStateService` | مشتق من `currentDateSignal` | عناوين الشهور بالعربية في كافة الصفحات | مشتق ديناميكياً |
| **`categories`** | `WritableSignal<GoalCategory[]>` | `Goals` Component | المصفوفة الافتراضية + LocalStorage | شبكة أهداف السنة للأركان الأربعة | `sakina_goals` |
| **`monthlyData`** | `WritableSignal<MonthlyGoalData>` | `Habits` Component | LocalStorage بناءً على `currentMonthKey` | كروت الأركان الأربعة، متتبع العادات 31 يوماً، والتقييم | `monthly_planner_${monthKey}` |
| **`allMonthsData`** | `WritableSignal<Record<string, MonthlyBudgetData>>` | `Budgets` Component | LocalStorage | الدخل، الادخار، المصروفات، والمتبقي لكل شهر | `sakeena_budget_months_data` |
| **`tasksSignal`** | `WritableSignal<PlannerTask[]>` | `WeeklyPlannerService` | LocalStorage بناءً على `currentMonthKey` | مهام الفروض الخمسة، الأوراد، ونسب الإنجاز | `sakeena_planner_v2_${monthKey}` |
| **`timerMode`** | `WritableSignal<'focus'|'shortBreak'|'longBreak'>` | `WeeklyPlannerService` | تبديل المستخدمة | ضبط أوقات وألوان ومسار تايمر البومودورو | حالة جلسة لحظية |
| **`remainingSeconds`** | `WritableSignal<number>` | `WeeklyPlannerService` | مؤقت الـ Interval | العد التنازلي الحي للثواني | حالة جلسة لحظية |
| **`progressPercent`** | `Signal<number>` (`computed`) | `WeeklyPlannerService` | مشتق من الثواني المتبقية والمدة | رسم دائرة الـ SVG بدقة وتحديث الأرقام | مشتق ديناميكياً |
| **`visionItems`** | `VisionItem[]` | `Vision` Component | رفع الصور + ضغط Canvas | معرض صور لوحة الرؤية البصرية | `sakeena_vision_board` |

---
*تم إنشاء وتحديث هذا التوثيق المعماري الشامل والدقيق لمشروع Sakeena Life Planner بواسطة Antigravity AI ليكون مرجعاً موحداً وكاملاً ومثالياً للاستعلام والتحليل الذكي بواسطة Google NotebookLM.*
