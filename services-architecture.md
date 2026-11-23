# 🌿 الدليل الشامل والمعماري لجميع خدمات تطبيق سكينة (Sakeena Life Planner)
## Complete Services Source Code & Technical Architecture Guide (Up-to-Date)

يحتوي هذا الملف على **الأكواد البرمجية الكاملة بنسبة 100% وبدون أي اختصار أو اقتطاع** لجميع الخدمات البرمجية (Services) في تطبيق **سكينة (Sakeena Life Planner)** المبني بإطار العمل **Angular 19+**، بما في ذلك أحدث خدمات المزامنة السحابية اللحظية (`PlannerCloudService`) والتحديث الشامل لخدمة التخطيط الأسبوعي والمؤقت ومحرك الصوت (`WeeklyPlannerService`)، مع شرح معماري وتحليلي تفصيلي باللغة العربية لكل جزء يوضح دورة حياة البيانات، نمط إدارة الحالة باستخدام Angular Signals، والتكامل بين التخزين المحلي (LocalStorage) وسحابة Firebase Firestore ومحرك الصوت الداخلي Web Audio API.

---

## 📑 فهرس المحتويات
1. [نظرة عامة على معمارية الخدمات](#-نظرة-عامة-على-معمارية-الخدمات)
2. [مخطط تدفق البيانات والخدمات المحدث (Architecture Diagram)](#-مخطط-تدفق-البيانات-والخدمات-المحدث)
3. [الخدمة 1: خدمة المصادقة والبروفايل السحابي: AuthService](#1-خدمة-المصادقة-والبروفايل-السحابي-authservice)
   - [الكود البرمجي الكامل (auth.service.ts)](#الكود-البرمجي-الكامل-authservicets)
   - [الشرح المعماري والتقني](#الشرح-المعماري-والتقني-لـ-authservice)
4. [الخدمة 2: خدمة حالة التقويم والشهر الموحد: MonthStateService](#2-خدمة-حالة-التقويم-والشهر-الموحد-monthstateservice)
   - [الكود البرمجي الكامل (month-state.service.ts)](#الكود-البرمجي-الكامل-monthstateservicets)
   - [الشرح المعماري والتقني](#الشرح-المعماري-والتقني-لـ-monthstateservice)
5. [الخدمة 3: خدمة هوية المستخدمة والنية: PlannerUser](#3-خدمة-هوية-المستخدمة-والنية-planneruser)
   - [الكود البرمجي الكامل (planner-user.service.ts)](#الكود-البرمجي-الكامل-planner-userservicets)
   - [الشرح المعماري والتقني](#الشرح-المعماري-والتقني-لـ-planneruser)
6. [الخدمة 4: خدمة المزامنة السحابية العامة: PlannerCloudService](#4-خدمة-المزامنة-السحابية-العامة-plannercloudservice)
   - [الكود البرمجي الكامل (planner-cloud.service.ts)](#الكود-البرمجي-الكامل-planner-cloudservicets)
   - [الشرح المعماري والتقني](#الشرح-المعماري-والتقني-لـ-plannercloudservice)
7. [الخدمة 5: خدمة التخطيط الأسبوعي ومؤقت البومودورو والصوت السحابي: WeeklyPlannerService](#5-خدمة-التخطيط-الأسبوعي-ومؤقت-البومودورو-والصوت-السحابي-weeklyplannerservice)
   - [الكود البرمجي الكامل (weekly-planner.service.ts - 597 سطر كامل)](#الكود-البرمجي-الكامل-weekly-plannerservicets)
   - [الشرح المعماري والتقني](#الشرح-المعماري-والتقني-لـ-weeklyplannerservice)
8. [الخدمة 6: خدمة المساعد الذكي: AiAssistantService & Models](#6-خدمة-المساعد-الذكي-aiassistantservice--models)
   - [نموذج البيانات المعماري (ai-assistant.ts)](#نموذج-البيانات-المعماري-ai-assistantts)
   - [الهيكل البرمجي والوظيفة المستقبلية](#الهيكل-البرمجي-والوظيفة-المستقبلية)
9. [جدول المقارنة الشامل ومصفوفة التخزين والـ Signals](#-جدول-المقارنة-الشامل-ومصفوفة-التخزين-والـ-signals)

---

## 🏛 نظرة عامة على معمارية الخدمات

تم تصميم طبقة الخدمات (Services Layer) في سكينة لتلبي المعايير المتقدمة في هندسة تطبيقات الويب الحديثة:
1. **Singleton Root Architecture:** جميع الخدمات مسجلة بـ `@Injectable({ providedIn: 'root' })`، مما يوفر نسخة واحدة مشتركة تضمن وحدة وتطابق الحالة عبر كل مسارات التطبيق.
2. **Reactivity Pure Signals:** الاعتماد على الـ Signals (`signal`, `computed`, `effect`) و `toSignal` لإتاحة رد فعل فوري ودقيق في الواجهة دون استنزاف المعالج بعمليات Dirty Checking التقليدية.
3. **Offline-First with Silent Cloud Sync:** التطبيق يعمل بنسبة 100% وبسرعة كاملة دون اتصال بالإنترنت باستخدام LocalStorage، وبمجرد تسجيل دخول المستخدمة تقوم الخدمات بمزامنة البيانات لحظياً مع Google Cloud Firestore مع معالجة ذكية للبيانات القديمة (Auto-Migration).
4. **Algorithmic Sound Synthesis (Web Audio API):** توليد النغمات وأصوات الاسترخاء (المطر، الضوضاء البنية، رنين الجرس) عبر معادلات صوتية وخوارزميات مدمجة دون استدعاء أي ملفات خارجية.

---

## 📊 مخطط تدفق البيانات والخدمات المحدث

```mermaid
flowchart TD
    subgraph UI_Pages ["واجهات المستخدم (Components & Pages)"]
        Nav["Navbar & Sidebar"]
        Cover["Cover Page"]
        Goals["Goals Page"]
        Vision["Vision Board"]
        MonthP["Month Plan"]
        Habits["Habits & Review"]
        Budgets["Budgets Tracker"]
        Weekly["Weekly Planner & Pomodoro"]
    end

    subgraph Core_Services ["الخدمات المركزية (Core Services)"]
        AuthSvc["AuthService<br/>(Firebase Auth & Profile Sync)"]
        UserSvc["PlannerUser<br/>(Identity, Name & Intention)"]
        MonthSvc["MonthStateService<br/>(Single Source of Date Truth)"]
        CloudSvc["PlannerCloudService<br/>(Generic Reactive Sync & Migration)"]
        WeeklySvc["WeeklyPlannerService<br/>(Tasks, Pomodoro, Sound & Firestore Sync)"]
        AiSvc["AiAssistantService<br/>(Smart Voice & Text Parsing)"]
    end

    subgraph Persistence_Layers ["طبقات الحفظ ومحركات المتصفح"]
        LS[("LocalStorage<br/>(Offline-First Cache)")]
        FS[("Cloud Firestore<br/>users/{uid}/*")]
        Audio["Web Audio API<br/>(Oscillators & BiquadFilter)"]
        TitleAPI["Browser Title API<br/>(Live Tab Countdown)"]
    end

    Nav --> AuthSvc
    Nav --> MonthSvc
    Cover --> UserSvc
    Cover --> AuthSvc
    MonthP --> MonthSvc
    Habits --> MonthSvc
    Habits --> CloudSvc
    Budgets --> MonthSvc
    Weekly --> WeeklySvc
    Weekly --> MonthSvc

    UserSvc --> AuthSvc
    UserSvc --> FS
    UserSvc --> LS

    CloudSvc --> AuthSvc
    CloudSvc --> FS
    CloudSvc --> LS

    WeeklySvc --> AuthSvc
    WeeklySvc --> MonthSvc
    WeeklySvc --> FS
    WeeklySvc --> LS
    WeeklySvc --> Audio
    WeeklySvc --> TitleAPI

    MonthSvc --> LS
    AuthSvc --> FS
```

---

## 1. خدمة المصادقة والبروفايل السحابي: `AuthService`
- **مسار الملف:** `src/app/Services/auth.service.ts`
- **الحجم:** 90 سطرًا برمجيًا
- **المكتبات:** `@angular/fire/auth`, `@angular/fire/firestore`, `@angular/core/rxjs-interop`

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
1. **التحويل النظيف بـ `toSignal`:** بدلاً من الاشتراك اليدوي في الـ Observable الصادر من `user(this.auth)`، يتم تحويل حالة المصادقة مباشرة إلى Signal، مما يلغي تماماً مخاطر تسريب الذاكرة (Memory Leaks) ويوفر تجربة تفاعلية نقية.
2. **المصادقة متعددة المزودين (Google & Apple OAuth):** تدعم الخدمة تسجيل الدخول بـ Google Pop-up و Apple Pop-up مع طلب أذونات الاسم والبريد.
3. **المزامنة الآمنة للبروفايل السحابي (`syncUserProfile`):** تنشئ المستند السحابي `users/{uid}` مع حفظ تاريخ التسجيل لأول مرة `createdAt`، واستخدام خيار الدمج `{ merge: true }` لضمان عدم مسح أي بيانات سابقة لحساب المستخدمة.

---

## 2. خدمة حالة التقويم والشهر الموحد: `MonthStateService`
- **مسار الملف:** `src/app/Services/month-state.service.ts`
- **الحجم:** 69 سطرًا برمجيًا
- **المسؤولية:** الحقيقة المركزية الوحيدة (Single Source of Truth) لتاريخ التقويم والشهر المختار عبر كل صفحات التطبيق.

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
1. **عزل الكتابة وحماية الحالة (`asReadonly`):** يتم تعريف `currentDateSignal` كخاصية خاصة `private`، وتصدير نسخة للقراءة فقط `currentDate` لمنع أي مكون خارجي من العبث بالحالة مباشرة دون المرور بدوال التنقل المعتمدة (`prevMonth`, `nextMonth`, `setDate`).
2. **المفتاح المعياري `currentMonthKey` (`YYYY-MM`):** الركيزة المشتركة التي تعتمد عليها صفحات التطبيق وخدمات السحابة لعزل بيانات كل شهر في الذاكرة وقاعدة البيانات (مثل `monthlyTasks/2026-11` و `monthly_planner_2026-11`).
3. **الحفظ التلقائي عبر `effect`:** تسجيل تأثير تفاعلي داخل الـ `constructor` يحفظ اختيار المستخدمة فورياً في `localStorage`.

---

## 3. خدمة هوية المستخدمة والنية: `PlannerUser`
- **مسار الملف:** `src/app/Services/planner-user.service.ts`
- **الحجم:** 82 سطرًا برمجيًا
- **المسؤولية:** إدارة اسم المستخدمة والنية السنوية مع المزامنة المزدوجة بين LocalStorage و Cloud Firestore.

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
1. **التهيئة الخاطفة (Zero Latency Boot):** تحميل البيانات فورياً من الذاكرة المحلية لحظة بناء الخدمة لتظهر في الغلاف وشريط التنقل في أجزاء من الألف من الثانية.
2. **المزامنة السحابية المزدوجة:** عند استدعاء `saveUserData`، يتم تحديث واجهة المستخدم فورياً عبر الـ Signals، وحفظها محلياً في `localStorage`، ومزامنتها سحابياً مع `users/{uid}` دون إبطاء الواجهة.

---

## 4. خدمة المزامنة السحابية العامة: `PlannerCloudService`
- **مسار الملف:** `src/app/Services/planner-cloud.service.ts`
- **الحجم:** 149 سطرًا برمجيًا
- **المسؤولية:** محرك مزامنة عام ومرن (Generic Reactive Synchronizer) يربط أي Signal محلي مع Firestore لحظياً عبر `onSnapshot`، مع دعم الترحيل التلقائي للبيانات القديمة (Auto-Migration) والعمل في وضع عدم الاتصال (Offline-First).

### الكود البرمجي الكامل (`planner-cloud.service.ts`)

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

### الشرح المعماري والتقني لـ `PlannerCloudService`
1. **نمط الـ Factory المتقدم (`createSyncedState`):** يسمح لأي صفحة أو خدمة بإنشاء Signal ذكي متزامن محلياً وسحابياً بكتابة أسطر معدودة فقط، وتتكفل الخدمة بإدارة اشتراكات `onSnapshot` وإلغائها تلقائياً عند تغيير الشهر أو تسجيل الخروج.
2. **منع الحلقات اللانهائية (Loop Prevention):** استخدام متغير الحماية `isSyncingFromCloud` يضمن أنه عندما تصل بيانات جديدة من خوادم Firestore، يتم تحديث الواجهة والذاكرة المحلية دون إعادة إرسال نفس البيانات للسحابة مرة أخرى.
3. **الترحيل التلقائي الذكي (Auto-Migration):** إذا كانت المستخدمة قد أنشأت بيانات محلياً قبل تسجيل الدخول، ثم قامت بتسجيل الدخول لأول مرة، تكتشف الخدمة أن مستند السحابة فارغ وترفع البيانات المحلية فورياً دون فقدان أي بند.


---

## 5. خدمة التخطيط الأسبوعي ومؤقت البومودورو والصوت السحابي: `WeeklyPlannerService`
- **مسار الملف:** `src/app/Services/weekly-planner.service.ts`
- **الحجم:** 597 سطرًا برمجيًا كاملاً
- **المسؤوليات المعمارية الكبرى:**
  1. إدارة مهام المخطط الأسبوعي وتوزيعها على أوقات الصلاة الإسلامية الخمسة (`fajr`, `dhuhr`, `asr`, `maghrib`, `isha`).
  2. حقن الأوراد الثابتة والعادات الأساسية (`Core Habits`) تلقائياً لكل يوم.
  3. إدارة مؤقت البومودورو الذكي (تركيز، استراحة قصيرة، استراحة طويلة) وحسابات SVG للرسم الدائري.
  4. محرك صوت تركيبي مدمج (Web Audio API) لتوليد صوت المطر والضوضاء البنية ورنين الأجراس رياضياً.
  5. المزامنة اللحظية مع Cloud Firestore تحت مسار `users/{uid}/weeklyTasks/{monthKey}` مع الترحيل التلقائي لبيانات الشهور القديمة عبر `writeBatch`.
  6. تحديث عنوان تبويب المتصفح تلقائياً عبر `Title` service لعرض العد التنازلي المباشر أثناء عمل المؤقت.

### الكود البرمجي الكامل (`weekly-planner.service.ts` - 597 سطر)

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
                    // تأخير بسيط قبل إعادة تفعيل الكتابة عشان الـ effect ميتفاعلش مع التحديث اللحظي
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

### الشرح المعماري والتقني لـ `WeeklyPlannerService`
1. **المزامنة السحابية اللحظية (`initCloudSyncForMonth`):** تستمع الخدمة عبر `onSnapshot` لأي تحديثات على مستند الشهر السحابي `users/{uid}/weeklyTasks/{monthKey}` وتحدث الـ Signal والكاش المحلي فورياً.
2. **الترحيل التلقائي الدفعي (`migrateLocalTasksIfNeeded`):** عند تسجيل دخول المستخدمة لأول مرة، تفحص الخدمة مفاتيح الذاكرة المحلية القديمة `sakeena_planner_v2_*` وترفعها دفعة واحدة إلى Firestore باستخدام `writeBatch` لتوفير استهلاك الشبكة.
3. **هندسة دائرة التقدم (SVG Progress Math):** محيط دائرة التايمر نصف قطرها $r = 110$:
   $$\text{Circumference} = 2 \times \pi \times 110 \approx 691.15$$
   ويتم حساب إزاحة خط الـ SVG لحظياً:
   $$\text{strokeDashoffset} = 691.15 - \left(\frac{\text{progressPercent}}{100} \times 691.15\right)$$
4. **توليد الصوت التخليقي الداخلي (Web Audio API):**
   - **صوت المطر:** استخدام Brownian Noise مدمج بمرشح `bandpass` بتردد $600\text{ Hz}$ و $Q = 0.7$.
   - **الهمس البني (Brown Noise):** استخدام مرشح `lowpass` بتردد $280\text{ Hz}$ للتركيز العميق.
   - **رنين جرس السكينة:** توليد نغمة $528\text{ Hz}$ (تردد الشفاء والسكينة) و $660\text{ Hz}$ مع توافقيات $1056\text{ Hz}$ و $1320\text{ Hz}$ بانحسار أسي ناعم (`exponentialRampToValueAtTime`).
5. **تحديث عنوان التاب بالعد التنازلي:** باستخدام خدمة `Title`، يرى المستخدم العد التنازلي المباشر حتى لو كان يتصفح تبويباً آخر (`🌿 24:59 | سكينة`).

---

## 6. خدمة المساعد الذكي: `AiAssistantService` & Models
- **مسار ملف الخدمة:** `src/app/Services/ai-assistant.service.ts`
- **مسار ملف النموذج:** `src/app/Models/ai-assistant.ts`
- **المسؤولية:** البنية التحتية الجاري تطويرها لمساعد سكينة الذكي؛ لاستقبال الأوامر الصوتية والنصية بالعامية المصرية وترجمتها تلقائياً إلى مهام يومية مجدولة بمواقيت الصلاة، أحداث تقويم شهرية، أو بنود مصروفات مالية.

### أ. نموذج البيانات المعماري (`src/app/Models/ai-assistant.ts`)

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

### ب. الهيكل البرمجي والوظيفة المستقبلية
- صُمم نموذج `AiParsedResponse` ليكون المخرج المتوقع عند استدعاء Gemini API.
- عندما ترسل المستخدمة أمراً مثل: *"فكريني أراجع سورة الكهف بعد الفجر يوم الجمعة، وصرفت 150 جنيه قهوة، وعندي امتحان يوم 25 في الشهر"*:
  1. تقوم الخدمة بإرسال النص مع تعليمات النظام (System Prompt) المخصصة لهوية سكينة.
  2. يُرجع الذكاء الاصطناعي كائن JSON مطابق لـ `AiParsedResponse`.
  3. يتم تفريق الإجراءات فورياً: إرسال `dailyTasks` لـ `WeeklyPlannerService`، وإرسال `monthlyEvents` لـ `MonthStateService`، وإرسال `expenses` لـ `Budgets` دون أي تدخل يدوي معقد من المستخدمة.

---

## 📋 جدول المقارنة الشامل ومصفوفة التخزين والـ Signals

| الخدمة (Service) | الـ Signals الأساسية | التخزين المحلي (LocalStorage) | التخزين السحابي (Cloud Firestore) | الميزات الحصرية |
| :--- | :--- | :--- | :--- | :--- |
| **`AuthService`** | `currentUser`<br/>`isLoggedIn`<br/>`isLoading` | إدارة ذاتية عبر IndexedDB | مستند `users/{uid}` | تحويل `toSignal`، دعم Google + Apple OAuth |
| **`MonthStateService`** | `currentDate`<br/>`currentMonthKey`<br/>`currentMonthLabel` | مفتاح `sakeena_selected_month` | غير مطلوب (حالة تشغيلية) | الحقيقة المركزية الوحيدة للتقويم، أسماء الأشهر العربية |
| **`PlannerUser`** | `userName`<br/>`userIntention` | `sakeena_user_name`<br/>`sakeena_user_intention` | حقول `plannerName` و `plannerIntention` | تحميل فوري بدون تأخير (Zero Latency) |
| **`PlannerCloudService`** | تنتج `WritableSignal<T>` عامة متزامنة | مسارات ديناميكية حسب المكون | مسارات ديناميكية تحت `users/{uid}/*` | محرك عام `createSyncedState`، منع التكرار، ترحيل تلقائي |
| **`WeeklyPlannerService`** | `tasks`<br/>`timerMode`<br/>`remainingSeconds`<br/>`progressPercent`<br/>`ambientSound` | مفاتيح دورية: `sakeena_planner_v2_{YYYY-MM}` | مجموعة `users/{uid}/weeklyTasks/{monthKey}` | محرك Web Audio تخليقي كامل، تزامن لحظي بـ `onSnapshot`، وتحديث عنوان التاب |
| **`AiAssistantService`** | قيد التطوير | - | - | تحليل الأوامر بالعامية المصرية وتوزيع المهام والمصاريف تلقائياً |

---

> [!NOTE]
> تم تحديث وتوثيق كافة الخدمات الستة أعلاه بنسبة 100% لتكون المرجع الشامل لفريق التطوير، وجاهزة تماماً للرفع إلى **NotebookLM** أو استخدامها في توثيق المشروع.
