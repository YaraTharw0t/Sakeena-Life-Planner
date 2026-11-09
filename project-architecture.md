# معمارية مشروع سكينة (Sakeena Life Planner Architecture)
> **دليل شامل للبنية البرمجية، الـ Signals، وإدارة دورة حياة البيانات**  
> مصمم ومجهز للفهرسة والتحليل بواسطة **NotebookLM**

---

## فهرس المحتويات (Table of Contents)
1. [نظرة عامة على التطبيق والمعمارية الأساسية (Architecture Overview)](#1-نظرة-عامة-على-التطبيق-والمعمارية-الأساسية)
2. [الخدمات المشتركة وإدارة الحالة العامة (Shared Services & Global State)](#2-الخدمات-المشتركة-وإدارة-الحالة-العامة)
   - `PlannerUser` Service (`planner-user.ts`)
3. [مكون شريط التنقل العلوي (Navbar Component)](#3-مكون-شريط-التنقل-العلوي-navbar-component)
   - `navbar.ts` | `navbar.html` | `navbar.css`
4. [مكون القائمة الجانبية (Sidebar Component)](#4-مكون-القائمة-الجانبية-sidebar-component)
   - `sidebar.ts` | `sidebar.html` | `sidebar.css`
5. [صفحة الغلاف والهوية (Cover Page)](#5-صفحة-الغلاف-والهوية-cover-page)
   - `cover-page.ts` | `cover-page.html` | `cover-page.css`
6. [صفحة أهداف السنة (Goals Page)](#6-صفحة-أهداف-السنة-goals-page)
   - `goals-interface.ts` | `goals.ts` | `goals.html` | `goals.css`
7. [صفحة لوحة الرؤية البصرية (Vision Board Page)](#7-صفحة-لوحة-الرؤية-البصرية-vision-board-page)
   - `vision-interface.ts` | `vision.ts` | `vision.html` | `vision.css`
8. [صفحة نظرة العام التقويمية (Year View Page)](#8-صفحة-نظرة-العام-التقويمية-year-view-page)
   - `year-month-interface.ts` | `year-view.ts` | `year-view.html` | `year-view.css`
9. [مخطط تدفق البيانات العام ومصفوفة الـ Signals (Global Data Flow & Signal Matrix)](#9-مخطط-تدفق-البيانات-العام-ومصفوفة-الـ-signals)

---

## 1. نظرة عامة على التطبيق والمعمارية الأساسية

### طبيعة المشروع
**Sakeena Life Planner** (أجندة سكينة للحياة) هو تطبيق ويب حديث مبني باستخدام **Angular 19+**، يهدف إلى مساعدة المستخدمة في تنظيم مختلف جوانب حياتها (الروحي، المهني/الدراسي، الصحي، والأسري)، مع تتبع الأهداف، الرؤية السنوية، والتقويم.

### الأنماط المعمارية المعتمدة (Architectural Patterns)
1. **Standalone Components**: جميع المكونات قائمة بذاتها دون الحاجة لـ `NgModule` كلاسيكي.
2. **Modern Control Flow**: استخدام صيغ التحكم الحديثة في القوالب (`@if`, `@for`, `@else`).
3. **Reactive State via Angular Signals**: الاعتماد على الـ Signals (`signal<T>`, `toSignal()`) كمحرك أساسي للفاعلية التفاعلية (Reactivity) بدلاً من الـ Zone.js التقليدي أو المراقبة اليدوية.
4. **Local Persistence (Offline-First Strategy)**: الاعتماد على `localStorage` لتخزين واسترجاع بيانات المستخدمة والأهداف والصور تلقائياً دون الحاجة إلى خادم خلفي (Backend-less Client Architecture).
5. **Dependency Injection عبر `inject()`**: التخلي عن حقن التبعيات في الـ `constructor` واستخدام دالة `inject()` الموصى بها في إصدارات Angular الحديثة.

```mermaid
graph TD
    App[App Component Root] --> Nav[Navbar Component]
    App --> Side[Sidebar Component]
    App --> Outlet[Router Outlet]

    subgraph Pages [Pages Routing]
        Outlet --> Cover[Cover Page]
        Outlet --> Goals[Goals Page]
        Outlet --> Vision[Vision Page]
        Outlet --> Year[Year View Page]
        Outlet --> Other[Month / Habits / Budgets / Weekly]
    end

    subgraph CoreService [Central State Service]
        Service[PlannerUser Service]
        SignalName[(Signal: userName)]
        SignalIntention[(Signal: userIntention)]
        Service --> SignalName
        Service --> SignalIntention
    end

    Cover -.->|Updates Profile| Service
    Service -.->|Reactively Pushes| Nav
    Service -.->|Reactively Pushes| Goals
    Service <-->|Syncs with| LS[(Browser LocalStorage)]
```

---

## 2. الخدمات المشتركة وإدارة الحالة العامة

### ملف الخدمة: `src/app/Services/planner-user.ts`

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
    // trim حذف المسافات من البداية والنهايه
    const trimmedIntention = intention.trim();

    this.userName.set(trimmedName);
    this.userIntention.set(trimmedIntention);

    localStorage.setItem('sakeena_user_name', trimmedName);
    localStorage.setItem('sakeena_user_intention', trimmedIntention);
  }
}
```

### الشرح المعماري التفصيلي (Architecture Breakdown)
* **المسؤولية (Single Responsibility)**: تُعتبر خدمة `PlannerUser` هي **المصدر الوحيد للحقيقة (Single Source of Truth)** لكل ما يخص هوية المستخدمة الحالية (الاسم والشعار/النية العامة للسنة).
* **النطاق والوفرة (Scope & Availability)**: الخدمة مسجلة كـ `providedIn: 'root'`، ما يجعلها **Singleton Instance** مشتركة عبر كل المكونات طوال جلسة العمل.

### الـ Signals ودورها التفاعلي (Angular Signals Role)
* **`userName` و `userIntention`**: تم تعريفهما كـ `signal<string>`، ويتم تهيئتهما فور إنشاء الخدمة من خلال قراءة القيم المخزنة محلياً في الـ `localStorage` عبر المتغيرين الخاصين `initialName` و `initialIntention`.
* **التحديث اللحظي الفوري**: عند استدعاء دالة `saveUserData()`، تُستدعى ميثود `.set()` الخاصة بالـ Signals. هذا الإجراء يُحدّث كل شجرة المكونات المعتمدة على هذه الإشارة (مثل شريط الـ Navbar ونافذة الترحيب في الـ Goals) فوراً دون الحاجة لـ Event Emitter أو RxJS Subject معقد.

### دورة حياة البيانات (Data Lifecycle)
1. **الولادة والتهيئة (Initialization)**:
   - عند تحميل التطبيق لأول مرة، يُنشئ Angular نسخة الـ Service.
   - تبحث الخدمة في الـ `localStorage` عن المفاتيح `sakeena_user_name` و `sakeena_user_intention`.
   - إذا وجدت قيمة، تأخذها الإشارات كقيمة مبدئية، وإلا تبدأ بسلسلة نصية فارغة `''`.
2. **التعديل والإطلاق (Mutation & Propagation)**:
   - المستخدمة تدخل اسمها ونيتها في صفحة الغلاف `CoverPage` وتضغط زر الحفظ.
   - يتم تمرير النصوص لدالة `saveUserData(name, intention)`.
   - يتم تنظيف النصوص باستخدام `.trim()` لإزالة المسافات الزائدة.
   - تُحدَّث الـ Signals عبر `this.userName.set(...)` و `this.userIntention.set(...)`.
3. **الاستقرار والتخزين (Persistence)**:
   - تُحفظ القيم في الـ `localStorage` فوراً لضمان بقائها حتى لو تم إغلاق المتصفح أو عمل Refresh.

---

## 3. مكون شريط التنقل العلوي (Navbar Component)

### الملفات المصدرية:

#### أ. المتحكم: `src/app/Components/navbar/navbar.ts`
```typescript
import { Component, inject, OnInit, signal } from '@angular/core';
import { PlannerUser } from '../../Services/planner-user';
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
  ngOnInit(): void {
    this.formatCurrentDate();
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
}
```

#### ب. القالب: `src/app/Components/navbar/navbar.html`
```html
<!-- From Uiverse.io by mymiamo -->
<div class="menu sticky top-0 z-50 bg-[#2C4D35] w-full shadow-md">
    <ul>
        <li class="flex items-center gap-2 ">
            <img src="/LOGO.png" alt="">
            <p class="capitalize"> sakeena life planner</p>
        </li>
        @if (!isCoverPage() && userName()) {
        <!-- الكبسولة مع تفعيل اتجاه RTL -->
        <div dir="rtl"
            class="flex items-center gap-2.5 px-3.5 py-1.5 rounded-full bg-[#f4f7f4] border border-[#e2eae2] shadow-sm">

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

        <li>
            {{currentDateText}}
        </li>
    </ul>
</div>
```

#### ج. التنسيق: `src/app/Components/navbar/navbar.css`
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
```

### الشرح المعماري والـ Signals في الـ Navbar
1. **جسر التحويل RxJS-to-Signal عبر `toSignal`**:
   - شريط التنقل يحتاج لمعرفة الصفحة الحالية ليخفي "كبسولة هوية المستخدم" عندما تكون المستخدمة في صفحة الغلاف (`/cover`).
   - الاستماع لـ `Router.events` يعود تقليدياً كـ `Observable`. باستخدام أداة Angular الحديثة `toSignal(...)`، تم تحويل مجرى الأحداث المصفى عبر `filter` و `map` إلى **Signal حقيقي** اسمه `isCoverPage`.
   - وجود `initialValue` يمنع حدوث وميض (Flicker) لحظة الإقلاع الأولي.
2. **استهلاك الـ Signal من الخدمة**:
   - `userName = this.userService.userName;` يربط الخاصية المحلية مباشرة بالـ Signal الموجود في الـ Service.
   - في الـ Template، يتم التحقق بشرط بسيط وتفاعلي: `@if (!isCoverPage() && userName())`.
   - عند توفر الاسم وعدم التواجد في صفحة الغلاف، تُعرض الكبسولة الجميلة التي تظهر الحرف الأول من الاسم `userName().charAt(0)` والاسم كاملاً مع إشارة حالة ذهبية.
3. **توليد التاريخ المزدوج (هجري / ميلادي)**:
   - استخدام المعيار العالمي `Intl.DateTimeFormat` داخل `formatCurrentDate()` لإنتاج التاريخ الهجري الدقيق وفق تقويم أم القرى (`ar-SA-u-ca-islamic-umalqura`) ودمجه مع التاريخ الميلادي (`ar-EG`).

---

## 4. مكون القائمة الجانبية (Sidebar Component)

### الملفات المصدرية:

#### أ. المتحكم: `src/app/Components/sidebar/sidebar.ts`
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

#### ب. القالب: `src/app/Components/sidebar/sidebar.html`
```html
<div dir="rtl" class="fixed right-6 top-28 z-50 flex flex-col items-center transition-all duration-300 ease-in-out"
    [class.w-52]="isExpanded" [class.w-16]="!isExpanded">
    <nav
        class="w-full ease-in-out duration-300 rounded-2xl bg-white border border-stone-200 shadow-sm shadow-stone-300/40 p-2 space-y-1.5 overflow-hidden">
        <!-- زر فتح وإغلاق السايد بار -->
        <button type="button" (click)="toggleSidebar()"
            class="w-full h-10 flex items-center justify-center text-stone-500 hover:text-stone-800 hover:bg-stone-100 rounded-xl transition-colors mb-1"
            [title]="isExpanded ? 'تصغير القائمة' : 'توسيع القائمة'">
            <svg class="w-5 h-5 transition-transform duration-300" [class.rotate-180]="isExpanded" viewBox="0 0 24 24"
                fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <polyline points="15 18 9 12 15 6"></polyline>
            </svg>
        </button>

        <!-- 1. الغلاف والهوية -->
        <a routerLink="/cover" routerLinkActive="bg-[#ede8df] text-stone-900 shadow-sm border-stone-200"
            class="relative w-full h-12 px-3 ease-in-out duration-200 border border-transparent flex items-center gap-3 text-stone-600 rounded-xl cursor-pointer hover:bg-stone-50">
            <svg class="w-5 h-5 flex-shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"
                stroke-linecap="round" stroke-linejoin="round">
                <path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"></path>
                <path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"></path>
            </svg>
            <span class="text-sm font-semibold select-none whitespace-nowrap transition-opacity duration-200"
                [class.opacity-100]="isExpanded" [class.hidden]="!isExpanded">
                الغلاف والهوية
            </span>
        </a>

        <!-- 2. أهداف السنة -->
        <a routerLink="/goals" routerLinkActive="bg-[#ede8df] text-stone-900 shadow-sm border-stone-200"
            class="relative w-full h-12 px-3 ease-in-out duration-200 border border-transparent flex items-center gap-3 text-stone-600 rounded-xl cursor-pointer hover:bg-stone-50">
            <svg class="w-5 h-5 flex-shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"
                stroke-linecap="round" stroke-linejoin="round">
                <circle cx="12" cy="12" r="10"></circle>
                <circle cx="12" cy="12" r="6"></circle>
                <circle cx="12" cy="12" r="2"></circle>
            </svg>
            <span class="text-sm font-semibold select-none whitespace-nowrap transition-opacity duration-200"
                [class.opacity-100]="isExpanded" [class.hidden]="!isExpanded">
                أهداف السنة
            </span>
        </a>

        <!-- 3. لوحة الرؤية -->
        <a routerLink="/vision" routerLinkActive="bg-[#ede8df] text-stone-900 shadow-sm border-stone-200"
            class="relative w-full h-12 px-3 ease-in-out duration-200 border border-transparent flex items-center gap-3 text-stone-600 rounded-xl cursor-pointer hover:bg-stone-50">
            <svg class="w-5 h-5 flex-shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"
                stroke-linecap="round" stroke-linejoin="round">
                <rect width="18" height="18" x="3" y="3" rx="2" ry="2"></rect>
                <circle cx="9" cy="9" r="2"></circle>
                <path d="m21 15-3.086-3.086a2 2 0 0 0-2.828 0L6 21"></path>
            </svg>
            <span class="text-sm font-semibold select-none whitespace-nowrap transition-opacity duration-200"
                [class.opacity-100]="isExpanded" [class.hidden]="!isExpanded">
                لوحة الرؤية
            </span>
        </a>

        <!-- 4. نظرة السنة -->
        <a routerLink="/year-view" routerLinkActive="bg-[#ede8df] text-stone-900 shadow-sm border-stone-200"
            class="relative w-full h-12 px-3 ease-in-out duration-200 border border-transparent flex items-center gap-3 text-stone-600 rounded-xl cursor-pointer hover:bg-stone-50">
            <svg class="w-5 h-5 flex-shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"
                stroke-linecap="round" stroke-linejoin="round">
                <rect width="18" height="18" x="3" y="4" rx="2" ry="2"></rect>
                <line x1="16" x2="16" y1="2" y2="6"></line>
                <line x1="8" x2="8" y1="2" y2="6"></line>
                <line x1="3" x2="21" y1="10" y2="10"></line>
            </svg>
            <span class="text-sm font-semibold select-none whitespace-nowrap transition-opacity duration-200"
                [class.opacity-100]="isExpanded" [class.hidden]="!isExpanded">
                نظرة السنة
            </span>
        </a>

        <!-- 5. تخطيط الشهر -->
        <a routerLink="/month-plan" routerLinkActive="bg-[#ede8df] text-stone-900 shadow-sm border-stone-200"
            class="relative w-full h-12 px-3 ease-in-out duration-200 border border-transparent flex items-center gap-3 text-stone-600 rounded-xl cursor-pointer hover:bg-stone-50">
            <svg class="w-5 h-5 flex-shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"
                stroke-linecap="round" stroke-linejoin="round">
                <rect width="18" height="18" x="3" y="4" rx="2" ry="2"></rect>
                <line x1="16" x2="16" y1="2" y2="6"></line>
                <line x1="8" x2="8" y1="2" y2="6"></line>
                <line x1="3" x2="21" y1="10" y2="10"></line>
            </svg>
            <span class="text-sm font-semibold select-none whitespace-nowrap transition-opacity duration-200"
                [class.opacity-100]="isExpanded" [class.hidden]="!isExpanded">
                تخطيط الشهر
            </span>
        </a>

        <!-- 6. متتبع العادات والوزن -->
        <a routerLink="/habits" routerLinkActive="bg-[#ede8df] text-stone-900 shadow-sm border-stone-200"
            class="relative w-full h-12 px-3 ease-in-out duration-200 border border-transparent flex items-center gap-3 text-stone-600 rounded-xl cursor-pointer hover:bg-stone-50">
            <svg class="w-5 h-5 flex-shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"
                stroke-linecap="round" stroke-linejoin="round">
                <path d="M3 12a9 9 0 0 1 9-9 9.75 9.75 0 0 1 6.74 2.74L21 8"></path>
                <path d="M21 3v5h-5"></path>
                <path d="M21 12a9 9 0 0 1-9 9 9.75 9.75 0 0 1-6.74-2.74L3 16"></path>
                <path d="M8 16H3v5"></path>
            </svg>
            <span class="text-sm font-semibold select-none whitespace-nowrap transition-opacity duration-200"
                [class.opacity-100]="isExpanded" [class.hidden]="!isExpanded">
                متتبع العادات والوزن
            </span>
        </a>

        <!-- 7. ميزانية الشهر -->
        <a routerLink="/budgets" routerLinkActive="bg-[#ede8df] text-stone-900 shadow-sm border-stone-200"
            class="relative w-full h-12 px-3 ease-in-out duration-200 border border-transparent flex items-center gap-3 text-stone-600 rounded-xl cursor-pointer hover:bg-stone-50">
            <svg class="w-5 h-5 flex-shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"
                stroke-linecap="round" stroke-linejoin="round">
                <path
                    d="M19 7V4a1 1 0 0 0-1-1H5a2 2 0 0 0 0 4h15a1 1 0 0 1 1 1v4h-3a2 2 0 0 0 0 4h3a1 1 0 0 0 1-1v-2a1 1 0 0 0-1-1">
                </path>
                <path d="M3 5v14a2 2 0 0 0 2 2h15a1 1 0 0 0 1-1v-4"></path>
            </svg>
            <span class="text-sm font-semibold select-none whitespace-nowrap transition-opacity duration-200"
                [class.opacity-100]="isExpanded" [class.hidden]="!isExpanded">
                ميزانية الشهر
            </span>
        </a>

        <!-- 8. التخطيط الأسبوعي واليومي -->
        <a routerLink="/weekly-planner" routerLinkActive="bg-[#ede8df] text-stone-900 shadow-sm border-stone-200"
            class="relative w-full h-12 px-3 ease-in-out duration-200 border border-transparent flex items-center gap-3 text-stone-600 rounded-xl cursor-pointer hover:bg-stone-50">
            <svg class="w-5 h-5 flex-shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"
                stroke-linecap="round" stroke-linejoin="round">
                <rect width="18" height="18" x="3" y="4" rx="2" ry="2"></rect>
                <line x1="16" x2="16" y1="2" y2="6"></line>
                <line x1="8" x2="8" y1="2" y2="6"></line>
                <line x1="3" x2="21" y1="10" y2="10"></line>
            </svg>
            <span class="text-sm font-semibold select-none whitespace-nowrap transition-opacity duration-200"
                [class.opacity-100]="isExpanded" [class.hidden]="!isExpanded">
                التخطيط اليومي
            </span>
        </a>
    </nav>
</div>
```

#### ج. التنسيق: `src/app/Components/sidebar/sidebar.css`
ملف الـ CSS الخاص بالمكون فارغ لأنه يعتمد بالكامل على أصناف Tailwind CSS المضمنة في القالب.

### الشرح المعماري للـ Sidebar
* **إدارة الحالة المحلية (Local UI State)**: المكون خفيف جداً ويعتمد على متغير واحد `isExpanded: boolean = false` للتحكم في توسيع أو طي القائمة الجانبية (Collapsible Sidebar).
* **التكامل التوجيهي (Router Integration)**: يستورد `[RouterLink, RouterLinkActive]` مباشرة من `@angular/router`. يمنح صنفاً مخصصاً `bg-[#ede8df] text-stone-900 shadow-sm border-stone-200` للرابط النشط تلقائياً لتمييز الصفحة الحالية.
* **التوافق العربي (RTL First)**: تم ضبط العنصر الجذري على `dir="rtl"`، مما يضمن ظهور السايدبار في الجهة اليمنى مع محاذاة الأيقونات والأسهم بسلاسة.

---

## 5. صفحة الغلاف والهوية (Cover Page)

### الملفات المصدرية:

#### أ. المتحكم: `src/app/pages/cover-page/cover-page.ts`
```typescript
import { Component, inject } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { PlannerUser } from '../../Services/planner-user';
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
    this.formatCurrentDate();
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

  private userService = inject(PlannerUser);
  private route = inject(Router);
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

#### ب. القالب: `src/app/pages/cover-page/cover-page.html`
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

#### ج. التنسيق: `src/app/pages/cover-page/cover-page.css`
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
```

### الشرح المعماري ودورة حياة بيانات صفحة الغلاف
1. **نقطة الدخول والـ Onboarding**:
   - صفحة الغلاف هي المسار الافتراضي للتطبيق (`{ path: '', redirectTo: 'cover', pathMatch: 'full' }`).
   - تمثل بوابة استقبال المستخدمة لتحديد هويتها (`username`) وشعار رحلتها (`intention`).
2. **الربط ثنائي الاتجاه (Two-Way Binding via `[(ngModel)]`)**:
   - يتم ربط حقلي الإدخال بالمتغيرين المحليين `username` و `intention` عبر `FormsModule`.
3. **انتقال البيانات وإعادة تعيين حالة الترحيب**:
   - عند الضغط على زر "افتحي الأجندة"، يتم استدعاء ميثود `openPlanner()`.
   - يتم التحقق من أن الاسم غير فارغ `if (!this.username.trim()) return;`.
   - يتم إرسال البيانات للخدمة `this.userService.saveUserData(this.username, this.intention)`، فتتحدث الـ Signals فوراً وتُحفظ في الـ LocalStorage.
   - يتم حذف الراية `localStorage.removeItem('sakeena_welcome_shown')`؛ لضمان أن صفحة الأهداف التالية ستفتح نافذة الترحيب الرائعة احتفالاً بالبداية الجديدة.
   - أخيراً، يتم الانتقال برمجياً عبر `this.route.navigate(['/goals'])`.

---

## 6. صفحة أهداف السنة (Goals Page)

### الملفات المصدرية:

#### أ. واجهة البيانات (Model): `src/app/Models/goals-interface.ts`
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

#### ب. المتحكم: `src/app/pages/goals/goals.ts`
```typescript
import { Component, inject, signal, OnInit } from '@angular/core';
import { PlannerUser } from '../../Services/planner-user';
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

#### ج. القالب: `src/app/pages/goals/goals.html`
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

#### د. التنسيق: `src/app/pages/goals/goals.css`
```css
@keyframes fadeIn {
    from { opacity: 0; }
    to { opacity: 1; }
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
    from { --angle: 0deg; }
    to { --angle: 360deg; }
}

.card-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    border-bottom: 1px solid rgba(0, 0, 0, 0.08);
    padding-bottom: 10px;
}

.cat-icon { font-size: 20px; }
.cat-title { font-weight: 700; font-size: 16px; }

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
```

### الشرح المعماري والـ Signals في صفحة الأهداف (Goals)
1. **الـ Signals واستخداماتها**:
   - `userName` و `userIntention`: مستمدة مباشرة من `PlannerUser`.
   - `isModalOpen = signal<boolean>(...)`: تتحكم في إظهار أو إخفاء مودال الترحيب البديع؛ وتُهيأ تلقائياً بفحص ما إذا كان المفتاح `sakeena_welcome_shown` غير مسجل بعد في `localStorage`.
   - `categories = signal<GoalCategory[]>(...)`: الإشارة الأهم، حيث تحمل الأركان الأربعة الأساسية للحياة وقوائم الأهداف التابعة لكل ركن.
   - `isCardOpen`, `selectedCategory`, `newGoalText`: إشارات لإدارة حالة نموذج إدخال هدف جديد في الركن المختار.
2. **دورة حياة الهدف (Goal Lifecycle - CRUD Operations)**:
   - **الإنشاء (Create)**: المستخدمة تضغط على كارت الركن -> يفتح المودال -> تكتب الهدف وتضغط Enter أو "حفظ" -> يتم إنشاء كائن `GoalItem` بهوية زمنية فريدة `id: Date.now().toString()` و `completed: false` -> يُضاف لمصفوفة الركن -> يُحفظ في `localStorage` -> يُغلق المودال.
   - **التحديث والتبديل (Toggle)**: النقر على Checkbox يستدعي `toggleGoal(goal)` لتبديل حالة الإنجاز `completed = !completed` -> يُحفظ التغيير فوراً بالـ LocalStorage وتنعكس الشطبة الخطية `line-through` في الـ UI.
   - **الحذف (Delete)**: الضغط على زر `✕` يستدعي `deleteGoal()` مع تفعيل `event.stopPropagation()` لمنع فتح مودال إضافة هدف جديد، وتُفلتر القائمة لحذف الهدف.
3. **منع تسريب الأحداث (Event Bubbling & StopPropagation)**:
   - الكارت نفسه قابل للنقر لفتح مودال الإضافة. لذلك وُضع `$event.stopPropagation()` عند النقر على قائمة الأهداف أو أزرار الحذف لضمان عدم حدوث تداخلات نقر غير مرغوبة.

---

## 7. صفحة لوحة الرؤية البصرية (Vision Board Page)

### الملفات المصدرية:

#### أ. واجهة البيانات (Model): `src/app/Models/vision-interface.ts`
```typescript
// vision-board.model.ts
export interface VisionItem {
    id: number;
    imageUrl: string;
    category: string;
    note?: string;
}
```

#### ب. المتحكم: `src/app/pages/vision/vision.ts`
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

#### ج. القالب: `src/app/pages/vision/vision.html`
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

#### د. التنسيق: `src/app/pages/vision/vision.css`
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
```

### الشرح المعماري وهندسة البيانات في لوحة الرؤية (Vision Board)
1. **معالجة الصور والضغط في المتصفح (Client-Side Canvas Compression)**:
   - بما أن التطبيق يعتمد على الـ `localStorage` الذي يملك سعة تقريبية تبلغ 5 ميجابايت فقط، فإن رفع صور بدقتها الأصلية سيؤدي لانهيار التخزين فوراً (`QuotaExceededError`).
   - تم تصميم دالة `onFileSelected()` بعبقرية:
     - تُقرأ الصورة عبر `FileReader` بصيغة DataURL.
     - يتم تحميلها على كائن `Image` افتراضي.
     - يتم إنشاء عنصر `HTMLCanvasElement` ديناميكياً لتصغير أبعاد الصورة بحيث لا تتجاوز `maxDim = 600px` مع الحفاظ على نسبة العرض للارتفاع (Aspect Ratio).
     - يتم تصدير الصورة بضغط JPEG وجودة `0.6` عبر `canvas.toDataURL('image/jpeg', 0.6)`.
     - هذا يقلل حجم الصورة من 4-10MB إلى حوالي 30-60KB فقط، مما يتيح تخزين عشرات الصور دون أدنى مشكلة.
2. **الحماية التامة للتخزين (Storage Resilience via Try/Catch)**:
   - تم تغليف عملية الحفظ `localStorage.setItem('sakeena_vision_board', ...)` داخل كتلة `try / catch`.
   - في حال تجاوز السعة القصوى، لا يتعطل التطبيق ولا يتوقف الواجهة، بل يستمر الكارت في الظهور في الجلسة الحالية وتُطبع رسالة تحذيرية في الـ Console.
3. **توليف الواجهة (User Experience)**:
   - يتم إدراج العنصر الجديد في بداية المصفوفة عبر `this.visionItems.unshift(newItem)` ليظهر أحدث هدف بصري في بداية الشبكة مباشرة.

---

## 8. صفحة نظرة العام التقويمية (Year View Page)

### الملفات المصدرية:

#### أ. واجهات البيانات (Models): `src/app/Models/year-month-interface.ts`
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

#### ب. المتحكم: `src/app/pages/year-view/year-view.ts`
```typescript
import { Component, OnInit } from '@angular/core';
import { DayItem, Yearview } from '../../Models/year-month-interface';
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

#### ج. القالب: `src/app/pages/year-view/year-view.html`
```html
<div class="p-6 max-w-7xl mx-auto space-y-6 text-stone-800 cards">

    <!-- Header: شريط التحكم الراقي المتناسق مع خلفية الموقع -->
    <div
        class="flex flex-col sm:flex-row items-center justify-between gap-4 bg-white/90 border border-stone-200/80 rounded-2xl p-5 shadow-sm backdrop-blur-sm">
        <div class="text-right">
            <div class="flex items-center gap-2">
                <h2 class="text-2xl font-bold text-stone-800">📅 نظرة العام</h2>
                <span
                    class="text-sm font-semibold px-3 py-0.5 rounded-full bg-emerald-50 text-emerald-800 border border-emerald-200">
                    {{ selectedYear }}
                </span>
            </div>
            <p class="text-sm text-stone-500 mt-0.5">
                استعرض أيام وشهور السنة وخطط لأهدافك بكل سكينة
            </p>
        </div>

        <!-- Year Navigation -->
        <div class="flex items-center gap-2 bg-stone-100 p-1.5 rounded-xl border border-stone-200">
            <button (click)="goToPreviousYear()"
                class="px-3 py-1.5 rounded-lg text-sm font-medium hover:bg-white text-stone-700 transition shadow-xs"
                title="السنة السابقة">
                ◀ {{ selectedYear - 1 }}
            </button>

            <button *ngIf="selectedYear !== currentSystemYear" (click)="goToCurrentYear()"
                class="px-3 py-1.5 rounded-lg text-xs font-semibold bg-emerald-600 text-white hover:bg-emerald-700 transition shadow-xs">
                العام الحالي
            </button>

            <button (click)="goToNextYear()"
                class="px-3 py-1.5 rounded-lg text-sm font-medium hover:bg-white text-stone-700 transition shadow-xs"
                title="السنة القادمة">
                {{ selectedYear + 1 }} ▶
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

#### د. التنسيق: `src/app/pages/year-view/year-view.css`
```css
.cards {
    width: 75%;
}
```

### الشرح المعماري والخوارزمي لمكون نظرة العام (Year View)
1. **الخوارزمية الرياضية لبناء التقويم (Calendar Generation Algorithm)**:
   - بدلاً من الاعتماد على مكتبات خارجية ثقيلة (مثل Moment.js أو FullCalendar)، تم بناء خوارزمية ذاتية رشيقة داخل `generateYearData(year)`:
   - **حساب عدد أيام كل شهر**: `new Date(year, m + 1, 0).getDate()`، وهي حيلة برمجية شهيرة في JavaScript؛ حيث أن وضع اليوم كـ `0` يعطي آخر يوم في الشهر السابق مباشرة، ما يتعامل بدقة مع السنوات الكبيسة وفبراير (28 أو 29 يوماً).
   - **تعديل إزاحة أيام الأسبوع العربي (Arabic Week Offset Adjustment)**:
     - في JavaScript القياسية: الأحد = 0، السبت = 6 (`getDay()`).
     - في التخطيط العربي الإسلامي المعتمد في التطبيق، يبدأ الأسبوع من **السبت**:
     - لذلك تم استخدام المعادلة الرياضية: `startDayOffset = (firstDayIndex + 1) % 7`.
     - ينتج عن هذا عدد الخانات الفارغة (`emptyDays`) التي تسبق اليوم الأول من الشهر ليقع كل تاريخ تحت اسم يومه الصحيح تماماً (`س، ح، ن، ث، ر، خ، ج`).
2. **التمييز الزمني الذكي (Temporal Highlighting)**:
   - يتم فحص كل شهر مقارنة بشهر النظام الحالي `currentSystemMonth` وسنة النظام `currentSystemYear`.
   - يصنف كل شهر إلى:
     - **الشهر الحالي (`isCurrentMonth`)**: يُبرز بإطار زمردي (`border-emerald-600 ring-2`).
     - **شهر مضى (`isPastMonth`)**: تصبح ألوانه هادئة (`text-stone-400`).
     - **شهر قادم**: يوسم بعلامة تطلع ذهبية (`bg-amber-50 text-amber-700`).
   - يُحدد يوم اليوم الحالي (`item.isToday`) بدقة بلون خلفية زمردي مميز.
3. **التنقل الزمني الحي (Temporal Navigation)**:
   - دوال `goToPreviousYear()` و `goToNextYear()` و `goToCurrentYear()` تعيد حساب بيانات السنة المحددة فوراً وبأداء فائق (`O(1)` زمني لكل عام).

---

## 9. مخطط تدفق البيانات العام ومصفوفة الـ Signals

### مصفوفة الحالات والـ Signals التفاعلية (Signals & State Matrix)

| اسم الـ Signal / الحالة | النوع (Type) | المكون أو الخدمة المالكة | المصدر الأساسي للبيانات | أين تستهلك وتؤثر؟ | آلية التخزين الدائم (Persistence) |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **`userName`** | `WritableSignal<string>` | `PlannerUser` Service | إدخال المستخدم في `CoverPage` أو `localStorage` | تستهلك في `Navbar` و `Goals` | `localStorage.getItem('sakeena_user_name')` |
| **`userIntention`** | `WritableSignal<string>` | `PlannerUser` Service | إدخال المستخدم في `CoverPage` أو `localStorage` | تستهلك في كارت الترحيب بـ `Goals` | `localStorage.getItem('sakeena_user_intention')` |
| **`isCoverPage`** | `Signal<boolean>` (عبر `toSignal`) | `Navbar` Component | أحداث التوجيه `Router.events` | تتحكم في إظهار أو إخفاء كبسولة الاسم في الـ Navbar | حالة جلسة لحظية (Navigation Stream) |
| **`isModalOpen`** | `WritableSignal<boolean>` | `Goals` Component | التحقق من المفتاح `sakeena_welcome_shown` | تتحكم في ظهور نافذة الترحيب الرائعة عند الدخول لأول مرة | تُثبت بـ `sakeena_welcome_shown = 'true'` |
| **`categories`** | `WritableSignal<GoalCategory[]>` | `Goals` Component | مصفوفة افتراضية + قراءة من `localStorage` | شبكة كروت الأركان الأربعة وقوائم الأهداف | `localStorage.setItem('sakina_goals', ...)` |
| **`isCardOpen`** | `WritableSignal<boolean>` | `Goals` Component | نقر المستخدم على الركن | فتح مودال إدخال نص الهدف الجديد | حالة UI محلية لحظية |
| **`visionItems`** | `VisionItem[]` | `Vision` Component | اختيار ملف صورة + ضغط Canvas | شبكة معرض الرؤية السنوية | `localStorage.setItem('sakeena_vision_board', ...)` |
| **`months`** | `Yearview[]` | `YearView` Component | خوارزمية التوليد الرياضية للتقويم | شبكة شهور السنة الـ 12 والتقويم التفاعلي | تُحسب ديناميكياً مع كل سنة مختارة |

### مخطط تدفق البيانات الشامل (Sequence Diagram)

```mermaid
sequenceDiagram
    autonumber
    actor User as المستخدمة
    participant Cover as CoverPage
    participant Service as PlannerUser Service
    participant Nav as Navbar Component
    participant Goals as Goals Page
    participant LS as LocalStorage

    User->>Cover: كتابة الاسم والشعار ثم الضغط على "افتحي الأجندة"
    Cover->>Service: saveUserData(name, intention)
    Service->>Service: userName.set(name) & userIntention.set(intention)
    Service->>LS: حفظ الاسم والشعار في التخزين المحلي
    Cover->>LS: removeItem('sakeena_welcome_shown')
    Cover->>Goals: Router.navigate(['/goals'])

    par تحديث متزامن وفوري للـ Signals
        Service-->>Nav: إشعار تلقائي بتحديث userName()
        Nav->>Nav: إظهار كبسولة الترحيب وحرف الاسم
    and
        Service-->>Goals: قراءة userName() و userIntention()
        Goals->>Goals: عرض مودال الترحيب الخاص بالاسم والشعار
    end

    User->>Goals: إضافة هدف جديد أو تحديد هدف كمكتمل
    Goals->>Goals: categories.set(...) أو تعديل المصفوفة
    Goals->>LS: حفظ مصفوفة الأهداف JSON.stringify(categories())
```

---

## 10. نقاط قوة معمارية التطبيق الموجهة لـ NotebookLM

1. **الاعتمادية دون خادم (Zero Backend Overhead)**:
   - التطبيق صُمم ليعمل بنمط Client-Only كامل، مما يجعله فائق السرعة، آمناً للخصوصية (بيانات المستخدمة لا تغادر جهازها)، وقابلاً للاستضافة على أي سيرفر ثابت (Static Hosting).
2. **استثمار أحدث قدرات Angular 19+**:
   - استخدام الـ Signals ألغى الحاجة لحقن `ChangeDetectorRef` يدوياً أو استخدام استراتيجيات `OnPush` المعقدة؛ فالـ Signals تضمن دقة تحديث الشاشة على مستوى النقطة (Fine-grained Reactivity).
3. **الحلول الهندسية الذكية لقيود المتصفح**:
   - حل معضلة قيود التخزين المحلي للصور في `Vision Component` عبر تصغيرها بـ Canvas بدلاً من تحميل مكتبات معالجة خارجية.
   - خوارزمية توليد التقويم ذاتياً في `YearView` دون الحاجة إلى مكتبات تقويم عملاقة، مع تطويع التقويم للأسبوع العربي الذي يبدأ بالسبت.
4. **التكامل بين التراث والعصرنة**:
   - الدمج المتقن بين التقويم الهجري والميلادي في `Navbar` و `CoverPage` مع دعم كامل لاتجاه القراءة من اليمين إلى اليسار (`dir="rtl"`).

---
*تم إعداد هذا التوثيق المعماري الشامل بواسطة Antigravity AI ليكون مرجعاً تقنياً ومعرفياً متكاملاً جاهزاً للرفع والاستعلام داخل Google NotebookLM.*

