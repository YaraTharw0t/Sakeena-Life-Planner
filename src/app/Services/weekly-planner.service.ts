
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