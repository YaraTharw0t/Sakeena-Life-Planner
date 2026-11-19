# 🌿 الدليل الشامل والمعماري لجميع خدمات تطبيق سكينة (Sakeena Life Planner)
## Complete Services Source Code & Technical Architecture Guide

يحتوي هذا الملف على **الأكواد الكاملة بنسبة 100% وبدون أي اختصار أو اقتطاع** لجميع الخدمات البرمجية (Services) في تطبيق **سكينة (Sakeena Life Planner)** المبني بإطار العمل **Angular 19+**، بالإضافة إلى شرح معماري تفصيلي باللغة العربية لكل جزء، يوضح دورة حياة البيانات، نمط إدارة الحالة باستخدام الـ Signals الحديثة، والتكامل مع التخزين المحلي ومحرك Web Audio السحابي و Firebase.

---

## 📑 فهرس المحتويات
1. [نظرة عامة على معمارية الخدمات](#-نظرة-عامة-على-معمارية-الخدمات)
2. [مخطط تدفق البيانات والخدمات (Architecture Diagram)](#-مخطط-تدفق-البيانات-والخدمات)
3. [خدمة المصادقة والمزامنة السحابية: AuthService](#1-خدمة-المصادقة-والمزامنة-السحابية-authservice)
   - [الكود البرمجي الكامل](#الكود-البرمجي-الكامل-authservicets)
   - [الشرح المعماري والتقني](#الشرح-المعماري-والتقني-لـ-authservice)
4. [خدمة حالة الشهر والتقويم الموحد: MonthStateService](#2-خدمة-حالة-الشهر-والتقويم-الموحد-monthstateservice)
   - [الكود البرمجي الكامل](#الكود-البرمجي-الكامل-monthstateservicets)
   - [الشرح المعماري والتقني](#الشرح-المعماري-والتقني-لـ-monthstateservice)
5. [خدمة هوية المستخدمة والنية: PlannerUser](#3-خدمة-هوية-المستخدمة-والنية-planneruser)
   - [الكود البرمجي الكامل](#الكود-البرمجي-الكامل-planner-userservicets)
   - [الشرح المعماري والتقني](#الشرح-المعماري-والتقني-لـ-planneruser)
6. [خدمة التخطيط الأسبوعي ومؤقت البومودورو والصوت: WeeklyPlannerService](#4-خدمة-التخطيط-الأسبوعي-ومؤقت-البومودورو-والصوت-weeklyplannerservice)
   - [الكود البرمجي الكامل](#الكود-البرمجي-الكامل-weekly-plannerservicets)
   - [الشرح المعماري والتقني](#الشرح-المعماري-والتقني-لـ-weeklyplannerservice)
7. [جدول مقارنة الـ Signals وحالات التخزين](#-جدول-مقارنة-الـ-signals-وحالات-التخزين)

---

## 🏛 نظرة عامة على معمارية الخدمات

تم تصميم جميع الخدمات في تطبيق سكينة لتتبع أفضل ممارسات **Angular 19+ الحديثة (Modern Angular)**:
1. **Singleton Injections (`providedIn: 'root'`):** كل خدمة تعمل كنسخة واحدة مشتركة على مستوى التطبيق بالكامل، مما يضمن تناسق البيانات بين مختلف الصفحات (Navbar, MonthPlan, WeeklyPlanner, Habits, CoverPage).
2. **Reactivity with Signals:** استبدال معظم الـ BehaviorSubjects التقليدية بـ Angular Signals (`signal`, `computed`, `effect`) لتقديم أداء فائق وتحديث دقيق للواجهة دون الحاجة لـ Zone.js dirty checking المعقد.
3. **Data Resilience (المرونة والمزامنة المزدوجة):** الاعتماد على LocalStorage كطبقة تخزين أولى وسريعة (Offline-first)، مع مزامنة سحابية غير معطلة (Non-blocking) مع Google Cloud Firestore و Firebase Authentication عند توفر اتصال وتسجيل دخول المستخدمة.
4. **Embedded Web Audio Synthesis:** توليد أصوات التركيز الهادئة (صوت المطر والضوضاء البنية) ورنين الأجراس رياضياً بالكامل داخل المتصفح عبر Web Audio API دون الحاجة لتحميل ملفات mp3 خارجية، مما يضمن سرعة فائقة وتوفير استهلاك البيانات.

---

## 📊 مخطط تدفق البيانات والخدمات

```mermaid
flowchart TD
    subgraph UI_Components ["واجهات المستخدم (Components)"]
        Nav["Navbar Component"]
        Cov["Cover Page"]
        Mon["Month Plan"]
        Wk["Weekly Planner & Pomodoro"]
        Hab["Habits Tracker"]
    end

    subgraph Core_Services ["الخدمات المركزية (Core Services)"]
        AuthSvc["AuthService<br/>(Firebase Auth & Profile)"]
        UserSvc["PlannerUser<br/>(User Identity & Intention)"]
        MonthSvc["MonthStateService<br/>(Single Source of Truth for Date)"]
        WeekSvc["WeeklyPlannerService<br/>(Tasks, Pomodoro, Web Audio)"]
    end

    subgraph Storage_Layers ["طبقات التخزين ومحركات النظام"]
        FS[("Cloud Firestore<br/>users/{uid}")]
        LS[("LocalStorage<br/>Offline-First Cache")]
        WA["Web Audio API<br/>(BiquadFilter + Oscillators)"]
        TitleAPI["Browser Title API<br/>(Tab Countdown)"]
    end

    Nav -->|يعرض بيانات المستخدم والتاريخ| AuthSvc
    Nav -->|يعرض التاريخ الهجري والميلادي| MonthSvc
    Cov -->|تعديل الاسم والنية| UserSvc
    Mon -->|تغيير الشهر المختار| MonthSvc
    Wk -->|قراءة المهام وإدارة المؤقت| WeekSvc
    Hab -->|استخدام مفتاح الشهر| MonthSvc

    AuthSvc -->|Sync User Profile| FS
    UserSvc -->|Auto-load & Sync| FS
    UserSvc -->|Fallback & Cache| LS
    MonthSvc -->|حفظ الشهر الحالي| LS
    WeekSvc -->|حفظ وتحميل المهام شهرياً| LS
    WeekSvc -->|يعتمد على مفتاح الشهر| MonthSvc
    WeekSvc -->|توليد الأصوات رياضياً| WA
    WeekSvc -->|تحديث عنوان التاب لحظياً| TitleAPI
```

---

## 1. خدمة المصادقة والمزامنة السحابية: `AuthService`
- **مسار الملف:** `src/app/Services/auth.service.ts`
- **الحجم:** 90 سطرًا برمجيًا
- **المكتبات المستخدمة:** `@angular/fire/auth`, `@angular/fire/firestore`, `@angular/core/rxjs-interop`

### الكود البرمجي الكامل (`auth.service.ts`)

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

### الشرح المعماري والتقني لـ `AuthService`

1. **التحويل من RxJS Observable إلى Signal (`toSignal`):**
   - الدالة `user(this.auth)` من مكتبة `@angular/fire/auth` ترجع `Observable<User | null>`.
   - بدلاً من عمل `subscribe` يدوي وإدارته مع مخاطر تسريب الذاكرة (Memory Leaks)، تم استخدام دالة `toSignal(..., { initialValue: null })`.
   - تُحوّل الدفق اللحظي لحالة تسجيل الدخول مباشرة إلى Reactive Signal نظيفة داخل التطبيق.

2. **الـ Computed Signals للمستخدم وحالة الدخول:**
   - `currentUser`: تقوم بتنظيف وتجهيز كائن المستخدم بنموذج `PlannerUser`، وتضع قيمة افتراضية لطيفة (`مستخدمة سكينة`) في حال لم يتوفر الاسم في حساب المزود.
   - `isLoggedIn`: مشتقة تلقائياً عبر `computed(() => this.currentUser() !== null)` لتمكين أي مكون (مثل شريط التنقل أو صفحات الحماية) من معرفة حالة الدخول فورياً.
   - `isLoading`: لمتابعة حالة نافذة تسجيل الدخول المنبثقة وتعطيل الأزرار أثناء التحميل لمنع النقرات المتكررة.

3. **تسجيل الدخول المتعدد (Google & Apple OAuth):**
   - يدعم تسجيل الدخول عبر Google بـ `GoogleAuthProvider` و Apple بـ `OAuthProvider('apple.com')` مع طلب صلاحيات الاسم والبريد.
   - بمجرد نجاح المصادقة، يتم استدعاء دالة `syncUserProfile` ذاتياً.

4. **المزامنة مع Cloud Firestore (`syncUserProfile`):**
   - تستهدف المستند `users/{uid}`.
   - تفحص أولاً ما إذا كان المستند موجوداً مسبقاً عبر `getDoc`؛ فإذا كان تسجيلاً جديداً لأول مرة يتم إرفاق الطابع الزمني `createdAt`.
   - يتم استخدام خيار `{ merge: true }` عند الحفظ بـ `setDoc` حتى لا يتم مسح أي بيانات أخرى (مثل `plannerName` أو `plannerIntention` التي يتم تخزينها لاحقاً).

---

## 2. خدمة حالة الشهر والتقويم الموحد: `MonthStateService`
- **مسار الملف:** `src/app/Services/month-state.service.ts`
- **الحجم:** 69 سطرًا برمجيًا
- **المسؤولية:** الحقيقة المركزية الوحيدة (Single Source of Truth) لتاريخ التقويم عبر كل صفحات ومكونات التطبيق.

### الكود البرمجي الكامل (`month-state.service.ts`)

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

### الشرح المعماري والتقني لـ `MonthStateService`

1. **مبدأ الحقيقة الواحدة (Single Source of Truth):**
   - عندما تتنقل المستخدمة بين صفحات (Month Plan, Weekly Planner, Habits Tracker, Budgets)، يجب أن ترى وتعدل على نفس الشهر المحدد بالضبط.
   - تقوم `MonthStateService` بحفظ هذه الحالة مركزياً بدلاً من قيام كل مكون بإنشاء تاريخ خاص به.

2. **الحماية عبر الـ Read-only Signals:**
   - `currentDateSignal` تم تعريفها كـ `private` لكي لا يستطيع أي مكون خارجي الكتابة فيها مباشرة أو وضع قيم خاطئة.
   - يتم تصدير `currentDate = this.currentDateSignal.asReadonly()` بحيث تتيح القراءة التفاعلية فقط للواجهات، والتعديل لا يتم إلا عبر الدوال المعتمدة (`prevMonth()`, `nextMonth()`, `setDate()`).

3. **المفاتيح الحسابية (`computed`):**
   - `currentMonthKey`: تحسب تلقائياً صيغة `YYYY-MM` (مثال: `2026-11`). هذا المفتاح هو الركيزة الأساسية التي تعتمد عليها خدمات التخزين الأخرى (`weekly-planner.service` وجداول العادات والميزانيات) لعزل بيانات كل شهر في الذاكرة.
   - `currentMonthLabel`: تحسب الاسم العربي للشهر مع السنة لعرضه فورياً في شرائط العنوان وأزرار التنقل.

4. **الحفظ التلقائي بالـ `effect`:**
   - داخل الـ `constructor` (حيث يتوفر الـ Injection Context المناسب)، يسجل الـ `effect` نفسه لمراقبة `currentDateSignal`. بمجرد أي تعديل على التاريخ، يتم كتابة القيمة في `localStorage` بصيغة ISO، مما يضمن بقاء اختيار المستخدمة حتى بعد إعادة تحميل المتصفح.

---

## 3. خدمة هوية المستخدمة والنية: `PlannerUser`
- **مسار الملف:** `src/app/Services/planner-user.service.ts`
- **الحجم:** 82 سطرًا برمجيًا
- **المسؤولية:** إدارة اسم المستخدمة والنية الشهرية، مع المزامنة المزدوجة بين LocalStorage وسحابة Firestore.

### الكود البرمجي الكامل (`planner-user.service.ts`)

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

### الشرح المعماري والتقني لـ `PlannerUser`

1. **التهيئة الفورية دون انتظار الشبكة (Zero Latency UI):**
   - تبدأ الخدمة بقراءة `initialName` و `initialIntention` فوراً من `localStorage`.
   - هذا يجعل الغلاف وشريط التنقل يظهران اسم المستخدمة ونواياها في أجزاء من الألف من الثانية، حتى قبل استجابة خوادم Firebase.

2. **التكامل الذكي مع حالة المصادقة (`AuthService`):**
   - داخل الـ `constructor`، يقوم الـ `effect` بالاستماع للـ Signal `authService.currentUser()`.
   - بمجرد تسجيل الدخول بنجاح بحساب Google أو Apple، يتم استدعاء دالة `loadUserFromCloud(user.uid, user.displayName)`.

3. **آلية استرجاع البيانات السحابية (`loadUserFromCloud`):**
   - تبحث في المستند `users/{uid}` عن الحقول المخصصة `plannerName` و `plannerIntention`.
   - إذا تم العثور عليها سحابياً، يتم تحديث كل من الـ Signals والـ LocalStorage لضمان تزامن الجهاز مع آخر تعديلات الحساب السحابي.

4. **الحفظ المتزامن والمدمج (`saveUserData`):**
   - تحديث واجهة المستخدم فورياً عبر `this.userName.set(...)`.
   - تخزين محلي فوري عبر `localStorage.setItem(...)`.
   - مزامنة سحابية هادئة (Silent Sync) عبر `setDoc(..., { merge: true })` دون حجب الواجهة أو إظهار مؤشرات تحميل مزعجة.

---

## 4. خدمة التخطيط الأسبوعي ومؤقت البومودورو والصوت: `WeeklyPlannerService`
- **مسار الملف:** `src/app/Services/weekly-planner.service.ts`
- **الحجم:** 459 سطرًا برمجيًا كاملًا
- **المسؤوليات المعمارية:**
  1. إدارة مهام المخطط الأسبوعي وتوزيعها على أوقات الصلاة الإسلامية الخمسة.
  2. حقن الورد والسنن والعادات الأساسية (Core Habits) تلقائياً لكل يوم.
  3. إدارة مؤقت البومودورو الذكي (تركيز، استراحة قصيرة، استراحة طويلة) وحسابات SVG للرسم الدائري.
  4. محرك صوت تركيبي مدمج (Web Audio API) لتوليد صوت المطر والضوضاء البنية ونغمات الأجراس رياضياً.
  5. تحديث عنوان المتصفح تلقائياً عبر `Title` service لعرض العد التنازلي المباشر أثناء عمل المؤقت.

### الكود البرمجي الكامل (`weekly-planner.service.ts`)

```typescript
// الجزء الأول: التعريفات والـ Signals الأساسية

import { Injectable, signal, computed, effect, inject, OnDestroy } from '@angular/core';
import { PlannerTask, TaskPriority, TaskAlarmConfig, PrayerSlot } from '../Models/weekly-planner';
import { MonthStateService } from './month-state.service';
import { Title } from '@angular/platform-browser';

export type AmbientSoundType = 'none' | 'rain' | 'brownNoise';

@Injectable({
    providedIn: 'root'
})
export class WeeklyPlannerService implements OnDestroy {
    private titleService = inject(Title);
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

    // Signals البومودورو والحسابات التلقائية (computed)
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

    // الحسابات البصرية للعداد وتنسيق الوقت (computed للشاشة)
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

    // الـ constructor والحفظ والتحميل التلقائي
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

        // تحديث عنوان التاب تلقائياً طول ما التايمر شغال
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

    // حقن العادات الأساسية (الأوراد والصلوات) لأي يوم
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

        // إذا تم إنجاز المهمة المربوطة بالعداد، نوقف العداد ونفصل الربط
        if (isNowCompleted && this.activeTaskId() === taskId) {
            this.activeTaskId.set(null);
            this.resetTimer();
        }
    }

    deleteTask(taskId: string): void {
        this.tasksSignal.update(tasks => tasks.filter(task => task.id !== taskId));

        // حارس أمان: فك ارتباط العداد إذا كانت المهمة المحذوفة هي المربوطة حالياً
        if (this.activeTaskId() === taskId) {
            this.activeTaskId.set(null);
            this.resetTimer();
        }
    }

    // زيادة عداد جلسات التركيز المكتملة للمهمة
    incrementPomodoroSession(taskId: string): void {
        this.tasksSignal.update(tasks =>
            tasks.map(task =>
                task.id === taskId
                    ? { ...task, pomodoroSessionsCompleted: task.pomodoroSessionsCompleted + 1 }
                    : task
            )
        );
    }

    // تحويل التاريخ لنص صريح للتخزين (YYYY-MM-DD)
    formatDate(date: Date): string {
        const year = date.getFullYear();
        const month = String(date.getMonth() + 1).padStart(2, '0');
        const day = String(date.getDate()).padStart(2, '0');
        return `${year}-${month}-${day}`;
    }

    // ==================== دوال البومودورو ====================
    // التبديل بين أوضاع التركيز والاستراحة القصيرة والطويلة
    switchTimerMode(mode: 'focus' | 'shortBreak' | 'longBreak'): void {
        this.pauseTimer();
        this.timerMode.set(mode);
        this.remainingSeconds.set(this.selectedDurationMinutes() * 60);
    }

    // تخصيص مدد الأوضاع الثلاثة دفعة واحدة
    updateModeDurations(focus: number, shortBreak: number, longBreak: number): void {
        if (focus > 0) this.focusMinutes.set(focus);
        if (shortBreak > 0) this.shortBreakMinutes.set(shortBreak);
        if (longBreak > 0) this.longBreakMinutes.set(longBreak);

        this.pauseTimer();
        this.remainingSeconds.set(this.selectedDurationMinutes() * 60);
    }

    // دالة الأزرار السريعة لضبط مدة الوضع النشط مباشرة
    setDuration(minutes: number): void {
        if (minutes <= 0) return;
        const mode = this.timerMode();
        if (mode === 'focus') this.focusMinutes.set(minutes);
        else if (mode === 'shortBreak') this.shortBreakMinutes.set(minutes);
        else this.longBreakMinutes.set(minutes);

        this.pauseTimer();
        this.remainingSeconds.set(minutes * 60);
    }

    // ربط المهمة بالمؤقت وبدء جلسة التركيز فورياً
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

    // تشغيل التايمر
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

    // إيقاف مؤقت للتايمر
    pauseTimer(): void {
        this.isRunning.set(false);
        this.stopAmbientSound();
        if (this.intervalId) {
            clearInterval(this.intervalId);
            this.intervalId = null;
        }
    }

    // إعادة ضبط التايمر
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
    // تجهيز وتنشيط محرك الصوت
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

            // توصيل الفلتر ومفتاح الصوت وتشغيل شريط الصوت التخليقي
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

            // gain: مفتاح التحكم في علو الصوت والدخول التدريجي (Fade In)
            const gain = ctx.createGain();
            gain.gain.setValueAtTime(0.001, ctx.currentTime);
            gain.gain.linearRampToValueAtTime(0.18, ctx.currentTime + 1.2); // دخول تدريجي ناعم

            // التوصيل بالترتيب: المصدر -> الفلتر -> مغير العلو -> مخرج السماعة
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

            // توليد النغمات عبر الـ Oscillators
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

### الشرح المعماري والتقني لـ `WeeklyPlannerService`

#### 1. إدارة المهام وتقسيم اليوم وفق الصلوات الخمس (`PrayerSlot`)
- تم استبدال الساعات المجردة بـ 5 فترات زمنية روحية:
  - `fajr`: صلاة الفجر والورد الثابت وأذكار الصباح.
  - `dhuhr`: صلاة الظهر وقراءة ورد السورة.
  - `asr`: صلاة العصر وأذكار المساء.
  - `maghrib`: صلاة المغرب وورد التفسير والمراجعة.
  - `isha`: صلاة العشاء والوتر وورد ما قبل النوم.
- الدالة `ensureCoreHabitsForDate(dateStr)` تضمن وجود هذه الأوراد اليومية الثابتة فور فتح أي يوم جديد في التقويم، مع تمييزها بـ `isCoreHabit: true` لتفريقها عن المهام اليومية المرنة.

#### 2. الحسابات الهندسية للدائرة ومؤقت البومودورو (SVG Circular Progress)
- محيط دائرة المؤقت في الواجهة محدد بدقة:
  $$\text{Circumference} = 2 \times \pi \times r = 2 \times 3.14159 \times 110 \approx 691.15$$
- يتم حساب إزاحة خط الـ SVG (`strokeDashoffset`) لحظياً وتفاعلياً باستخدام الـ Signal:
  ```typescript
  strokeDashoffset = computed(() => {
      return this.circleCircumference - (this.progressPercent() / 100) * this.circleCircumference;
  });
  ```
- هذا ينتج عنه دوران انسيابي ومثالي لشريط التقدم دون أي لاج في المتصفح.

#### 3. محرك الصوت التخليقي الرياضي (Web Audio API Architecture)
- بدلاً من الاعتماد على ملفات MP3 خارجية قد تفشل في التحميل في وضع عدم الاتصال (Offline) أو تستهلك باقة المستخدم، تم بناء محرك تخليقي متكامل:
  1. **صوت المطر (Rain Ambience):**
     - يتم توليد عينات صوت عشوائية (White Noise) وتطبيق مرشح تمرير ترددات (Brownian integration: `(lastOut + 0.02 * white) / 1.02`).
     - يتم تمرير الصوت عبر `BiquadFilter` من نوع `bandpass` بتردد `600Hz` لمحاكاة صوت قطرات المطر الخفيفة على النافذة.
  2. **الضوضاء البنية (Brown Noise):**
     - يتم استخدام نفس الصوت التخليقي مع فلتر `lowpass` بتردد `280Hz` لإنتاج صوت عميق دافئ يعزل التشتت المحيط ويعزز التركيز الذهني.
  3. **جرس التأمل الرنان (Meditation Singing Bell):**
     - يجمع بين التردد الأساسي `528Hz` (المعروف بتردد السكينة والشفاء) وتردد `660Hz` مع النغمات التوافقية (Harmonic Overtones) عند `1056Hz` و `1320Hz`.
     - استخدام `exponentialRampToValueAtTime` لإنشاء انحسار ناعم جداً لصوت الرنين يستمر لأكثر من ثانيتين ونصف دون أي تشويش رقمي.

#### 4. التكامل مع متصفح الويب وعنوان التاب (`Title` Service)
- تم حقن `Title` من حزمة `@angular/platform-browser`.
- من خلال الـ `effect` الداخلي:
  ```typescript
  effect(() => {
      if (this.isRunning()) {
          const modeIcon = this.timerMode() === 'focus' ? '🌿' : '☕';
          this.titleService.setTitle(`${modeIcon} ${this.formattedTime()} | سكينة`);
      } else {
          this.titleService.setTitle('Sakeena | سكينة');
      }
  });
  ```
- هذا يسمح للمستخدمة بمتابعة وقت الجلسة حتى لو انتقلت لتبويب آخر أو تطبيق آخر في جهازها.

---

## 📋 جدول مقارنة الـ Signals وحالات التخزين

| الخدمة (Service) | الـ Signals الرئيسية | التخزين المحلي (LocalStorage) | التخزين السحابي (Cloud Firestore) | ميزات حصرية |
| :--- | :--- | :--- | :--- | :--- |
| **`AuthService`** | `currentUser`<br/>`isLoggedIn`<br/>`isLoading` | يتم إدارته داخلياً عبر Firebase IndexedDB | مجموعة `users/{uid}` مع حفظ `createdAt` | دعم Google + Apple OAuth مع تحويل `toSignal` |
| **`MonthStateService`** | `currentDate`<br/>`currentMonthKey`<br/>`currentMonthLabel` | مفتاح `sakeena_selected_month` | غير مطلوب (حالة جلسة تشغيلية) | الحقيقة المركزية الوحيدة للتقويم، تسمية عربية للأشهر |
| **`PlannerUser`** | `userName`<br/>`userIntention` | `sakeena_user_name`<br/>`sakeena_user_intention` | حقول `plannerName` و `plannerIntention` في `users/{uid}` | مزامنة مزدوجة تلقائية، صفر تأخير في الواجهة (Zero Latency) |
| **`WeeklyPlannerService`** | `tasks`<br/>`timerMode`<br/>`remainingSeconds`<br/>`progressPercent`<br/>`ambientSound` | مفاتيح دورية: `sakeena_planner_v2_{YYYY-MM}` | قابل للتوسيع | محرك Web Audio تخليقي كامل، تحديث عنوان التاب، توزيع مواقيت الصلاة |

---

> [!NOTE]
> هذا الملف تم إنشاؤه وتوثيقه ليغطي كافة متطلبات التحليل المعماري، أو رفعه إلى **NotebookLM** أو استخدامه كمرجع هندسي رسمي لفريق التطوير.
