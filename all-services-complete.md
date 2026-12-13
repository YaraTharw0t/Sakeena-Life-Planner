# 🌿 الدليل الشامل والكامل لكافة خدمات تطبيق سكينة (Sakeena Services Architecture)
## Complete Source Code & Technical Documentation for All 6 Services (Angular 20+)

يحتوي هذا الملف على **كافة الأكواد البرمجية بنسبة 100% بدون أي اقتطاع أو اختصار لجميع الخدمات (Services) الستة** في مشروع **سكينة (Sakeena Life Planner)**، مع شرح معماري وتحليلي تفصيلي باللغة العربية يوضح دورة حياة البيانات ونمط الـ **Signals** والمزامنة السحابية اللحظية والذكاء الاصطناعي متعدد الوسائط.

---

## 📑 فهرس المحتويات
1. [🏛️ المعمارية العامة لمنظومة الخدمات في تطبيق سكينة](#1-️-المعمارية-العامة-لمنظومة-الخدمات-في-تطبيق-سكينة)
2. [📋 جدول الخدمات ومسؤولياتها المعمارية](#2--جدول-الخدمات-ومسؤولياتها-المعمارية)
3. [🔐 الخدمة 1: مصادقة المستخدم والبروفايل السحابي (`auth.service.ts`)](#3--الخدمة-1-مصادقة-المستخدم-والبروفايل-السحابي-authservicets)
4. [📅 الخدمة 2: الحقيقة المركزية للتاريخ والشهر (`month-state.service.ts`)](#4--الخدمة-2-الحقيقة-المركزية-للتاريخ-والشهر-month-stateservicets)
5. [☁️ الخدمة 3: محرك المزامنة اللحظية والـ Offline-First (`planner-cloud.service.ts`)](#5-️-الخدمة-3-محرك-المزامنة-اللحظية-والـ-offline-first-planner-cloudservicets)
6. [👤 الخدمة 4: إدارة الاسم والنية السنوية (`planner-user.service.ts`)](#6--الخدمة-4-إدارة-الاسم-والنية-السنوية-planner-userservicets)
7. [⏰ الخدمة 5: المخطط الأسبوعي، مواقيت الصلاة، وبومودورو الصوتي (`weekly-planner.service.ts`)](#7--الخدمة-5-المخطط-الأسبوعي-مواقيت-الصلاة-وبومودورو-الصوتي-weekly-plannerservicets)
8. [🤖 الخدمة 6: المساعد الصوتي والذكاء الاصطناعي متعدد الوسائط (`ai-assistant.service.ts`)](#8--الخدمة-6-المساعد-الصوتي-والذكاء-الاصطناعي-متعدد-الوسائط-ai-assistantservicets)

---

## 1. 🏛️ المعمارية العامة لمنظومة الخدمات في تطبيق سكينة

تعتمد سكينة على معمارية خدمية متقدمة في **Angular 20+** تتسم بالخصائص التالية:
1. **نمط الكائن المفرد المركزي (`providedIn: 'root'`):** كل خدمة تعمل كـ Singleton على مستوى التطبيق بالكامل، مما يضمن مشاركة الحالة بكفاءة مطلقة بين جميع المكونات والصفحات.
2. **التفاعلية الصافية بالـ Signals:** استبدال الـ BehaviorSubjects والاشتراكات اليدوية المعقدة بـ **Angular Reactive Signals** (`signal`, `computed`, `effect`, `toSignal`) لمنع تسرب الذاكرة ورفع سرعة المعالجة.
3. **الأولوية للتخزين المحلي مع المزامنة اللحظية (Offline-First Two-Way Sync):** تعمل كافة الخدمات بدون إنترنت لحظياً عبر الـ `LocalStorage`، وبمجرد تسجيل الدخول تقوم بالاشتراك الحي مع **Cloud Firestore** عبر `onSnapshot` و `writeBatch`.
4. **تعدد الوسائط والذكاء الاصطناعي المتطور:** دمج تقنيات المتصفح الأصلية (`Web Speech API`, `MediaRecorder`, `Web Audio API`, `SpeechSynthesis`) مع أقوى نماذج الذكاء الاصطناعي (`Google Gemini 2.5 Flash`, `Groq Whisper`, `ElevenLabs Flash v2.5`).

---

## 2. 📋 جدول الخدمات ومسؤولياتها المعمارية

| # | الخدمة (Service) | مسار الملف | عدد الأسطر | التقنيات والمسؤوليات الأساسية |
| :---: | :--- | :--- | :---: | :--- |
| **1** | `AuthService` | `src/app/Services/auth.service.ts` | **97** | تسجيل الدخول بـ Google و Apple، تحويل المستخدم لـ Signal عبر `toSignal`، ومسح الكاش عند الخروج. |
| **2** | `MonthStateService` | `src/app/Services/month-state.service.ts` | **69** | الحقيقة المركزية الوحيدة للشهر والسنة المختارة مع التخزين التلقائي عبر `effect`. |
| **3** | `PlannerCloudService` | `src/app/Services/planner-cloud.service.ts` | **149** | مصنع المزامنة السحابية اللحظية `createSyncedState` مع دعم الترحيل الآلي للبيانات القديمة (Auto-Migration). |
| **4** | `PlannerUser` | `src/app/Services/planner-user.service.ts` | **82** | حفظ واسترجاع اسم المستخدمة ونية العام الجديد ومزامنتها مع مستند Firestore الرئيسي. |
| **5** | `WeeklyPlannerService` | `src/app/Services/weekly-planner.service.ts` | **632** | إدارة مهام الصلاة الخمس، مؤقت بومودورو، تخليق صوت المطر والضوضاء البنية (Web Audio API)، وتحديث عنوان المتصفح. |
| **6** | `AiAssistantService` | `src/app/Services/ai-assistant.service.ts` | **1,338** | المساعد الذكي الصوتي: نداء "يا سكينة"، ElevenLabs TTS، Gemini Live WebSocket، Groq Whisper، ومفاتيح BYOK. |

---

## 3. 🔐 الخدمة 1: مصادقة المستخدم والبروفايل السحابي (`auth.service.ts`)

### 🔍 الدور المعماري
تتولى هذه الخدمة إدارة دورة حياة تسجيل دخول وخروج المستخدمين بالاعتماد على **Firebase Authentication**، وتحويل حالة المستخدم اللحظية من RxJS Observable إلى Angular Signal لسهولة ربطها مع الواجهات وقواعد البيانات.

### 💻 الكود البرمجي الكامل (97 سطراً):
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
            provider.setCustomParameters({ prompt: 'select_account' }); // 👈 السطر الجديد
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

        // مسح بيانات سكينة من المتصفح
        Object.keys(localStorage)
            .filter(key => /^(sakeena_|sakina_|monthly_planner_|events_)/.test(key))
            .forEach(key => localStorage.removeItem(key));

        // إعادة تحميل الموقع عشان البيانات تتمسح من الشاشة كمان
        window.location.assign('/');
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

## 4. 📅 الخدمة 2: الحقيقة المركزية للتاريخ والشهر (`month-state.service.ts`)

### 🔍 الدور المعماري
تعتبر هذه الخدمة الحقيقة المركزية الوحيدة (Single Source of Truth) للتاريخ والشهر والسنة في تطبيق سكينة بالكامل، حيث تتزامن معها صفحات التقويم والميزانية والعادات والأهداف تلقائياً.

### 💻 الكود البرمجي الكامل (69 سطراً):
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

## 5. ☁️ الخدمة 3: محرك المزامنة اللحظية والـ Offline-First (`planner-cloud.service.ts`)

### 🔍 الدور المعماري
ابتكار معماري يمثل مصنعاً عاماُ (`createSyncedState`) يربط أي صفحة أو نموذج بيانات بـ Signal محلية فورية في `localStorage` مع اشتراك سحابي لحظي غير معطل (`onSnapshot`) في Firestore ودعم ترحيل البيانات القديمة تلقائياً (`Auto-Migration`).

### 💻 الكود البرمجي الكامل (149 سطراً):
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

## 6. 👤 الخدمة 4: إدارة الاسم والنية السنوية (`planner-user.service.ts`)

### 🔍 الدور المعماري
خدمة متخصصة في حفظ هوية المستخدمة الترحيبية ونية العام الجديد واسترجاعها تلقائياً من Firestore وتحديث كافة المكونات عبر Signals.

### 💻 الكود البرمجي الكامل (82 سطراً):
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

## 7. ⏰ الخدمة 5: المخطط الأسبوعي، مواقيت الصلاة، وبومودورو الصوتي (`weekly-planner.service.ts`)

### 🔍 الدور المعماري
تمثل هذه الخدمة قلب التطبيق التشغيلي (632 سطراً برمجياً). تجمع بين:
1. **جدولة المهام والأوراد وفق أوقات الصلاة الخمسة:** الفجر، الظهر، العصر، المغرب، والعشاء مع تمييز المهام الثابتة الأساسية (`ensureCoreHabitsForDate`).
2. **محرك بومودورو للتركيز:** إدارة أوقات العمل والاستراحة وحساب نسب التقدم الدائرية (`strokeDashoffset`).
3. **تخليق الأصوات الطبيعية بالـ Web Audio API:** توليد صوت المطر والضوضاء البنية (Brown Noise) ونغمات الرنين التبتية برمجياً بالكامل بدون تحميل أي ملفات صوتية خارجية.
4. **المزامنة السحابية اللحظية:** ترحيل البيانات القديمة بدفعات `writeBatch` وتتبع تحديثات الخادم عبر `onSnapshot` مع خاصية `includeMetadataChanges`.
5. **مؤقت عنوان التاب الحي:** عكس الوقت المتبقي في شريط عنوان المتصفح (`Document Title`) تلقائياً.

### 💻 الكود البرمجي الكامل (632 سطراً):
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
    arrayUnion,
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

    // متغيرات التحكم في المزامنة السحابية
    private unsubscribeSnapshot: Unsubscribe | null = null;
    private migrationDoneForUid: string | null = null;
    private loadedMonthKey = '';          // الشهر اللي مهامه موجودة حالياً في الـ signal
    private cloudReady = false;           // هل بيانات الشهر وصلت من السيرفر؟
    private pendingCoreDate: string | null = null; // أوراد مستنية بيانات السيرفر
    private syncVersion = 0;              // لمنع فتح listener لشهر قديم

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
            this.cloudReady = false;
            this.pendingCoreDate = null;
            const version = ++this.syncVersion;

            if (user) {
                this.initCloudSyncForMonth(user.uid, monthKey, version);
            } else {
                this.loadTasksFromStorage(monthKey);
            }
        }, { allowSignalWrites: true });

        // 2. تحديث عنوان التاب تلقائياً طول ما التايمر شغال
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

    private async initCloudSyncForMonth(uid: string, monthKey: string, version: number): Promise<void> {
        // تحميل فوري من الكاش المحلي عشان الشاشة متبقاش فاضية لحظة انتظار الشبكة
        this.loadTasksFromStorage(monthKey);

        // تشغيل النقل التلقائي للبيانات القديمة مرة واحدة عند تسجيل الدخول
        if (this.migrationDoneForUid !== uid) {
            this.migrationDoneForUid = uid;
            await this.migrateLocalTasksIfNeeded(uid);
        }

        // لو الشهر أو الحساب اتغير أثناء الانتظار، منكملش
        if (version !== this.syncVersion) return;

        const monthDocRef = doc(this.firestore, `users/${uid}/weeklyTasks/${monthKey}`);
        this.unsubscribeSnapshot = onSnapshot(
            monthDocRef,
            { includeMetadataChanges: true },
            (snapshot) => {
                const fromServer = !snapshot.metadata.fromCache;

                if (snapshot.exists()) {
                    const data = snapshot.data();
                    const cloudTasks: PlannerTask[] = Array.isArray(data['tasks']) ? data['tasks'] : [];
                    this.tasksSignal.set(cloudTasks);
                    localStorage.setItem(`${this.STORAGE_PREFIX}${monthKey}`, JSON.stringify(cloudTasks));
                } else if (fromServer && !this.cloudReady) {
                    // السيرفر أكد إن الشهر فاضي: نرفع الداتا المحلية إن وجدت
                    const localTasks = this.tasksSignal();
                    if (localTasks.length > 0) {
                        this.saveTasksToCloud(uid, monthKey, localTasks);
                    }
                }

                if (fromServer) {
                    this.cloudReady = true;
                    if (this.pendingCoreDate) {
                        const date = this.pendingCoreDate;
                        this.pendingCoreDate = null;
                        this.ensureCoreHabitsForDate(date);
                    }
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

    // الحفظ بيحصل بس لما المستخدمة تعدّل بنفسها
    private commit(update: (tasks: PlannerTask[]) => PlannerTask[]): void {
        const user = this.authService.currentUser();
        // منكتبش فوق السحابة قبل ما نعرف اللي فيها
        if (user && !this.cloudReady) return;

        const monthKey = this.loadedMonthKey;
        this.tasksSignal.update(update);
        const tasks = this.tasksSignal();
        localStorage.setItem(`${this.STORAGE_PREFIX}${monthKey}`, JSON.stringify(tasks));

        if (user) {
            this.saveTasksToCloud(user.uid, monthKey, tasks);
        }
    }

    private cleanupCloudListener(): void {
        if (this.unsubscribeSnapshot) {
            this.unsubscribeSnapshot();
            this.unsubscribeSnapshot = null;
        }
    }

    private loadTasksFromStorage(monthKey: string): void {
        this.loadedMonthKey = monthKey;
        this.tasksSignal.set(this.readStoredTasks(monthKey));
    }

    private readStoredTasks(monthKey: string): PlannerTask[] {
        try {
            return JSON.parse(localStorage.getItem(`${this.STORAGE_PREFIX}${monthKey}`) ?? '[]');
        } catch {
            return [];
        }
    }

    // ==================== إدارة المهام اليومية والأوراد ====================

    ensureCoreHabitsForDate(dateStr: string): void {
        if (this.authService.currentUser() && !this.cloudReady) {
            this.pendingCoreDate = dateStr;
            return;
        }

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

        this.commit(tasks => [...tasks, ...newHabits]);
    }

    addTask(
        title: string,
        date: string,
        timeSlot: PrayerSlot = 'fajr',
        priority: TaskPriority = 'medium',
        alarm: TaskAlarmConfig = { type: 'none' }
    ): PlannerTask {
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

        // المهمة بتتحفظ في شهر تاريخها، حتى لو مش هو الشهر المفتوح
        const monthKey = date.slice(0, 7);
        const user = this.authService.currentUser();

        if (user) {
            // arrayUnion بيضيف المهمة من غير ما يمسح الموجود
            setDoc(
                doc(this.firestore, `users/${user.uid}/weeklyTasks/${monthKey}`),
                { monthKey, tasks: arrayUnion(newTask), updatedAt: new Date().toISOString() },
                { merge: true }
            ).catch(error => console.error('خطأ أثناء إضافة المهمة:', error));
        } else {
            const tasks = [...this.readStoredTasks(monthKey), newTask];
            localStorage.setItem(`${this.STORAGE_PREFIX}${monthKey}`, JSON.stringify(tasks));
            if (monthKey === this.loadedMonthKey) {
                this.tasksSignal.set(tasks);
            }
        }

        return newTask;
    }
    toggleTaskCompletion(taskId: string): void {
        let isNowCompleted = false;

        this.commit(tasks =>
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
        this.commit(tasks => tasks.filter(task => task.id !== taskId));

        if (this.activeTaskId() === taskId) {
            this.activeTaskId.set(null);
            this.resetTimer();
        }
    }

    incrementPomodoroSession(taskId: string): void {
        this.commit(tasks =>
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

## 8. 🤖 الخدمة 6: المساعد الصوتي والذكاء الاصطناعي متعدد الوسائط (`ai-assistant.service.ts`)

### 🔍 الدور المعماري
تمثل هذه الخدمة أعقد وأضخم خدمات التطبيق (1,338 سطراً برمجياً). تعمل كعقل مفكر ومساعد شخصي ودود ("سكينة") يتحدث بالعامية المصرية الطبيعية الدافئة ويدير حياة المستخدمة بالكامل:
1. **استماع دائم للنداء في الخلفية (Continuous Wake Word):** رصد نداء "يا سكينة" عبر `Web Speech API` مع تنقية الأخطاء الإملائية والرد بصوت *"أيوة يا يارا، معاكي؟"* ثم الاستماع للأمر وتنفيذه تلقائياً.
2. **تسجيل صوتي عالي الدقة (MediaRecorder Push-to-Talk):** تسجيل عازل للضوضاء وإلغاء الصدى بصيغة `webm/opus` و `mp4`.
3. **توليد صوت بشري دافئ فائق الواقعية (Multi-Tier TTS Engine):**
   - **الدرجة الأولى:** `ElevenLabs Flash v2.5` بصوت مصري طبيعي (`EXAVITQu4vr4xnSDxMaL`).
   - **الدرجة الثانية (Fallback):** `Gemini Live WebSocket Audio` عبر البث المزدوج (`BidiGenerateContent`) وصوت `Aoede` مع تحويل PCM الخام إلى WAV.
   - **الدرجة الثالثة:** `Browser SpeechSynthesis` مع نطق مصري `ar-EG`.
4. **تعدد مزودي الذكاء الاصطناعي وتدوير المفاتيح (Multi-Provider Rotation):**
   - تدوير مفاتيح وموديلات **Google Gemini** (`gemini-2.5-flash`, `gemini-2.5-flash-lite`, `gemini-2.0-flash`).
   - بديل سريع خارق عبر **Groq API** (`openai/gpt-oss-120b`, `llama-3.3-70b-versatile`, `whisper-large-v3-turbo` للصوت).
   - دعم **BYOK (Bring Your Own Key)** لتمكين المستخدمة من إدخال مفاتيحها الخاصة وحفظها في المتصفح.
5. **قواعد حماية المهام الأساسية الثابتة (`isProtectedCoreTask`):** حظر حذف أو تعديل أو ربط الصلوات الخمس والأوراد الثابتة بالبومودورو والاعتذار بلطف إذا طلبت المستخدمة ذلك.
6. **تنفيذ الأوامر الشامل عبر كافة التطبيق (`executeActions`):**
   - إضافة وإتمام (`completeTasks`) وحذف (`deleteActions`) المهام.
   - رصد مواعيد التقويم الشهري الملونة.
   - تسجيل المصروفات بالـ UUID وتصنيفها كـ `needs` أو `wants`.
   - إدارة العادات والوزن.
   - تشغيل وربط بومودورو بالمهمة المذكورة فورياً.

### 💻 الكود البرمجي الكامل (1,338 سطراً):
```typescript
import { Injectable, inject, signal, Injector, runInInjectionContext } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Router } from '@angular/router';
import { firstValueFrom } from 'rxjs';
import { Firestore, doc, getDoc, setDoc } from '@angular/fire/firestore';
import { environment } from '../../environments/environment.development';
import { AiParsedResponse, PrayerSlot } from '../Models/ai-assistant';
import { ExpenseItem, MonthlyBudgetData } from '../Models/budget';
import { GoalCategory } from '../Models/goals-interface';
import { MonthlyGoalData } from '../Models/month-goals';
import { WeeklyPlannerService } from './weekly-planner.service';
import { MonthStateService } from './month-state.service';
import { AuthService } from './auth.service';

@Injectable({
    providedIn: 'root',
})
export class AiAssistantService {
    private http = inject(HttpClient);
    private router = inject(Router);
    private firestore = inject(Firestore);
    private injector = inject(Injector);
    private authService = inject(AuthService);
    private weeklyService = inject(WeeklyPlannerService);
    private monthState = inject(MonthStateService);

    isListening = signal<boolean>(false);
    isProcessing = signal<boolean>(false);
    isVoiceReplyEnabled = signal<boolean>(true);
    isWakeWordEnabled = signal<boolean>(false);
    transcript = signal<string>('');
    errorMessage = signal<string | null>(null);

    // Signals لحفظ مفاتيح المستخدم الخاصة (BYOK)
    userCustomGeminiKey = signal<string>(localStorage.getItem('sakeena_user_gemini_key') || '');
    userCustomGroqKey = signal<string>(localStorage.getItem('sakeena_user_groq_key') || '');

    onAutoSendCallback: ((finalText: string) => void) | null = null;
    onAudioRecordedCallback: ((base64Audio: string, mimeType: string) => void) | null = null;
    onWakeWordDetectedCallback: (() => void) | null = null;

    private mediaRecorder: MediaRecorder | null = null;
    private audioStream: MediaStream | null = null;
    private audioChunks: Blob[] = [];
    private isHoldingMic = false;

    private wakeRecognition: any = null;
    private isWakeRunning = false;
    private isCapturingWakeCommand = false;
    private wakeCommandTimer: any = null;
    private accumulatedWakeText = '';
    private isSpeakingNow = false;
    private currentAudio: HTMLAudioElement | null = null;

    private currentGeminiKeyIndex = 0;
    private currentGroqKeyIndex = 0;

    // الموديلات المستقرة والحالية في Google Gemini
    private readonly geminiModels = [
        'gemini-2.5-flash',
        'gemini-2.5-flash-lite',
        'gemini-2.0-flash'
    ];

    // الموديلات الحالية في Groq
    private readonly groqModels = [
        'openai/gpt-oss-120b',
        'openai/gpt-oss-20b',
        'llama-3.3-70b-versatile',
        'meta-llama/llama-4-scout-17b-16e-instruct'
    ];

    private readonly liveAudioModels = [
        'models/gemini-2.5-flash-native-audio-preview-12-2025',
        'models/gemini-live-2.5-flash-preview'
    ];

    constructor() {
        this.initWakeWordRecognition();
    }

    // التحقق هل المهمة أساسية/ثابتة وممنوع حذفها أو ربطها بالبومودورو
    private isProtectedCoreTask(task: any): boolean {
        return !!(
            task?.isFixed ||
            task?.isDefault ||
            task?.isCore ||
            task?.isSystem ||
            task?.isMain ||
            task?.readonly ||
            task?.type === 'fixed' ||
            task?.type === 'core'
        );
    }

    // ==================== إدارة مفاتيح المستخدم (BYOK) ====================
    saveUserCustomKeys(geminiKey: string, groqKey: string): void {
        const cleanGemini = geminiKey.trim();
        const cleanGroq = groqKey.trim();

        this.userCustomGeminiKey.set(cleanGemini);
        this.userCustomGroqKey.set(cleanGroq);

        if (cleanGemini) localStorage.setItem('sakeena_user_gemini_key', cleanGemini);
        else localStorage.removeItem('sakeena_user_gemini_key');

        if (cleanGroq) localStorage.setItem('sakeena_user_groq_key', cleanGroq);
        else localStorage.removeItem('sakeena_user_groq_key');
    }

    hasCustomKeys(): boolean {
        return !!(this.userCustomGeminiKey() || this.userCustomGroqKey());
    }

    private getGeminiKeys(): string[] {
        const keys: string[] = [];
        if (this.userCustomGeminiKey()) {
            keys.push(this.userCustomGeminiKey());
        }
        const envAny = environment as any;
        if (Array.isArray(envAny.geminiApiKeys)) {
            keys.push(...envAny.geminiApiKeys.filter((k: string) => !!k?.trim()));
        } else if (envAny.geminiApiKey) {
            keys.push(envAny.geminiApiKey.trim());
        }
        return Array.from(new Set(keys));
    }

    private getGroqKeys(): string[] {
        const keys: string[] = [];
        if (this.userCustomGroqKey()) {
            keys.push(this.userCustomGroqKey());
        }
        const envAny = environment as any;
        if (Array.isArray(envAny.groqApiKeys)) {
            keys.push(...envAny.groqApiKeys.filter((k: string) => !!k?.trim()));
        } else if (envAny.groqApiKey) {
            keys.push(envAny.groqApiKey.trim());
        }
        return Array.from(new Set(keys));
    }

    // ==================== 1. وضع النداء الصوتي ("يا سكينة") المستقر ====================
    private initWakeWordRecognition(): void {
        const SpeechRecognition =
            (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;

        if (!SpeechRecognition) return;

        this.wakeRecognition = new SpeechRecognition();
        this.wakeRecognition.lang = 'ar-EG';
        this.wakeRecognition.interimResults = true;
        this.wakeRecognition.continuous = true;
        this.wakeRecognition.maxAlternatives = 3;

        this.wakeRecognition.onstart = () => {
            this.isWakeRunning = true;
        };

        this.wakeRecognition.onresult = (event: any) => {
            if (!this.isWakeWordEnabled() || this.isHoldingMic || this.isProcessing() || this.isSpeakingNow) {
                return;
            }

            let currentSegment = '';
            let isFinalResult = false;

            for (let i = event.resultIndex; i < event.results.length; i++) {
                const res = event.results[i];
                if (res.isFinal) isFinalResult = true;

                let bestAlt = res[0].transcript;
                for (let j = 0; j < res.length; j++) {
                    if (this.containsWakeWord(res[j].transcript)) {
                        bestAlt = res[j].transcript;
                        break;
                    }
                }
                currentSegment += bestAlt + ' ';
            }

            const cleaned = currentSegment.trim();
            if (!cleaned) return;

            if (this.isCapturingWakeCommand) {
                const commandOnly = this.stripWakeWord(cleaned);
                if (commandOnly) {
                    if (isFinalResult) {
                        this.accumulatedWakeText = (this.accumulatedWakeText + ' ' + commandOnly).trim();
                        this.transcript.set(this.accumulatedWakeText);
                    } else {
                        this.transcript.set((this.accumulatedWakeText + ' ' + commandOnly).trim());
                    }
                    this.resetWakeCommandTimer(1500);
                }
                return;
            }

            if (this.containsWakeWord(cleaned)) {
                const commandAfterWake = this.stripWakeWord(cleaned);
                this.onWakeWordDetectedCallback?.();
                this.accumulatedWakeText = '';

                if (!commandAfterWake || commandAfterWake.length < 3) {
                    this.isCapturingWakeCommand = true;
                    this.transcript.set('');
                    this.safeStopWakeRecognition();

                    this.speakReply('أيوة يا يارا، معاكي؟', () => {
                        this.isCapturingWakeCommand = true;
                        this.accumulatedWakeText = '';
                        this.safeStartWakeRecognition();
                        this.resetWakeCommandTimer(7000);
                    });
                } else {
                    this.isCapturingWakeCommand = true;
                    if (isFinalResult) {
                        this.accumulatedWakeText = commandAfterWake;
                    }
                    this.transcript.set(commandAfterWake);
                    this.resetWakeCommandTimer(1500);
                }
            }
        };

        this.wakeRecognition.onerror = (event: any) => {
            this.isWakeRunning = false;
            if (event.error === 'not-allowed') {
                this.isWakeWordEnabled.set(false);
                this.errorMessage.set('يرجى السماح بالوصول للميكروفون لتفعيل نداء "يا سكينة".');
            }
        };

        this.wakeRecognition.onend = () => {
            this.isWakeRunning = false;
            if (this.isWakeWordEnabled() && !this.isHoldingMic && !this.isSpeakingNow && !this.isProcessing()) {
                setTimeout(() => this.safeStartWakeRecognition(), 180);
            }
        };
    }

    private safeStartWakeRecognition(): void {
        if (!this.wakeRecognition || !this.isWakeWordEnabled()) return;
        if (this.isWakeRunning || this.isHoldingMic || this.isSpeakingNow || this.isProcessing()) return;

        try {
            this.wakeRecognition.start();
        } catch {
            // تجاهل لو المتصفح لسه بيقفل الجلسة السابقة
        }
    }

    private safeStopWakeRecognition(): void {
        if (!this.wakeRecognition) return;
        try {
            this.wakeRecognition.stop();
        } catch {
            // تجاهل
        }
        this.isWakeRunning = false;
    }

    private containsWakeWord(text: string): boolean {
        const normalized = text
            .replace(/[أإآ]/g, 'ا')
            .replace(/ة/g, 'ه')
            .replace(/ى/g, 'ي');
        return /(يا\s*)?(سكينه|سكين|ساكينه|سكينة|sakina|sakeena)/i.test(normalized);
    }

    private stripWakeWord(text: string): string {
        return text
            .replace(/(يا\s*)?(سكينة|سكينه|سكين|ساكينه|sakina|sakeena)[،,!\.\؟\?]*/gi, '')
            .trim();
    }

    private resetWakeCommandTimer(delayMs = 1500): void {
        if (this.wakeCommandTimer) clearTimeout(this.wakeCommandTimer);
        this.wakeCommandTimer = setTimeout(() => {
            this.isCapturingWakeCommand = false;
            const cmd = this.transcript().trim();
            this.accumulatedWakeText = '';
            if (cmd && this.onAutoSendCallback) {
                this.onAutoSendCallback(cmd);
            } else {
                this.safeStartWakeRecognition();
            }
        }, delayMs);
    }

    toggleWakeWordMode(): void {
        if (!this.wakeRecognition) {
            this.errorMessage.set('المتصفح مش بيدعم التعرف الصوتي.');
            return;
        }

        const nextState = !this.isWakeWordEnabled();
        this.isWakeWordEnabled.set(nextState);
        this.isCapturingWakeCommand = false;
        this.accumulatedWakeText = '';

        if (nextState) {
            this.speakReply('تمام، أنا سامعاكي.. قولي يا سكينة في أي وقت.', () => {
                this.safeStartWakeRecognition();
            });
        } else {
            if (this.wakeCommandTimer) clearTimeout(this.wakeCommandTimer);
            this.safeStopWakeRecognition();
        }
    }

    // ==================== 2. تسجيل الصوت (MediaRecorder) ====================
    async startVoiceHold(): Promise<void> {
        if (this.isHoldingMic || this.isProcessing()) return;

        if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
            this.errorMessage.set('المتصفح مش بيدعم تسجيل الصوت، جربي Chrome أو Edge.');
            return;
        }

        this.safeStopWakeRecognition();

        this.isHoldingMic = true;
        this.isCapturingWakeCommand = false;
        this.accumulatedWakeText = '';
        this.audioChunks = [];
        this.errorMessage.set(null);
        this.stopCurrentAudio();

        const onGlobalRelease = () => {
            window.removeEventListener('pointerup', onGlobalRelease);
            window.removeEventListener('pointercancel', onGlobalRelease);
            this.stopVoiceHoldAndSend();
        };
        window.addEventListener('pointerup', onGlobalRelease);
        window.addEventListener('pointercancel', onGlobalRelease);

        try {
            this.audioStream = await navigator.mediaDevices.getUserMedia({
                audio: {
                    echoCancellation: true,
                    noiseSuppression: true,
                    autoGainControl: true
                }
            });

            if (!this.isHoldingMic) {
                this.cleanupAudioStream();
                return;
            }

            const mimeType = MediaRecorder.isTypeSupported('audio/webm;codecs=opus')
                ? 'audio/webm;codecs=opus'
                : MediaRecorder.isTypeSupported('audio/webm')
                    ? 'audio/webm'
                    : 'audio/mp4';

            this.mediaRecorder = new MediaRecorder(this.audioStream, {
                mimeType,
                audioBitsPerSecond: 32000
            });

            this.mediaRecorder.ondataavailable = (event: BlobEvent) => {
                if (event.data && event.data.size > 0) {
                    this.audioChunks.push(event.data);
                }
            };

            this.mediaRecorder.onstop = async () => {
                const recordedBlob = new Blob(this.audioChunks, { type: mimeType });
                this.cleanupAudioStream();

                if (recordedBlob.size < 800) {
                    this.safeStartWakeRecognition();
                    return;
                }

                const base64Audio = await this.blobToBase64(recordedBlob);
                const cleanMime = mimeType.split(';')[0];
                if (this.onAudioRecordedCallback) {
                    this.onAudioRecordedCallback(base64Audio, cleanMime);
                }
            };

            this.mediaRecorder.start(100);
            this.isListening.set(true);
        } catch (err) {
            this.isHoldingMic = false;
            this.isListening.set(false);
            this.cleanupAudioStream();
            this.errorMessage.set('تأكدي من السماح للمتصفح باستخدام الميكروفون.');
            console.error('Microphone error:', err);
        }
    }

    stopVoiceHoldAndSend(): void {
        if (!this.isHoldingMic) return;

        this.isHoldingMic = false;
        this.isListening.set(false);

        if (this.mediaRecorder && this.mediaRecorder.state !== 'inactive') {
            try {
                this.mediaRecorder.stop();
            } catch {
                this.cleanupAudioStream();
            }
        }
    }

    private cleanupAudioStream(): void {
        if (this.audioStream) {
            this.audioStream.getTracks().forEach(track => track.stop());
            this.audioStream = null;
        }
    }

    private blobToBase64(blob: Blob): Promise<string> {
        return new Promise((resolve, reject) => {
            const reader = new FileReader();
            reader.onloadend = () => {
                const dataUrl = reader.result as string;
                const base64 = dataUrl.split(',')[1];
                resolve(base64);
            };
            reader.onerror = reject;
            reader.readAsDataURL(blob);
        });
    }

    // ==================== 3. محرك الصوت (ElevenLabs -> Gemini Live -> Browser) ====================
    async speakReply(text: string, onFinished?: () => void): Promise<void> {
        if (!this.isVoiceReplyEnabled() || !text) {
            onFinished?.();
            return;
        }

        this.stopCurrentAudio();
        this.safeStopWakeRecognition();

        const cleanSpeechText = text
            .replace(/[\u{1F600}-\u{1F6FF}\u{2600}-\u{26FF}\u{2700}-\u{27BF}]/gu, '')
            .replace(/\s+/g, ' ')
            .trim();

        if (!cleanSpeechText) {
            onFinished?.();
            return;
        }

        this.isSpeakingNow = true;

        const finishSpeech = (revokeUrl?: string) => {
            if (revokeUrl && revokeUrl.startsWith('blob:')) {
                URL.revokeObjectURL(revokeUrl);
            }
            this.currentAudio = null;
            setTimeout(() => {
                this.isSpeakingNow = false;
                if (onFinished) {
                    onFinished();
                } else {
                    this.safeStartWakeRecognition();
                }
            }, 250);
        };

        // 1. ElevenLabs Flash v2.5
        const elevenKey = (environment as any).elevenLabsApiKey?.trim();
        if (elevenKey) {
            try {
                const voiceId = 'EXAVITQu4vr4xnSDxMaL';
                const url = `https://api.elevenlabs.io/v1/text-to-speech/${voiceId}?output_format=mp3_44100_128`;

                const response = await fetch(url, {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                        'xi-api-key': elevenKey
                    },
                    body: JSON.stringify({
                        text: cleanSpeechText,
                        model_id: 'eleven_flash_v2_5',
                        voice_settings: {
                            stability: 0.45,
                            similarity_boost: 0.80,
                            style: 0.35
                        }
                    })
                });

                if (response.ok) {
                    const audioBlob = await response.blob();
                    const audioUrl = URL.createObjectURL(audioBlob);
                    const audio = new Audio(audioUrl);
                    this.currentAudio = audio;

                    audio.onended = () => finishSpeech(audioUrl);
                    audio.onerror = () => finishSpeech(audioUrl);
                    await audio.play();
                    return;
                }
            } catch (err) {
                console.warn('ElevenLabs failed, switching to Gemini Live:', err);
            }
        }

        // 2. Gemini Live WebSocket Audio (للمفاتيح العادية AIza)
        const geminiKeys = this.getGeminiKeys().filter(k => !k.startsWith('AQ.'));
        for (const key of geminiKeys) {
            for (const liveModel of this.liveAudioModels) {
                try {
                    const audioUrl = await this.fetchGeminiLiveAudio(cleanSpeechText, liveModel, key);
                    if (audioUrl) {
                        const audio = new Audio(audioUrl);
                        this.currentAudio = audio;

                        audio.onended = () => finishSpeech(audioUrl);
                        audio.onerror = () => finishSpeech(audioUrl);
                        await audio.play();
                        return;
                    }
                } catch (err) {
                    console.warn(`Gemini Live (${liveModel}) fallback:`, err);
                }
            }
        }

        // 3. Browser TTS Fallback
        if ('speechSynthesis' in window) {
            const utterance = new SpeechSynthesisUtterance(cleanSpeechText);
            utterance.lang = 'ar-EG';
            utterance.rate = 1.05;
            utterance.onend = () => finishSpeech();
            utterance.onerror = () => finishSpeech();
            window.speechSynthesis.speak(utterance);
        } else {
            finishSpeech();
        }
    }

    private async fetchGeminiLiveAudio(text: string, modelName: string, apiKey: string): Promise<string | null> {
        const pcmChunks: Uint8Array[] = [];
        const wsUrl = `wss://generativelanguage.googleapis.com/ws/google.ai.generativelanguage.v1beta.GenerativeService.BidiGenerateContent?key=${apiKey}`;

        await new Promise<void>((resolve, reject) => {
            const ws = new WebSocket(wsUrl);
            const timeout = setTimeout(() => {
                ws.close();
                reject(new Error('Gemini Live TTS timeout'));
            }, 7000);

            ws.onopen = () => {
                ws.send(JSON.stringify({
                    setup: {
                        model: modelName,
                        generationConfig: {
                            responseModalities: ['AUDIO'],
                            speechConfig: {
                                voiceConfig: {
                                    prebuiltVoiceConfig: { voiceName: 'Aoede' }
                                }
                            }
                        }
                    }
                }));
            };

            ws.onmessage = async (event) => {
                const raw = event.data instanceof Blob ? await event.data.text() : event.data;
                const msg = JSON.parse(raw);

                if (msg.setupComplete) {
                    ws.send(JSON.stringify({
                        clientContent: {
                            turns: [{
                                role: 'user',
                                parts: [{ text: `انطقي الجملة دي بصوت بنت مصرية دافئ وطبيعي بدون أي إضافة: "${text}"` }]
                            }],
                            turnComplete: true
                        }
                    }));
                }

                const parts = msg.serverContent?.modelTurn?.parts || [];
                for (const p of parts) {
                    if (p.inlineData?.data) {
                        const bin = atob(p.inlineData.data);
                        const bytes = new Uint8Array(bin.length);
                        for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
                        pcmChunks.push(bytes);
                    }
                }

                if (msg.serverContent?.turnComplete) {
                    clearTimeout(timeout);
                    ws.close();
                    resolve();
                }
            };

            ws.onerror = (err) => {
                clearTimeout(timeout);
                reject(err);
            };
        });

        if (pcmChunks.length === 0) return null;

        const totalLen = pcmChunks.reduce((acc, c) => acc + c.length, 0);
        const merged = new Uint8Array(totalLen);
        let offset = 0;
        for (const c of pcmChunks) {
            merged.set(c, offset);
            offset += c.length;
        }

        let binary = '';
        for (let i = 0; i < merged.length; i++) binary += String.fromCharCode(merged[i]);
        return this.buildPlayableAudioUrl(btoa(binary), 'audio/pcm;rate=24000');
    }

    private stopCurrentAudio(): void {
        if (this.currentAudio) {
            this.currentAudio.pause();
            this.currentAudio = null;
        }
        window.speechSynthesis?.cancel();
        this.isSpeakingNow = false;
    }

    private buildPlayableAudioUrl(base64Data: string, mimeType: string): string {
        if (mimeType.includes('wav') || mimeType.includes('mp3') || mimeType.includes('ogg')) {
            return `data:${mimeType};base64,${base64Data}`;
        }

        const rateMatch = mimeType.match(/rate=(\d+)/);
        const sampleRate = rateMatch ? Number(rateMatch[1]) : 24000;

        const binaryStr = atob(base64Data);
        const pcmBytes = new Uint8Array(binaryStr.length);
        for (let i = 0; i < binaryStr.length; i++) {
            pcmBytes[i] = binaryStr.charCodeAt(i);
        }

        const wavBuffer = new ArrayBuffer(44 + pcmBytes.length);
        const view = new DataView(wavBuffer);

        const writeStr = (offset: number, str: string) => {
            for (let i = 0; i < str.length; i++) {
                view.setUint8(offset + i, str.charCodeAt(i));
            }
        };

        writeStr(0, 'RIFF');
        view.setUint32(4, 36 + pcmBytes.length, true);
        writeStr(8, 'WAVE');
        writeStr(12, 'fmt ');
        view.setUint32(16, 16, true);
        view.setUint16(20, 1, true);
        view.setUint16(22, 1, true);
        view.setUint32(24, sampleRate, true);
        view.setUint32(28, sampleRate * 2, true);
        view.setUint16(32, 2, true);
        view.setUint16(34, 16, true);
        writeStr(36, 'data');
        view.setUint32(40, pcmBytes.length, true);

        new Uint8Array(wavBuffer, 44).set(pcmBytes);

        const wavBlob = new Blob([wavBuffer], { type: 'audio/wav' });
        return URL.createObjectURL(wavBlob);
    }

    toggleVoiceReply(): void {
        this.isVoiceReplyEnabled.update(v => !v);
        if (!this.isVoiceReplyEnabled()) {
            this.stopCurrentAudio();
        }
    }

    // ==================== 4. إرسال نص أو صوت (User Key -> Gemini Rotation -> Groq Fallback) ====================
    async processUserCommand(userText: string): Promise<AiParsedResponse | null> {
        if (!userText.trim()) return null;
        return this.sendPayloadToAi(userText, null);
    }

    async processUserAudio(base64Audio: string, mimeType: string): Promise<AiParsedResponse | null> {
        return this.sendPayloadToAi(null, { base64Audio, mimeType });
    }

    private buildSystemPrompt(): string {
        const today = new Date();
        const todayIso = this.weeklyService.formatDate(today);
        const dayName = today.toLocaleDateString('ar-EG', { weekday: 'long' });

        const currentRoute = this.router.url;
        let currentPageContext = 'الجدول الأسبوعي';
        if (currentRoute.includes('month')) currentPageContext = 'المخطط الشهري (التقويم)';
        else if (currentRoute.includes('budget')) currentPageContext = 'الميزانية والمصاريف';
        else if (currentRoute.includes('goal')) currentPageContext = 'الأهداف السنوية';
        else if (currentRoute.includes('habit')) currentPageContext = 'متتبع العادات';

        const currentTasksSummary = this.weeklyService.tasks()
            .slice(-25)
            .map(t => `- "${t.title}" (${t.date}) [${t.completed ? 'مكتملة' : 'غير مكتملة'}]${this.isProtectedCoreTask(t) ? ' [مهمة أساسية ثابتة - ممنوع حذفها أو ربطها بالتايمر]' : ''}`)
            .join('\n');

        return `
أنتِ "سكينة"، مساعدة شخصية ذكية وصديقة مقربة ليارا في تطبيق Sakeena Life Planner.
تاريخ اليوم هو: ${todayIso} (${dayName}).
الصفحة المفتوحة قدام يارا حالياً هي: **${currentPageContext}** (${currentRoute}).

المهام الموجودة حالياً في الجدول (للمساعدة في الحذف أو التعليم كمكتملة أو الربط بالتايمر):
${currentTasksSummary || 'لا توجد مهام حالياً'}

قواعد مهمة للتنفيذ:
1. **البومودورو وربطه بالمهمة:** لو يارا طلبت إضافة مهمة وتشغيل التايمر/البومودورو ليها (مثلاً "ضيفي مذاكرة Angular وشغلي بومودورو 25 دقيقة")، حطي المهمة في \`dailyTasks\` وحطي نفس عنوانها بالظبط في \`timerAction.linkedTaskTitle\` مع \`command: "start"\` و \`minutes\`. ولو طلبت تشغلي التايمر لمهمة موجودة أصلاً في الجدول (غير أساسية)، اكتبي اسم المهمة في \`linkedTaskTitle\`.
2. **حماية المهام الأساسية الثابتة:** المهام المكتوب جنبها [مهمة أساسية ثابتة] ممنوع تماماً حذفها أو تعديلها أو ربطها بالبومودورو؛ لو يارا طلبت حذفها أو تشغيل بومودورو عليها اعتذري بلطف في \`replyMessage\` وقولي إن دي مهمة أساسية ثابتة ومينفعش تتشال أو تتربط بالتايمر، ومتحطيهاش في \`deleteActions\` ولا \`linkedTaskTitle\`. (يُسمح فقط بعمل Check عليها لو خلصتها).
3. **إتمام المهام (Check):** لو يارا قالت إنها خلصت مهمة أو طلبت تعلّم صح عليها (مثلاً "خلصت مذاكرة المشروع" أو "اعملي شيك على كذا")، حطي اسم المهمة في \`completeTasks\`.
4. **الميزانية والتحويش:** اتركي \`budgetUpdates\` بقيم \`null\` تماماً إلا لو يارا ذكرت صراحةً مبلغ دخل أو مبلغ تحويش.
5. **السياق الذكي:** لو محددتش الجدول صراحةً، اعتمدي على الصفحة المفتوحة قدامها حالياً:
  * في **المخطط الشهري** -> استخدمي \`monthlyEvents\` (إلا لو ذكرت صلاة معينة فتتحط في \`dailyTasks\`).
  * في **الجدول الأسبوعي** -> استخدمي \`dailyTasks\`.
  * في **الأهداف السنوية** -> استخدمي \`yearlyGoals\`.
  * في **متتبع العادات** -> استخدمي \`habitActions\`.

أسلوب الكلام:
- اتكلمي بالعامية المصرية الطبيعية الدافئة زي صاحبتها القريبة، وبلاش الفصحى أو كلام الروبوتات.
- خلي الرد في replyMessage قصير جداً (جملة واحدة أو جملتين بالكتير)، عفوي، وفيه علامات ترقيم طبيعية.

أرجعي الرد بصيغة JSON فقط بدون أي نص إضافي خارج الـ JSON، ويجب أن يحتوي الكائن على المفاتيح التالية بالضبط:
{
  "transcribedText": "النص الدقيق لما قالته يارا",
  "replyMessage": "ردك الصوتي الطبيعي المختصر بالعامية المصرية",
  "dailyTasks": [{ "title": "", "date": "YYYY-MM-DD", "prayerSlot": "fajr|dhuhr|asr|maghrib|isha", "priority": "high|medium|low" }],
  "completeTasks": [{ "query": "", "date": null }],
  "monthlyEvents": [{ "title": "", "date": "YYYY-MM-DD", "note": "" }],
  "expenses": [{ "title": "", "amount": 0, "category": "needs|wants", "date": "YYYY-MM-DD" }],
  "budgetUpdates": { "totalIncome": null, "allocatedSavings": null, "monthKey": null },
  "yearlyGoals": [{ "categoryId": "spiritual|career|health|family", "text": "" }],
  "habitActions": [{ "actionType": "add_habit|check_today|set_weight_start|set_weight_end", "habitName": "", "weightValue": null }],
  "deleteActions": [{ "targetType": "daily_task|monthly_event|expense|yearly_goal|habit", "query": "", "date": null, "deleteAll": false }],
  "timerAction": { "command": null, "minutes": null, "linkedTaskTitle": null }
}
`;
    }

    private async sendPayloadToAi(
        userText: string | null,
        audioData: { base64Audio: string; mimeType: string } | null
    ): Promise<AiParsedResponse | null> {
        this.isProcessing.set(true);
        this.errorMessage.set(null);
        this.safeStopWakeRecognition();

        const systemPrompt = this.buildSystemPrompt();
        let lastError: any = null;
        let parsed: AiParsedResponse | null = null;

        // 1. المحاولة الأولى: تدوير مفاتيح Gemini وموديلاته (يدعم مفاتيح AQ. ومفاتيح AIza)
        const geminiKeys = this.getGeminiKeys();
        if (geminiKeys.length > 0) {
            const userParts: any[] = audioData
                ? [
                    { text: 'اسمعي التسجيل الصوتي بالعامية المصرية بدقة، واكتب النص في transcribedText، ونفذي المطلوب فوراً.' },
                    { inlineData: { mimeType: audioData.mimeType, data: audioData.base64Audio } }
                ]
                : [{ text: userText! }];

            const requestBody = {
                systemInstruction: { parts: [{ text: systemPrompt }] },
                contents: [{ role: 'user', parts: userParts }],
                generationConfig: {
                    temperature: 0.35,
                    responseMimeType: 'application/json'
                }
            };

            for (let kOffset = 0; kOffset < geminiKeys.length; kOffset++) {
                const keyIdx = (this.currentGeminiKeyIndex + kOffset) % geminiKeys.length;
                const apiKey = geminiKeys[keyIdx];

                for (const model of this.geminiModels) {
                    try {
                        const url = apiKey.startsWith('AQ.')
                            ? `https://aiplatform.googleapis.com/v1/publishers/google/models/${model}:generateContent?key=${apiKey}`
                            : `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`;

                        const res: any = await firstValueFrom(this.http.post(url, requestBody));
                        const rawJson = res?.candidates?.[0]?.content?.parts?.[0]?.text;
                        if (rawJson) {
                            parsed = this.safeParseJson(rawJson);
                            this.currentGeminiKeyIndex = (keyIdx + 1) % geminiKeys.length;
                            break;
                        }
                    } catch (err: any) {
                        lastError = err;
                        console.warn(`Gemini Key[${keyIdx}] / ${model} failed (${err?.status})`);
                        if (err?.status === 400 || err?.status === 403) break;
                    }
                }
                if (parsed) break;
            }
        }

        // 2. البديل الاحتياطي السريع: تدوير مفاتيح Groq
        if (!parsed) {
            const groqKeys = this.getGroqKeys();
            if (groqKeys.length > 0) {
                try {
                    parsed = await this.callGroqWithRotation(systemPrompt, userText, audioData, groqKeys);
                } catch (err: any) {
                    lastError = err;
                    console.error('All Groq keys failed:', err);
                }
            }
        }

        // 3. تنفيذ النتيجة أو عرض رسالة الخطأ بالعربي
        try {
            if (!parsed) throw lastError || new Error('No AI provider succeeded');

            await this.executeActions(parsed);
            this.isProcessing.set(false);
            await this.speakReply(parsed.replyMessage, () => {
                this.safeStartWakeRecognition();
            });
            return parsed;
        } catch (err: any) {
            this.isProcessing.set(false);
            const status = err?.status;
            const rawApiMsg = (err?.error?.error?.message || err?.message || '').toLowerCase();

            let userFriendlyArabicMsg = 'معلش حصلت مشكلة مفاجئة في الاتصال، جربي تبعتي الأمر تاني.';

            if (!navigator.onLine || status === 0) {
                userFriendlyArabicMsg = 'مفيش اتصال بالإنترنت دلوقتي، اتأكدي من الواي فاي أو الباقة وجربي تاني.';
            } else if (status === 429) {
                userFriendlyArabicMsg = 'بعتنا أوامر كتير ورا بعض، استني 15 ثانية أو ضيفي مفتاحك المجاني من الإعدادات.';
            } else if (status === 404) {
                userFriendlyArabicMsg = 'اسم موديل الذكاء الاصطناعي اتحدث، محتاج يتراجع في الإعدادات.';
            } else if (status === 401 || status === 403 || (status === 400 && rawApiMsg.includes('api key'))) {
                userFriendlyArabicMsg = 'مفتاح التشغيل (API Key) مش مظبوط، راجعيه من إعدادات المساعد.';
            } else if (status === 503 || status === 500) {
                userFriendlyArabicMsg = 'سيرفرات الذكاء الاصطناعي عليها ضغط كبير دلوقتي، جربي كمان دقيقة.';
            }

            console.error('AI Assistant Technical Error:', err);
            this.errorMessage.set(userFriendlyArabicMsg);

            await this.speakReply(userFriendlyArabicMsg, () => {
                this.safeStartWakeRecognition();
            });
            return null;
        } finally {
            this.isProcessing.set(false);
            this.isCapturingWakeCommand = false;
            this.accumulatedWakeText = '';
        }
    }

    private async callGroqWithRotation(
        systemPrompt: string,
        userText: string | null,
        audioData: { base64Audio: string; mimeType: string } | null,
        groqKeys: string[]
    ): Promise<AiParsedResponse | null> {
        let lastErr: any = null;

        for (let kOffset = 0; kOffset < groqKeys.length; kOffset++) {
            const keyIdx = (this.currentGroqKeyIndex + kOffset) % groqKeys.length;
            const apiKey = groqKeys[keyIdx];
            const headers = new HttpHeaders({
                'Authorization': `Bearer ${apiKey}`,
                'Content-Type': 'application/json'
            });

            try {
                let finalPromptText = userText || '';

                if (audioData) {
                    finalPromptText = await this.transcribeWithGroqWhisper(audioData, apiKey);
                }

                if (!finalPromptText.trim()) continue;

                for (const model of this.groqModels) {
                    try {
                        const body = {
                            model,
                            temperature: 0.3,
                            response_format: { type: 'json_object' },
                            messages: [
                                { role: 'system', content: systemPrompt },
                                { role: 'user', content: finalPromptText }
                            ]
                        };

                        const res: any = await firstValueFrom(
                            this.http.post('https://api.groq.com/openai/v1/chat/completions', body, { headers })
                        );

                        const content = res?.choices?.[0]?.message?.content;
                        if (content) {
                            const parsed = this.safeParseJson(content);
                            if (audioData && !parsed.transcribedText) {
                                parsed.transcribedText = finalPromptText;
                            }
                            this.currentGroqKeyIndex = (keyIdx + 1) % groqKeys.length;
                            return parsed;
                        }
                    } catch (modelErr: any) {
                        lastErr = modelErr;
                        console.warn(`Groq Key[${keyIdx}] / ${model} failed (${modelErr?.status})`);
                    }
                }
            } catch (err: any) {
                lastErr = err;
                console.warn(`Groq Key[${keyIdx}] failed (${err?.status})`);
            }
        }

        throw lastErr;
    }

    private async transcribeWithGroqWhisper(
        audioData: { base64Audio: string; mimeType: string },
        apiKey: string
    ): Promise<string> {
        const byteCharacters = atob(audioData.base64Audio);
        const byteNumbers = new Array(byteCharacters.length);
        for (let i = 0; i < byteCharacters.length; i++) {
            byteNumbers[i] = byteCharacters.charCodeAt(i);
        }
        const blob = new Blob([new Uint8Array(byteNumbers)], { type: audioData.mimeType });
        const ext = audioData.mimeType.includes('mp4') ? 'mp4' : 'webm';

        const formData = new FormData();
        formData.append('file', blob, `voice.${ext}`);
        formData.append('model', 'whisper-large-v3-turbo');
        formData.append('language', 'ar');

        const headers = new HttpHeaders({
            'Authorization': `Bearer ${apiKey}`
        });

        const res: any = await firstValueFrom(
            this.http.post('https://api.groq.com/openai/v1/audio/transcriptions', formData, { headers })
        );
        return res?.text || '';
    }

    private safeParseJson(rawText: string): AiParsedResponse {
        const cleaned = rawText
            .replace(/^```json\s*/i, '')
            .replace(/^```\s*/i, '')
            .replace(/```\s*$/i, '')
            .trim();
        const obj = JSON.parse(cleaned);

        const hasRealBudgetUpdate =
            obj.budgetUpdates &&
            ((obj.budgetUpdates.totalIncome !== null && obj.budgetUpdates.totalIncome !== undefined) ||
                (obj.budgetUpdates.allocatedSavings !== null && obj.budgetUpdates.allocatedSavings !== undefined));

        return {
            transcribedText: obj.transcribedText || '',
            replyMessage: obj.replyMessage || 'تمام يا يارا، نفذت طلبك.',
            dailyTasks: Array.isArray(obj.dailyTasks) ? obj.dailyTasks : [],
            completeTasks: Array.isArray(obj.completeTasks) ? obj.completeTasks : [],
            monthlyEvents: Array.isArray(obj.monthlyEvents) ? obj.monthlyEvents : [],
            expenses: Array.isArray(obj.expenses) ? obj.expenses : [],
            budgetUpdates: hasRealBudgetUpdate ? obj.budgetUpdates : undefined,
            yearlyGoals: Array.isArray(obj.yearlyGoals) ? obj.yearlyGoals : [],
            habitActions: Array.isArray(obj.habitActions) ? obj.habitActions : [],
            deleteActions: Array.isArray(obj.deleteActions) ? obj.deleteActions : [],
            timerAction: obj.timerAction?.command ? obj.timerAction : undefined
        } as AiParsedResponse;
    }

    // ==================== 5. تنفيذ الأوامر (إضافة + إتمام + حذف + بومودورو) ====================
    private async executeActions(data: AiParsedResponse): Promise<void> {
        const user = this.authService.currentUser();
        const currentMonthKey = this.monthState.currentMonthKey();
        let lastCreatedTaskId: string | null = null;

        // 1. حذف العناصر (مع حماية المهام الأساسية/الثابتة)
        if ((data as any).deleteActions?.length > 0) {
            for (const del of (data as any).deleteActions) {
                const q = this.normalizeArabic(del.query || '');

                if (del.targetType === 'daily_task') {
                    const allTasks = this.weeklyService.tasks();
                    const matches = allTasks.filter(t => {
                        if (this.isProtectedCoreTask(t)) return false;
                        const dateMatch = del.date ? t.date === del.date : true;
                        if (del.deleteAll) return dateMatch;
                        const titleNorm = this.normalizeArabic(t.title);
                        return dateMatch && (titleNorm.includes(q) || q.includes(titleNorm));
                    });
                    for (const m of matches) {
                        this.weeklyService.deleteTask(m.id);
                    }
                } else if (del.targetType === 'monthly_event') {
                    const monthKey = del.date ? del.date.slice(0, 7) : currentMonthKey;
                    const localKey = `sakeena_month_events_${monthKey}`;
                    let eventsMap: Record<string, string[]> = this.readLocal(localKey, {});
                    if (user) {
                        eventsMap = await this.readCloud(user.uid, `calendarEvents/${monthKey}`, eventsMap);
                    }

                    const targetDay = del.date ? String(Number(del.date.slice(8, 10))) : null;
                    for (const dayKey of Object.keys(eventsMap)) {
                        if (targetDay && dayKey !== targetDay) continue;
                        if (del.deleteAll) {
                            delete eventsMap[dayKey];
                        } else {
                            eventsMap[dayKey] = (eventsMap[dayKey] || []).filter(ev => {
                                const evNorm = this.normalizeArabic(ev);
                                return !(evNorm.includes(q) || q.includes(evNorm));
                            });
                            if (eventsMap[dayKey].length === 0) delete eventsMap[dayKey];
                        }
                    }
                    await this.saveBoth(user?.uid, `calendarEvents/${monthKey}`, localKey, eventsMap);
                } else if (del.targetType === 'expense') {
                    const monthKey = del.date ? del.date.slice(0, 7) : currentMonthKey;
                    const localKey = `sakeena_budget_${monthKey}`;
                    let budgetData: MonthlyBudgetData = this.readLocal(localKey, {
                        totalIncome: 0,
                        allocatedSavings: 0,
                        expenses: []
                    });
                    if (user) {
                        budgetData = await this.readCloud(user.uid, `budgets/${monthKey}`, budgetData);
                    }

                    if (del.deleteAll) {
                        budgetData.expenses = [];
                    } else {
                        budgetData.expenses = (budgetData.expenses || []).filter(exp => {
                            const expNorm = this.normalizeArabic(exp.title);
                            return !(expNorm.includes(q) || q.includes(expNorm));
                        });
                    }
                    await this.saveBoth(user?.uid, `budgets/${monthKey}`, localKey, budgetData);
                } else if (del.targetType === 'yearly_goal') {
                    const localKey = 'sakina_goals';
                    let categories = this.readLocal<GoalCategory[]>(localKey, []);
                    if (user) {
                        categories = await this.readCloud(user.uid, 'planner/yearlyGoals', categories);
                    }
                    categories = categories.map(cat => ({
                        ...cat,
                        goals: del.deleteAll
                            ? []
                            : cat.goals.filter(g => {
                                const gNorm = this.normalizeArabic(g.text);
                                return !(gNorm.includes(q) || q.includes(gNorm));
                            })
                    }));
                    await this.saveBoth(user?.uid, 'planner/yearlyGoals', localKey, categories);
                } else if (del.targetType === 'habit') {
                    const localKey = `monthly_planner_${currentMonthKey}`;
                    let habitsData = this.readLocal<MonthlyGoalData>(localKey, {
                        monthKey: currentMonthKey,
                        pillars: { religious: [], healthFitness: [], learningCareer: [], personalMindset: [] },
                        habits: [],
                        review: { gainedSkills: '', achievements: '', uncompleted: '', obstacles: '', feelingsAndReflection: '' }
                    });
                    if (user) {
                        habitsData = await this.readCloud(user.uid, `habits/${currentMonthKey}`, habitsData);
                    }
                    habitsData.habits = del.deleteAll
                        ? []
                        : (habitsData.habits || []).filter(h => {
                            const hNorm = this.normalizeArabic(h.name);
                            return !(hNorm.includes(q) || q.includes(hNorm));
                        });
                    await this.saveBoth(user?.uid, `habits/${currentMonthKey}`, localKey, habitsData);
                }
            }
        }

        // 2. تعليم المهام كمكتملة (Check)
        if ((data as any).completeTasks?.length > 0) {
            for (const comp of (data as any).completeTasks) {
                const q = this.normalizeArabic(comp.query || '');
                if (!q) continue;

                const matches = this.weeklyService.tasks().filter(t => {
                    const dateMatch = comp.date ? t.date === comp.date : true;
                    const titleNorm = this.normalizeArabic(t.title);
                    return dateMatch && !t.completed && (titleNorm.includes(q) || q.includes(titleNorm));
                });

                for (const m of matches) {
                    if (typeof (this.weeklyService as any).toggleTaskCompletion === 'function') {
                        (this.weeklyService as any).toggleTaskCompletion(m.id);
                    } else if (typeof (this.weeklyService as any).toggleTask === 'function') {
                        (this.weeklyService as any).toggleTask(m.id);
                    }
                }
            }
        }

        // 3. إضافة المهام اليومية
        for (const task of data.dailyTasks) {
            const targetMonthKey = task.date.slice(0, 7);
            if (this.monthState.currentMonthKey() !== targetMonthKey) {
                this.monthState.setDate(new Date(task.date));
            }
            const rawSlot = String(task.prayerSlot || (task as any).timeSlot || '').toLowerCase().trim();
            const validSlot = (['fajr', 'dhuhr', 'asr', 'maghrib', 'isha'].includes(rawSlot)
                ? rawSlot
                : 'fajr') as Exclude<PrayerSlot, 'general'>;
            const createdTask = this.weeklyService.addTask(task.title, task.date, validSlot, task.priority);
            if (createdTask && typeof createdTask === 'object' && 'id' in createdTask) {
                lastCreatedTaskId = (createdTask as any).id;
            }
        }

        // 4. أحداث التقويم الشهري
        for (const event of data.monthlyEvents) {
            const monthKey = event.date.slice(0, 7);
            const dayNum = String(Number(event.date.slice(8, 10)));
            const localKey = `sakeena_month_events_${monthKey}`;
            const eventText = event.note ? `${event.title} (${event.note})` : event.title;

            let eventsMap: Record<string, string[]> = this.readLocal(localKey, {});
            if (user) {
                eventsMap = await this.readCloud(user.uid, `calendarEvents/${monthKey}`, eventsMap);
            }
            eventsMap[dayNum] = [...(eventsMap[dayNum] || []), eventText];
            await this.saveBoth(user?.uid, `calendarEvents/${monthKey}`, localKey, eventsMap);
        }

        // 5. الميزانية والمصاريف (فقط عند وجود مصروف أو تحديث فعلي)
        const hasValidBudgetUpdate =
            data.budgetUpdates &&
            (data.budgetUpdates.totalIncome != null || data.budgetUpdates.allocatedSavings != null);

        if (data.expenses.length > 0 || hasValidBudgetUpdate) {
            const monthKey = data.budgetUpdates?.monthKey || data.expenses[0]?.date.slice(0, 7) || currentMonthKey;
            const localKey = `sakeena_budget_${monthKey}`;

            let budgetData: MonthlyBudgetData = this.readLocal(localKey, {
                totalIncome: 0,
                allocatedSavings: 0,
                expenses: []
            });

            if (user) {
                budgetData = await this.readCloud(user.uid, `budgets/${monthKey}`, budgetData);
            }

            if (data.budgetUpdates?.totalIncome !== undefined && data.budgetUpdates.totalIncome !== null) {
                budgetData.totalIncome = data.budgetUpdates.totalIncome;
            }
            if (data.budgetUpdates?.allocatedSavings !== undefined && data.budgetUpdates.allocatedSavings !== null) {
                budgetData.allocatedSavings = data.budgetUpdates.allocatedSavings;
            }

            for (const exp of data.expenses) {
                const newExpense: ExpenseItem = {
                    id: crypto.randomUUID(),
                    title: exp.title,
                    amount: exp.amount,
                    category: exp.category,
                    date: exp.date,
                    monthKey
                };
                budgetData.expenses = [newExpense, ...(budgetData.expenses || [])];
            }

            await this.saveBoth(user?.uid, `budgets/${monthKey}`, localKey, budgetData);
        }

        // 6. الأهداف السنوية
        if (data.yearlyGoals?.length > 0) {
            const localKey = 'sakina_goals';
            const defaultCategories: GoalCategory[] = [
                { id: 'spiritual', title: 'الركن الروحي والعبادات', icon: '📿', color: '#2d5a3f', placeholder: '', goals: [] },
                { id: 'career', title: 'المسار المهني والمذاكرة', icon: '💻', color: '#1e3a8a', placeholder: '', goals: [] },
                { id: 'health', title: 'الصحة والنشاط البدني', icon: '💧', color: '#854d0e', placeholder: '', goals: [] },
                { id: 'family', title: 'البيت والأسرة', icon: '🌱', color: '#581c87', placeholder: '', goals: [] }
            ];

            let categories = this.readLocal<GoalCategory[]>(localKey, defaultCategories);
            if (user) {
                categories = await this.readCloud(user.uid, 'planner/yearlyGoals', categories);
            }

            for (const g of data.yearlyGoals) {
                categories = categories.map(cat =>
                    cat.id === g.categoryId
                        ? { ...cat, goals: [...cat.goals, { id: crypto.randomUUID(), text: g.text, completed: false }] }
                        : cat
                );
            }

            await this.saveBoth(user?.uid, 'planner/yearlyGoals', localKey, categories);
        }

        // 7. العادات والوزن
        if (data.habitActions?.length > 0) {
            const localKey = `monthly_planner_${currentMonthKey}`;
            const now = new Date();
            const daysInMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0).getDate();
            const todayIndex = now.getDate() - 1;

            let habitsData = this.readLocal<MonthlyGoalData>(localKey, {
                monthKey: currentMonthKey,
                pillars: { religious: [], healthFitness: [], learningCareer: [], personalMindset: [] },
                habits: [],
                review: { gainedSkills: '', achievements: '', uncompleted: '', obstacles: '', feelingsAndReflection: '' }
            });

            if (user) {
                habitsData = await this.readCloud(user.uid, `habits/${currentMonthKey}`, habitsData);
            }

            for (const hAct of data.habitActions) {
                if (hAct.actionType === 'add_habit' && hAct.habitName) {
                    habitsData.habits = [
                        ...(habitsData.habits || []),
                        {
                            id: crypto.randomUUID(),
                            name: hAct.habitName,
                            daysCompleted: Array(daysInMonth).fill(false)
                        }
                    ];
                } else if (hAct.actionType === 'check_today' && hAct.habitName) {
                    const query = this.normalizeArabic(hAct.habitName);
                    habitsData.habits = (habitsData.habits || []).map(h => {
                        const hNorm = this.normalizeArabic(h.name);
                        if (hNorm.includes(query) || query.includes(hNorm)) {
                            const updatedDays = [...h.daysCompleted];
                            updatedDays[todayIndex] = true;
                            return { ...h, daysCompleted: updatedDays };
                        }
                        return h;
                    });
                } else if (hAct.actionType === 'set_weight_start' && hAct.weightValue !== undefined && hAct.weightValue !== null) {
                    habitsData.weightStart = hAct.weightValue;
                } else if (hAct.actionType === 'set_weight_end' && hAct.weightValue !== undefined && hAct.weightValue !== null) {
                    habitsData.weightEnd = hAct.weightValue;
                }
            }

            await this.saveBoth(user?.uid, `habits/${currentMonthKey}`, localKey, habitsData);
        }

        // 8. تشغيل البومودورو وربطه بالمهمة العادية فقط (ممنوع المهام الأساسية)
        if (data.timerAction?.command) {
            if (data.timerAction.command === 'start') {
                if (data.timerAction.minutes && data.timerAction.minutes > 0) {
                    this.weeklyService.setDuration(data.timerAction.minutes);
                }

                const targetTitle = this.normalizeArabic((data.timerAction as any).linkedTaskTitle || '');
                let taskIdToBind: string | null = lastCreatedTaskId;

                if (!taskIdToBind && targetTitle) {
                    const existingTask = this.weeklyService.tasks().find(t => {
                        if (this.isProtectedCoreTask(t)) return false;
                        const tNorm = this.normalizeArabic(t.title);
                        return !t.completed && (tNorm.includes(targetTitle) || targetTitle.includes(tNorm));
                    });
                    if (existingTask) {
                        taskIdToBind = existingTask.id;
                    }
                }

                if (taskIdToBind) {
                    this.weeklyService.selectTaskForTimer(taskIdToBind);
                }
                this.weeklyService.startTimer();

            } else if (data.timerAction.command === 'pause') {
                this.weeklyService.pauseTimer();
            } else if (data.timerAction.command === 'reset') {
                this.weeklyService.resetTimer();
            }
        }
    }

    private normalizeArabic(text: string): string {
        return text
            .toLowerCase()
            .replace(/[أإآ]/g, 'ا')
            .replace(/ة/g, 'ه')
            .replace(/ى/g, 'ي')
            .replace(/[\u064B-\u065F]/g, '')
            .trim();
    }

    private readLocal<T>(key: string, fallback: T): T {
        try {
            const raw = localStorage.getItem(key);
            return raw ? (JSON.parse(raw) as T) : fallback;
        } catch {
            return fallback;
        }
    }

    private async readCloud<T>(uid: string, path: string, fallback: T): Promise<T> {
        try {
            const snap = await runInInjectionContext(this.injector, () =>
                getDoc(doc(this.firestore, `users/${uid}/${path}`))
            );
            if (snap.exists() && snap.data()?.['payload'] !== undefined) {
                return snap.data()['payload'] as T;
            }
        } catch (err) {
            console.error(`خطأ قراءة ${path}:`, err);
        }
        return fallback;
    }

    private async saveBoth<T>(uid: string | undefined, path: string, localKey: string, payload: T): Promise<void> {
        localStorage.setItem(localKey, JSON.stringify(payload));
        if (uid) {
            try {
                await runInInjectionContext(this.injector, () =>
                    setDoc(
                        doc(this.firestore, `users/${uid}/${path}`),
                        { payload, updatedAt: new Date().toISOString() },
                        { merge: true }
                    )
                );
            } catch (err) {
                console.error(`خطأ حفظ ${path}:`, err);
            }
        }
    }
}
```

---

> [!TIP]
> يمثل هذا الملف المرجع البرمجي والمعماري الشامل لكافة خدمات **سكينة** بنسبة 100%، ويمكن الاعتماد عليه بالكامل في الفهم الهندسي أو رفعه لـ **NotebookLM** لتحليل الأنماط البرمجية المتقدمة في Angular 20+.
