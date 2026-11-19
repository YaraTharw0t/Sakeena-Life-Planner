# 🌿 الدليل الشامل لجميع صفحات تطبيق سكينة (Sakeena Life Planner)
## Complete Pages Source Code & Technical Architecture Guide

يحتوي هذا الملف على **الأكواد البرمجية الكاملة بنسبة 100% (TypeScript + HTML + CSS) وبدون أي اختصار أو اقتطاع** لجميع صفحات وتطبيقات **سكينة (Sakeena Life Planner)** المبني بإطار العمل **Angular 19+**، مع شرح معماري وتحليلي تفصيلي باللغة العربية لكل صفحة يشمل دورة حياة البيانات، الـ Signals التفاعلية، والتكامل مع الخدمات والتخزين المحلي والاستجابة للهواتف المحمولة.

---

## 📑 فهرس المحتويات
1. [نظرة عامة على معمارية الصفحات والتوجيه (Routing)](#-نظرة-عامة-على-معمارية-الصفحات-والتوجيه)
2. [مخطط الصفحات والمكونات (Pages Hierarchy Diagram)](#-مخطط-الصفحات-والمكونات)
3. [الصفحة 1: صفحة الغلاف والترحيب والمصادقة (CoverPage)](#1-صفحة-الغلاف-والترحيب-والمصادقة-coverpage)
4. [الصفحة 2: أهداف السنة والأركان الأربعة (Goals)](#2-صفحة-أهداف-السنة-والأركان-الأربعة-goals)
5. [الصفحة 3: لوحة الرؤية البصرية (Vision Board)](#3-صفحة-لوحة-الرؤية-البصرية-vision-board)
6. [الصفحة 4: نظرة العام والتقويم السنوي (YearView)](#4-صفحة-نظرة-العام-والتقويم-السنوي-yearview)
7. [الصفحة 5: خطة الشهر والتقويم التفاعلي (MonthPlan)](#5-صفحة-خطة-الشهر-والتقويم-التفاعلي-monthplan)
8. [الصفحة 6: متتبع العادات ومراجعة الشهر (Habits)](#6-صفحة-متتبع-العادات-ومراجعة-الشهر-habits)
9. [الصفحة 7: الميزانية والمصروفات الذكية (Budgets)](#7-صفحة-الميزانية-والمصروفات-الذكية-budgets)
10. [الصفحة 8: المخطط الأسبوعي ومؤقت البومودورو والصوت (WeeklyPlanner)](#8-صفحة-المخطط-الأسبوعي-ومؤقت-البومودورو-والصوت-weeklyplanner)
11. [جدول المقارنة وحالة الـ Signals والتخزين لكل صفحة](#-جدول-المقارنة-وحالة-الـ-signals-والتخزين-لكل-صفحة)

---

## 🏛 نظرة عامة على معمارية الصفحات والتوجيه

تم بناء جميع صفحات تطبيق سكينة كـ **Standalone Components** تتبع معايير Angular 19+:
1. **Zero NgModule Overhead:** لا حاجة لملفات Modules، كل صفحة تعلن عن مستلزماتها مباشرة عبر مصفوفة `imports: [CommonModule, FormsModule, ...]`.
2. **Signal-driven Reactivity:** التفاعل اللحظي مع تغييرات المستخدم عبر `signal` و `computed` و `effect` بدلاً من المتغيرات الكلاسيكية، مما يضمن أقصى سرعة عرض وأقل استهلاك للمعالج.
3. **Single Source of Truth:** ترتبط الصفحات ذات الطابع الشهري (`MonthPlan`, `WeeklyPlanner`, `Habits`, `Budgets`) بخدمة `MonthStateService` المركزية، بحيث يتغير محتوى كل الصفحات لحظياً عند تغيير الشهر المختار.
4. **Responsive Mobile-First Ready:** تصميم الواجهات يدعم بنسبة 100% الشاشات العريضة للحواسيب والشاشات الصغيرة للهواتف تمهيداً لتحويل التطبيق إلى تطبيق هاتف هجين (Capacitor / PWA).

---

## 📊 مخطط الصفحات والمكونات

```mermaid
flowchart TD
    AppRoot["App Component<br/>(Router Outlet + Navbar + Responsive Bottom Nav)"]
    
    AppRoot --> P1["1. CoverPage<br/>(/)"]
    AppRoot --> P2["2. Goals<br/>(/goals)"]
    AppRoot --> P3["3. Vision<br/>(/vision)"]
    AppRoot --> P4["4. YearView<br/>(/year-view)"]
    AppRoot --> P5["5. MonthPlan<br/>(/month-plan)"]
    AppRoot --> P6["6. Habits<br/>(/habits)"]
    AppRoot --> P7["7. Budgets<br/>(/budgets)"]
    AppRoot --> P8["8. WeeklyPlanner<br/>(/weekly-planner)"]

    P1 -->|حفظ الاسم والنية| UserSvc["PlannerUser & AuthService"]
    P2 -->|قراءة الاسم والنية| UserSvc
    P5 <-->|مزامنة الشهر المختار| MonthSvc["MonthStateService"]
    P6 <-->|مزامنة الشهر المختار| MonthSvc
    P7 <-->|مزامنة الشهر المختار| MonthSvc
    P8 <-->|مزامنة الشهر المختار| MonthSvc
    P8 <-->|مؤقت البومودورو والصوت| WeekSvc["WeeklyPlannerService"]
```

---

## 1. صفحة الغلاف والترحيب والمصادقة (`CoverPage`)
- **المسار في التطبيق:** `/` (الصفحة الافتراضية)
- **مجلد الملفات:** `src/app/pages/cover-page/`
- **المسؤولية:** بوابة الدخول لتطبيق سكينة، ترحيب بالمستخدمة، إدخال اسمها وشعارها ونية عامها، حساب وعرض التاريخ الهجري والميلادي الحالي بدقة، وتسجيل الدخول بحساب Google أو Apple مع المزامنة السحابية.

### أ. كود الـ TypeScript الكامل (`cover-page.ts`)

```typescript
import { Component, inject, effect } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { PlannerUser } from '../../Services/planner-user.service';
import { AuthService } from '../../Services/auth.service'; // تأكدي من مسار الملف عندك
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

### ب. كود الـ HTML الكامل (`cover-page.html`)

```html
<section>
    <div class="container">
        <div class="about">

            <img src="/LOGO.png" alt="Sakeena Logo">
            <h1>Sakeena | سكينة</h1>
            <p> أجندة الحياه الشاملة والمتوازنة بين اركان الروح و العقل و الجسد والبيت </p>
            <span> عام {{currentDateText}}</span>

            <div class="card">
                <!-- From Uiverse.io by ercnersoy -->
                <label for="name" class="text-right">صاحبة هذه الاجندة المباركة </label>
                <input type="text" id="name" name="username" class="input" dir="rtl" [(ngModel)]="username"
                    placeholder="اكتبي اسمك الكريم هنا......... ">
                <label for="vision" class="text-right">شعار ونية هذا العام </label>
                <input type="text" id="vision" name="intention" class="input" dir="rtl" [(ngModel)]="intention"
                    placeholder="عام السعي الهادئ والاثر  ....">
            </div>

            <a style="cursor: pointer;" (click)="openPlanner()">افتحي الأجندة📖➔</a>

            <!-- شريط المزامنة السحابية في الأسفل -->
            <div class="auth-box" dir="rtl">
                @if (authService.currentUser(); as user) {
                <div class="user-badge">
                    @if (user.photoURL) {
                    <img [src]="user.photoURL" [alt]="user.displayName" class="user-avatar">
                    }
                    <div class="user-status">متصلة بحساب: <strong>{{ user.displayName }}</strong></div>
                    <button type="button" class="logout-btn" (click)="authService.logout()">خروج</button>
                </div>
                } @else {
                <p class="auth-hint">احفظي أجندتك على السحابة لتصلي إليها من أي جهاز:</p>
                <div class="auth-buttons">
                    <button type="button" class="auth-btn google-btn" [disabled]="authService.isLoading()"
                        (click)="signInWithGoogle()">
                        <svg width="18" height="18" viewBox="0 0 24 24">
                            <path fill="#4285F4"
                                d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17z" />
                            <path fill="#34A853"
                                d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24z" />
                            <path fill="#FBBC05"
                                d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14z" />
                            <path fill="#EA4335"
                                d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96z" />
                        </svg>
                        <div class="btn-label">المتابعة بحساب Google</div>
                    </button>

                    <button type="button" class="auth-btn apple-btn" [disabled]="authService.isLoading()"
                        (click)="signInWithApple()">
                        <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
                            <path
                                d="M17.05 20.28c-.98.95-2.05.8-3.08.35-1.09-.46-2.09-.48-3.24 0-1.44.62-2.2.44-3.06-.35C2.79 15.25 3.51 7.59 9.05 7.31c1.35.07 2.29.74 3.08.8 1.18-.24 2.31-.93 3.57-.84 1.51.12 2.65.72 3.4 1.8-3.12 1.87-2.38 5.98.48 7.13-.57 1.5-1.31 2.99-2.54 4.09l.01-.01zM12.03 7.25c-.15-2.23 1.66-4.07 3.74-4.25.29 2.58-2.34 4.5-3.74 4.25z" />
                        </svg>
                        <div class="btn-label">Apple</div>
                    </button>
                </div>
                }
            </div>

        </div>
    </div>
</section>
```

### ج. كود الـ CSS الكامل (`cover-page.css`)

```css
section {
    background-color: white;
    min-height: 100vh;
    padding: 30px 0;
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
    padding-bottom: 24px;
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
    gap: 22px;
    position: relative;
    padding-bottom: 28px;
}

.about::before {
    content: "";
    position: absolute;
    top: 12px;
    right: 12px;
    bottom: 6px;
    left: 12px;
    border: 1.5px dashed rgba(255, 255, 255, 0.25);
    border-radius: 12px;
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

/* ========================================================
   بطاقة البيانات (Name & Intention Card)
   ======================================================== */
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
    color: white;
    font-weight: bold;
    border: 1px solid #B6873D;
    background-color: #B6873D;
    padding: 10px;
    border-radius: 10px;
    margin-bottom: 4px;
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
   تنسيق شريط تسجيل الدخول السحابي في الأسفل (Google & Apple Auth)
   ======================================================== */
.auth-box {
    width: 50%;
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 10px;
    padding: 12px 16px;
    margin-top: 4px;
    border-radius: 12px;
    border-top: 1px solid rgba(255, 255, 255, 0.15);
    background-color: rgba(255, 255, 255, 0.04);
}

.container p.auth-hint {
    font-size: 0.82rem;
    font-weight: 500;
    color: rgba(255, 255, 255, 0.82);
    margin: 0;
    text-align: center;
}

.auth-buttons {
    display: flex;
    gap: 10px;
    flex-wrap: wrap;
    justify-content: center;
    width: 100%;
}

.auth-btn {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: 8px;
    padding: 8px 15px;
    border-radius: 10px;
    border: 1px solid rgba(255, 255, 255, 0.25);
    background-color: #ffffff;
    color: #2C4D35;
    font-family: inherit;
    font-size: 0.84rem;
    font-weight: bold;
    cursor: pointer;
    transition: all 0.25s ease;
    box-shadow: 0 3px 10px rgba(0, 0, 0, 0.15);
}

.auth-btn:hover:not(:disabled) {
    transform: translateY(-2px);
    box-shadow: 0 6px 16px rgba(0, 0, 0, 0.25);
}

.auth-btn:disabled {
    opacity: 0.6;
    cursor: not-allowed;
}

.apple-btn {
    background-color: #161616;
    color: #ffffff;
    border-color: rgba(255, 255, 255, 0.2);
}

.user-badge {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 10px;
    width: 100%;
    padding: 6px 12px;
    border-radius: 10px;
    background-color: rgba(255, 255, 255, 0.1);
    color: #ffffff;
    font-size: 0.86rem;
}

.container div img.user-avatar {
    width: 30px !important;
    height: 30px !important;
    margin-top: 0 !important;
    border-radius: 50%;
    object-fit: cover;
    border: 1.5px solid #B6873D;
}

.user-status {
    flex: 1;
    text-align: right;
    color: #ffffff;
    font-size: 0.84rem;
}

.user-status strong {
    color: #f3d098;
}

.logout-btn {
    background-color: rgba(220, 53, 69, 0.2);
    border: 1px solid rgba(255, 120, 120, 0.45);
    color: #ffd6d6;
    border-radius: 8px;
    padding: 4px 10px;
    font-family: inherit;
    font-size: 0.8rem;
    font-weight: bold;
    cursor: pointer;
    transition: all 0.2s ease;
}

.logout-btn:hover {
    background-color: rgba(220, 53, 69, 0.45);
    color: #ffffff;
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
        padding-bottom: 16px;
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
        margin-bottom: 8px;
        min-height: 44px;
        align-items: center;
    }

    .auth-box {
        width: 90%;
        padding: 12px;
    }

    .auth-btn {
        width: 100%;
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

    .auth-box {
        width: 96%;
    }
}
```

### د. الشرح المعماري والتقني لـ `CoverPage`
1. **توليد التاريخ الهجري بتقويم أم القرى:** تستخدم الدالة `formatCurrentDate()` واجهة `Intl.DateTimeFormat` الرسمية مع التكويد `'ar-SA-u-ca-islamic-umalqura'` لاستخراج السنة الهجرية بدقة متناهية دون الحاجة لمكتبات أطراف ثالثة.
2. **التكامل مع `AuthService` و `PlannerUser`:** عند تسجيل الدخول عبر Google أو Apple، يستمع الـ `effect` لتغير `authService.currentUser()` ويقوم تلقائياً بتعبئة اسم المستخدمة في حقل الإدخال إذا كان فارغاً.
3. **التوجيه (Routing):** عند ضغط "افتحي الأجندة"، يتم استدعاء `userService.saveUserData()` لمزامنة الاسم والنية محلياً وسحابياً، وحذف مفتاح `sakeena_welcome_shown` لضمان ظهور مودال الترحيب في صفحة الأهداف، ثم التوجيه لـ `/goals`.

---

## 2. صفحة أهداف السنة والأركان الأربعة (`Goals`)
- **المسار في التطبيق:** `/goals`
- **مجلد الملفات:** `src/app/pages/goals/`
- **المسؤولية:** تحديد ومتابعة الأهداف السنوية المقسمة على 4 أركان للحياة (الروحي والعبادات، المهني والمذاكرة، الصحة والنشاط، البيت والأسرة)، مع نافذة ترحيبية ملهمة ومودال لإضافة الأهداف.

### أ. كود الـ TypeScript الكامل (`goals.ts`)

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

### ب. كود الـ HTML الكامل (`goals.html`)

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

### ج. كود الـ CSS الكامل (`goals.css`)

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

### د. الشرح المعماري والتقني لـ `Goals`
1. **الأركان الأربعة كـ Signal متكامل (`categories`):** تمثل نموذج الأركان الأساسية (`GoalCategory[]`) التي تحتوي على قائمة أهداف مصفوفية قابلة للإضافة والإلغاء والإنجاز (`completed`).
2. **أنيميشن دوران الإضاءة بـ CSS `@property`:** تستخدم الكروت كلاس `.glow-card` مع `@property --angle` و `conic-gradient` للدوران الضوئي الهادئ بنكهة لون السكينة الأخضر الزمردي (`#059669`).
3. **حماية التخزين المحلي:** يتم الحفظ التلقائي في `localStorage` تحت مفتاح `sakina_goals`، مع استرجاعه فورياً في دالة `ngOnInit()`.

---

## 3. صفحة لوحة الرؤية البصرية (`Vision Board`)
- **المسار في التطبيق:** `/vision`
- **مجلد الملفات:** `src/app/pages/vision/`
- **المسؤولية:** تمكين المستخدمة من رفع وتثبيت صور تمثل أهدافها البصرية والتخيلية لعامها، مع ضغط الصور تلقائياً عبر HTML5 Canvas لحماية ذاكرة التخزين المحلي من الامتلاء.

### أ. كود الـ TypeScript الكامل (`vision.ts`)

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

### ب. كود الـ HTML الكامل (`vision.html`)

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

### ج. كود الـ CSS الكامل (`vision.css`)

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

### د. الشرح المعماري والتقني لـ `Vision`
1. **محرك ضغط الصور المدمج (In-Memory Canvas Compression):** تتضمن الدالة `onFileSelected` خوارزمية تصغير تحسب النسبة الباعية (Aspect Ratio) وتحدد الحد الأقصى للأبعاد بـ `maxDim = 600px`، ثم تستخرج الـ Base64 عبر `canvas.toDataURL('image/jpeg', 0.6)`. هذا يقلص حجم الصورة من 4 ميجابايت إلى أقل من 60 كيلوبايت، مما يحمي المتصفح من امتلاء الـ 5MB المخصصة لـ LocalStorage.
2. **عزل الأحداث (Event Isolation):** استخدام `$event.stopPropagation()` عند النقر داخل مربع المودال يمنع إغلاقه بالخطأ مع توفير ميزة الإغلاق السلس عند النقر على الخلفية الضبابية (`backdrop-blur-sm`).

---

## 4. صفحة نظرة العام والتقويم السنوي (`YearView`)
- **المسار في التطبيق:** `/year-view`
- **مجلد الملفات:** `src/app/pages/year-view/`
- **المسؤولية:** عرض تقويم سنوي شامل مكون من 12 شهراً مع شريط تنقل موحد مستوحى من هوية سكينة، مع تمييز اليوم الحالي والشهر الحالي والشهور الماضية والقادمة.

### أ. كود الـ TypeScript الكامل (`year-view.ts`)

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

### ب. كود الـ HTML الكامل (`year-view.html`)

```html
<div class="p-6 max-w-5xl mx-auto space-y-6 text-stone-800 ">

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
                class="current-year-reset-btn" title="الرجوع للعام الحالي">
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

### ج. كود الـ CSS الكامل (`year-view.css`)

```css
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

### د. الشرح المعماري والتقني لـ `YearView`
1. **خوارزمية محاذاة أيام الأسبوع العربية:** في العالم العربي يبدأ الأسبوع بيوم السبت، لذا تحسب المعادلة `startDayOffset = (firstDayIndex + 1) % 7` لضبط فراغات البداية بدقة حتى يسقط رقم 1 في عمود السبت أو اليوم الفعلي.
2. **تصميم شريط التحكم الموحد:** تم توحيد كبسولة التحكم في السنة (`.year-selector`) مع أزرار Chevrons نظيفة بدون أي إيموجيز زرقاء، مع إضافة زر ذكي "العام الحالي" يظهر شرطياً عند الابتعاد عن سنة النظام.


---

## 5. صفحة خطة الشهر والتقويم التفاعلي (`MonthPlan`)
- **المسار في التطبيق:** `/month-plan`
- **مجلد الملفات:** `src/app/pages/month-plan/`
- **المسؤولية:** عرض تقويم شهري تفاعلي متقدم مرتبط مباشرة بـ `MonthStateService`، وتوليد شبكة الأيام باستخدام `computed` signal، مع تمكين تسجيل المواعيد والملاحظات لكل يوم بنقرة واحدة داخل مودال فوري وحفظها محلياً.

### أ. كود الـ TypeScript الكامل (`month-plan.ts`)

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

### ب. كود الـ HTML الكامل (`month-plan.html`)

```html
<div class="calendar-container max-w-5xl">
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

### ج. كود الـ CSS الكامل (`month-plan.css`)

```css
.calendar-container {
    padding: 24px;
    direction: rtl;
    font-family: inherit;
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

### د. الشرح المعماري والتقني لـ `MonthPlan`
1. **التوليد التفاعلي بـ `computed`:** يتم توليد مصفوفة الأيام `calendarDays` عبر `computed(() => this.generateCalendar(this.monthService.currentDate()))`، مما يعني أن التقويم يُعاد حسابه ورسمه تلقائياً دون أي كود إضافي بمجرد ضغط زر التنقل بين الشهور.
2. **تمييز اليوم الحالي بأنيميشن النبض (`todayGlow`):** يحصل كارت اليوم الحالي على كلاس `.today` الذي يشغل أنيميشن متوهج يعطي المستخدمة انطباعاً راقياً بمكانها الزمني في الشهر.

---

## 6. صفحة متتبع العادات ومراجعة الشهر (`Habits`)
- **المسار في التطبيق:** `/habits`
- **مجلد الملفات:** `src/app/pages/habits/`
- **المسؤولية:** الصفحة الأكثر تفصيلاً لإدارة العادات والتقييم الشهري؛ تحتوي على متابع الوزن، شبكة الأركان الأربعة الشهرية، جدول متابعة العادات اليومي على مدار 30/31 يوماً، واستمارة المراجعة النفسية والشخصية للشهر.

### أ. كود الـ TypeScript الكامل (`habits.ts`)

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

### ب. كود الـ HTML الكامل (`habits.html`)

```html
<div class="monthly-goals-wrapper max-w-5xl" dir="rtl">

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

### ج. كود الـ CSS الكامل (`habits.css`)

```css
.monthly-goals-wrapper {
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

### د. الشرح المعماري والتقني لـ `Habits`
1. **عزل البيانات شهرياً والتزامن التلقائي (`loadMonthData`):** تخزن البيانات تحت المفتاح `monthly_planner_{YYYY-MM}`. عند تغيير الشهر في الـ Header، يستشعر الـ `effect` التغيير ويقوم بقراءة البيانات أو تهيئة شهر جديد فارغ.
2. **العمود الثابت في جدول العادات للموبايل (`position: sticky`):** لحل مشكلة قراءة العادات على شاشات الموبايل الضيقة أثناء التمرير الأفقي عبر 30 يوماً، تم ضبط عمود اسم العادة `.habit-name-col` و `.habit-name-cell` بخاصية `position: sticky; right: 0; z-index: 2`، بحيث يظل اسم العادة ظاهراً وثابتاً في اليمين بينما تمرر المستخدمة الأيام بحرية.
3. **أنيميشن البوردر الملكي المتدفق (`sakeenaBorder`):** يعتمد على تدرج متعدد الألوان بنمط `background-clip: padding-box, border-box` ليمنح بطاقات الصفحة إطاراً ذهبياً زيتياً متحركاً يضفي سكينة وجمالاً على الواجهة.

---

## 7. صفحة الميزانية والمصروفات الذكية (`Budgets`)
- **المسار في التطبيق:** `/budgets`
- **مجلد الملفات:** `src/app/pages/budgets/`
- **المسؤولية:** إدارة الدخل والمصروفات الشهرية مع تقسيم ذكي (ضروريات Needs، رفاهيات Wants، وتحويش Savings)، وحساب المتبقي للصرف والتحذير التلقائي عند العجز المالي.

### أ. كود الـ TypeScript الكامل (`budgets.ts`)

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

### ب. كود الـ HTML الكامل (`budgets.html`)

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

### ج. كود الـ CSS الكامل (`budgets.css`)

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

### د. الشرح المعماري والتقني لـ `Budgets`
1. **هندسة الـ Computed Signals في الحسابات المالية:**
   - `totalSpent`: يجمع قيم جميع المصروفات للمصروفات المسجلة.
   - `remainingBalance`: يحسب المعادلة:
     $$\text{Remaining} = \text{TotalIncome} - \text{AllocatedSavings} - \text{TotalSpent}$$
   - في حال كان المتبقي سالباً، يتم تفعيل كلاس `.negative` لإبراز الرقم باللون الأحمر الفاتح فورياً دون الحاجة لكتابة كود مراقبة يدوي.
2. **نبض لمبة التصنيف (`lampGlow`):** كل بادج تصنيف (ضروريات، رفاهيات، تحويش) يمتلك لمبة صغيرة مضيئة تنبض بموجات دائرية عبر الـ CSS Keyframes لتمييز نوع المصروف بصرياً.

---

## 8. صفحة المخطط الأسبوعي ومؤقت البومودورو والصوت (`WeeklyPlanner`)
- **المسار في التطبيق:** `/weekly-planner`
- **مجلد الملفات:** `src/app/pages/weekly-planner/`
- **المسؤولية:** القلب النابض للإنتاجية والسكينة في التطبيق؛ يجمع بين تقسيم أيام الأسبوع، إدارة المهام الموزعة على مواقيت الصلاة الخمسة، مؤقت البومودورو الدائري التفاعلي القابل للطي، وتشغيل أصوات التركيز الهادئة (صوت المطر والضوضاء البنية) ورنين الأجراس عبر Web Audio API.

### أ. كود الـ TypeScript الكامل (`weekly-planner.ts`)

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

### ب. كود الـ HTML الكامل (`weekly-planner.html`)

```html
<div class="max-w-5xl mx-auto p-4 md:p-6 space-y-6 text-stone-800" dir="rtl">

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
            <div
                class="pomodoro-circle-wrapper relative w-64 h-64 sm:w-72 sm:h-72 flex items-center justify-center my-2 max-w-full">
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
                                            {{ task.priority === 'high' ? '🔴 عالية' : task.priority === 'medium' ? '🟡 متوسطة' : '🟢 عادية' }}
                                        </span>
                                        @if (task.pomodoroSessionsCompleted > 0) {
                                        <span class="text-emerald-700 font-medium">⏱ {{ task.pomodoroSessionsCompleted }} جلسة</span>
                                        }
                                        @if (task.alarm.type !== 'none') {
                                        <span class="text-amber-700">
                                            {{ task.alarm.type === 'persistent_alarm' ? '⏰' : '🔔' }} {{ task.alarm.time }}
                                        </span>
                                        }
                                    </div>
                                    }
                                </div>
                            </div>

                            <div class="flex items-center gap-1.5 shrink-0">
                                @if (!task.completed && !task.isCoreHabit) {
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

### ج. كود الـ CSS الكامل (`weekly-planner.css`)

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

### د. الشرح المعماري والتقني لـ `WeeklyPlanner`
1. **الارتباط الوثيق بـ `WeeklyPlannerService`:**
   - يفصل المكون منطق التشغيل والعد التنازلي وتوليد الأصوات داخل السيرفيس، بينما يتفرغ المكون لعرض حالة التايمر وفتح وقفل المودال.
   - عند الضغط على "ابدأ" بجوار أي مهمة مخصصة في نافذة اليوم، يتم استدعاء `planner.selectTaskForTimer(task.id)` لربط المهمة بالمؤقت وبدء جلسة تركيز فورية.
2. **تقسيم أسابيع الشهر ديناميكياً (`monthWeeks`):** خوارزمية ذكية تقسم أيام الشهر إلى مجموعات أسابيع (`الأسبوع 1`, `الأسبوع 2`, إلخ)، وتحدد تلقائياً رقم الأسبوع الحالي وفقاً لتاريخ اليوم الفعلي.
3. **تصميم التايمر القابل للطي (Collapsible Bar):**
   - في الوضع المطوي، يشغل التايمر شريطاً علوياً أنيقاً بارتفاع قليل يظهر الوقت وزر البدء/الإيقاف ونوع صوت المطر.
   - في الوضع الموسع، تظهر الدائرة الكبيرة مع خيارات مدد التركيز والاستراحة، مما يعطي أقصى راحة بصرية على الشاشات الصغيرة والكبيرة.

---

## 📋 جدول المقارنة وحالة الـ Signals والتخزين لكل صفحة

| الصفحة | المسار (Route) | الخدمات المرتبطة | التخزين المحلي (LocalStorage) | ميزات حصرية |
| :--- | :--- | :--- | :--- | :--- |
| **`CoverPage`** | `/` | `PlannerUser`<br/>`AuthService` | `sakeena_user_name`<br/>`sakeena_user_intention` | حساب التاريخ الهجري بدقة، تسجيل الدخول بـ Google و Apple |
| **`Goals`** | `/goals` | `PlannerUser` | `sakina_goals`<br/>`sakeena_welcome_shown` | نافذة ترحيبية ملهمة، كروت مضيئة بـ CSS `@property` |
| **`Vision`** | `/vision` | - | `sakeena_vision_board` | ضغط الصور التلقائي بـ Canvas قبل الحفظ |
| **`YearView`** | `/year-view` | - | - | عرض 12 شهراً، كبسولة السنة الموحدة بدون إيموجي |
| **`MonthPlan`** | `/month-plan` | `MonthStateService` | `events_{YYYY}_{MM}_{DD}` | توليد التقويم بـ `computed`، أنيميشن نبض اليوم الحالي |
| **`Habits`** | `/habits` | `MonthStateService` | `monthly_planner_{YYYY-MM}` | تثبيت اسم العادة أثناء التمرير في الموبايل (`sticky`) |
| **`Budgets`** | `/budgets` | `MonthStateService` | `sakeena_budget_months_data` | حساب المتبقي التلقائي، لمبة النبض لتصنيفات المصاريف |
| **`WeeklyPlanner`** | `/weekly-planner` | `WeeklyPlannerService`<br/>`MonthStateService` | `sakeena_planner_v2_{YYYY-MM}` | مؤقت بومودورو قابل للطي، أصوات مطر وجرس رياضية، مواقيت الصلاة |

---

> [!NOTE]
> تم توثيق وتجميع كافة أكواد الصفحات الثمانية أعلاه بنسبة 100% لتكون مرجعاً شاملاً للمطورين، أو لرفعها لـ **NotebookLM** أو استعراض بنية المشروع بالكامل.
