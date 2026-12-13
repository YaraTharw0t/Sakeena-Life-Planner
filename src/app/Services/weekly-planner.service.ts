import { Injectable, signal, computed, effect, inject, Injector, runInInjectionContext, OnDestroy } from '@angular/core';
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
    private injector = inject(Injector);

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
        });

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

        const monthDocRef = this.docRef(`users/${uid}/weeklyTasks/${monthKey}`);
        this.unsubscribeSnapshot = runInInjectionContext(this.injector, () => onSnapshot(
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
        ));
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
                            const targetDocRef = this.docRef(`users/${uid}/weeklyTasks/${monthKey}`);
                            const existingSnap = await runInInjectionContext(this.injector, () => getDoc(targetDocRef));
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
            const monthDocRef = this.docRef(`users/${uid}/weeklyTasks/${monthKey}`);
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

    private docRef(path: string) {
        return runInInjectionContext(this.injector, () => doc(this.firestore, path));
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
                this.docRef(`users/${user.uid}/weeklyTasks/${monthKey}`),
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