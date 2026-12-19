import { Injectable, OnDestroy, computed, effect, inject, signal, untracked } from '@angular/core';
import { WeeklyPlannerService } from './weekly-planner.service';
import { PlannerTask } from '../Models/weekly-planner';
import { AlarmSoundService } from './alarm-sound.service';
import { ReminderAlert, SnoozedAlert, FireState } from '../Models/reminder';
import { PlannerCloudService } from './planner-cloud.service';
import { StoredMonthEvent, normalizeMonthEvent } from '../Models/month-event';
import { NativeAlarmService } from './native-alarm.service';
import { NativeAlarm } from '../Models/native-alarm';
import { WakeCodeService } from './wake-code.service';
import { PushSyncService } from './push-sync.service';
import { AlarmChallenge, CONFIRM_AFTER_MS, ConfirmChallengeType, challengesOf } from '../Models/alarm-challenge';

// عنصر منبه موحد: مهمة أسبوعية أو موعد من التقويم الشهري
interface AlarmItem {
    id: string;
    title: string;
    type: 'reminder' | 'persistent_alarm';
    time: string; // HH:mm
    challenge: boolean; // المنبه ده مش بيقف إلا بالتحدي
    challenges: ConfirmChallengeType[]; // تحديات إيقاف المنبه بالترتيب (كل تحدي بعد 10 دقايق من اللي قبله)
}

const MONTH_ID_PREFIX = 'month:';

@Injectable({
    providedIn: 'root'
})
export class ReminderService implements OnDestroy {
    private weekly = inject(WeeklyPlannerService);
    private sound = inject(AlarmSoundService);
    private cloud = inject(PlannerCloudService);
    private native = inject(NativeAlarmService);
    private wakeCode = inject(WakeCodeService);
    private pushSync = inject(PushSyncService);

    // مواعيد الشهر الحالي (الفعلي، مش الشهر المعروض في التقويم)
    private todayMonthKey = signal<string>(this.monthKeyOf(new Date()));
    private monthEvents = this.cloud.createSyncedState<Record<string, StoredMonthEvent[]>>({
        cloudPath: computed(() => `calendarEvents/${this.todayMonthKey()}`),
        localStorageKey: computed(() => `sakeena_month_events_${this.todayMonthKey()}`),
        defaultValue: () => ({})
    });

    // مواعيد الشهر الجاي (عشان منبهات أول الشهر الجاي تتسجل في الفون قبل ما الشهر يبدأ)
    private nextMonthKey = computed(() => {
        const [y, m] = this.todayMonthKey().split('-').map(Number);
        return this.monthKeyOf(new Date(y, m, 1));
    });
    private nextMonthEvents = this.cloud.createSyncedState<Record<string, StoredMonthEvent[]>>({
        cloudPath: computed(() => `calendarEvents/${this.nextMonthKey()}`),
        localStorageKey: computed(() => `sakeena_month_events_${this.nextMonthKey()}`),
        defaultValue: () => ({})
    });

    private readonly CHECK_EVERY_MS = 1_000;     // فحص كل ثانية عشان التنبيه يرن في لحظته
    private readonly REPEAT_EVERY_MS = 3 * 60_000;   // المنبه الملح بيتكرر كل 3 دقايق
    private readonly MISSED_AFTER_MS = 120 * 60_000; // بعد ساعتين نعتبره فات
    private readonly NATIVE_REPEATS = 10;            // المنبه الملح في الفون بيتسجل 10 مرات (كل 3 دقايق = نص ساعة)

    readonly permission = signal<NotificationPermission | 'unsupported'>(
        'Notification' in window ? Notification.permission : 'unsupported'
    );
    readonly activeAlerts = signal<ReminderAlert[]>([]);
    readonly snoozedAlerts = signal<SnoozedAlert[]>([]);

    private timerId: ReturnType<typeof setInterval> | null = null;
    private isRinging = false;
    private state: Record<string, FireState> = {};
    private stateDate = '';
    private lastSavedFired = '';
    private lastSavedSnoozed = '';

    constructor() {
        // على الفون: نجهّز الإذن وقنوات الإشعارات (على الموقع مفيش أي تأثير)
        void this.native.init();

        // أزرار "تمام / تأجيل" اللي في إشعار الفون (للمنبهات من غير تحدي)
        this.native.onAction((alarmId, action) => {
            if (action === 'done') this.acknowledge(alarmId);
            else this.snooze(alarmId);
        });

        this.timerId = setInterval(() => this.check(), this.CHECK_EVERY_MS);
        this.check();

        // رجعتي للتطبيق والمنبه المتواصل شغال: التحدي يظهر فوراً
        document.addEventListener('visibilitychange', () => {
            if (document.visibilityState === 'visible') this.surfaceDueChallenges();
        });

        // أي تغيير في المهام (check / حذف / إضافة) يتفحص فوراً، فالصوت يقف أول ما تعملي check
        // ونفس التغيير بيتسجل في منبهات الفون
        effect(() => {
            this.weekly.tasks();
            this.monthEvents.data();
            this.nextMonthEvents.data();
            this.sound.selected();
            this.sound.customChannel(); // نغمة جديدة مرفوعة = قناة جديدة، فالمنبهات تتسجل من جديد
            this.wakeCode.code(); // تسجيل/تغيير كود الصحيان يغيّر شكل إشعارات الفون
            untracked(() => {
                this.surfaceDueChallenges();
                this.syncNative();
            });
        });

        // المتصفح بيمنع الصوت والإذن لحد أول ضغطة من المستخدمة
        const onFirstInteraction = () => {
            document.removeEventListener('click', onFirstInteraction);
            document.removeEventListener('keydown', onFirstInteraction);
            this.sound.unlock();
            if (this.permission() === 'default') {
                this.requestPermission();
            }
        };
        document.addEventListener('click', onFirstInteraction);
        document.addEventListener('keydown', onFirstInteraction);
    }

    async requestPermission(): Promise<void> {
        if (!('Notification' in window)) return;
        const result = await Notification.requestPermission();
        this.permission.set(result);
    }

    // المستخدمة قالت "تمام": نوقف التكرار
    acknowledge(taskId: string): void {
        this.state[taskId] = { nextAt: 0, done: true };
        this.saveState();
        this.activeAlerts.update(list => list.filter(a => a.taskId !== taskId));
        this.snoozedAlerts.update(list => list.filter(a => a.taskId !== taskId));
        this.saveState();
        this.updateRinging();

        // نوقف التكرار في الفون كمان، ونسكّت الرنين المتواصل لو مفيش منبه تحدي تاني شغال
        this.stopRingIfIdle();
        this.syncNative();
        if (this.activeAlerts().length === 0) this.native.clearDelivered();
    }

    // المستخدمة نجحت في التحدي الحالي: لو في تحديات لسه، المنبه يرن تاني بعد 10 دقايق بالتحدي اللي بعده
    completeStep(taskId: string): void {
        const now = new Date();
        const item = this.todayItems(this.weekly.tasks(), this.weekly.formatDate(now), now)
            .find(i => i.id === taskId);
        const total = item?.challenges.length ?? 0;
        const step = this.state[taskId]?.step ?? 0;

        // آخر تحدي (أو مفيش تحديات): المنبه يقف خالص
        if (step + 1 >= total) {
            this.acknowledge(taskId);
            return;
        }

        this.state[taskId] = { nextAt: Date.now() + CONFIRM_AFTER_MS, done: false, step: step + 1 };
        this.activeAlerts.update(list => list.filter(a => a.taskId !== taskId));
        this.saveState();
        this.updateRinging();

        // نسكّت الرنين دلوقتي ونسجّل رنين التأكيد بعد 10 دقايق
        this.stopRingIfIdle();
        this.syncNative();
        if (this.activeAlerts().length === 0) this.native.clearDelivered();
    }

    // أجّلي التنبيه كام دقيقة
    snooze(taskId: string, minutes = 5): void {
        const alert = this.activeAlerts().find(a => a.taskId === taskId);
        const until = Date.now() + minutes * 60_000;

        this.state[taskId] = { nextAt: until, done: false };
        this.saveState();
        this.activeAlerts.update(list => list.filter(a => a.taskId !== taskId));

        if (alert) {
            this.snoozedAlerts.update(list => [
                ...list.filter(s => s.taskId !== taskId),
                { taskId, title: alert.title, until }
            ]);
        }
        this.saveState();
        this.updateRinging();

        // الفون يرن تاني بعد التأجيل
        this.syncNative();
        if (this.activeAlerts().length === 0) this.native.clearDelivered();
    }

    // منبه تحدي ميعاده عدّى ولسه ما اتحلش، والتطبيق اتفتح من جديد (أو رجع للواجهة):
    // نعرض التحدي فوراً بدل ما نستنى فترة التكرار، لأن الفون بيكون بيرن
    private surfaceDueChallenges(): void {
        if (this.native.isNative) {
            const now = new Date();
            const nowMs = now.getTime();
            const today = this.weekly.formatDate(now);
            this.loadStateFor(today);
            for (const task of this.todayItems(this.weekly.tasks(), today, now)) {
                if (!task.challenge || task.type !== 'persistent_alarm') continue;
                const st = this.state[task.id];
                if (!st || st.done || (st.step ?? 0) > 0) continue; // بعد أول تحدي في فترة انتظار 10 دقايق
                const alarmMs = this.alarmTimeMs(task.time, now);
                if (alarmMs === null || alarmMs > nowMs) continue;
                if (this.activeAlerts().some(a => a.taskId === task.id)) continue;
                if (this.snoozedAlerts().some(s => s.taskId === task.id)) continue;
                if (st.nextAt > nowMs) st.nextAt = nowMs;
            }
        }
        this.check();
    }

    private check(): void {
        const now = new Date();
        const today = this.weekly.formatDate(now);
        const dayChanged = this.stateDate !== today;
        this.loadStateFor(today);
        // يوم جديد: نجدد منبهات الفون
        if (dayChanged) untracked(() => this.syncNative());

        const nowMs = now.getTime();
        const tasks = this.weekly.tasks();

        // لو الشهر اتغير (عدّى منتصف الليل) نحوّل لمواعيد الشهر الجديد
        const monthKey = this.monthKeyOf(now);
        if (monthKey !== this.todayMonthKey()) this.todayMonthKey.set(monthKey);

        // مهام اليوم الأسبوعية + مواعيد اليوم من التقويم الشهري
        const items = this.todayItems(tasks, today, now);

        // شيلي التنبيهات الخاصة بمهام اتعملها check أو اتمسحت أو مواعيد اتمسحت
        const isLive = (id: string) =>
            id.startsWith(MONTH_ID_PREFIX)
                ? items.some(i => i.id === id)
                : tasks.some(t => t.id === id && !t.completed);
        const alertsBefore = this.activeAlerts().length;
        this.activeAlerts.update(list => list.filter(a => isLive(a.taskId)));
        // منبه تحدي اتمسح أو اتعمله check من مكان تاني: نسكّت الرنين
        if (this.activeAlerts().length < alertsBefore) this.stopRingIfIdle();
        this.snoozedAlerts.update(list =>
            list.filter(sn => {
                const stillThere = sn.taskId.startsWith(MONTH_ID_PREFIX)
                    ? items.some(i => i.id === sn.taskId)
                    : !tasks.find(t => t.id === sn.taskId)?.completed;
                const expiredLongAgo = sn.until < nowMs - 60_000;
                return stillThere && !expiredLongAgo;
            })
        );
        this.updateRinging();

        for (const task of items) {
            const alarmMs = this.alarmTimeMs(task.time, now);
            if (alarmMs === null) continue;

            const st = this.state[task.id] ?? { nextAt: alarmMs, done: false };
            this.state[task.id] = st;
            if (st.done || nowMs < st.nextAt) continue;

            // لو الميعاد فات بأكتر من ساعتين (التطبيق كان مقفول) ما نزعجهاش
            // (في التأكيدات بنحسب من ميعاد التأكيد نفسه مش من ميعاد المنبه الأصلي)
            const base = (st.step ?? 0) > 0 ? st.nextAt : alarmMs;
            if (nowMs - base > this.MISSED_AFTER_MS) {
                st.done = true;
                continue;
            }

            this.fire(task);
            const persistent = task.type === 'persistent_alarm';
            st.nextAt = nowMs + this.REPEAT_EVERY_MS;
            st.done = !persistent;
        }
        this.saveState();
    }

    // بيسكّت الرنين النيتف لو مفيش منبه تحدي شغال دلوقتي
    private stopRingIfIdle(): void {
        if (!this.native.isNative) return;
        if (this.activeAlerts().some(a => a.persistent && a.challenge)) return;
        this.native.stopRing();
    }

    // مهام اليوم اللي ليها منبه + مواعيد التقويم الشهري اللي ليها منبه
    private todayItems(tasks: PlannerTask[], today: string, now: Date): AlarmItem[] {
        const items: AlarmItem[] = [];

        for (const t of tasks) {
            if (t.date !== today || t.completed) continue;
            const type = t.alarm?.type;
            const time = t.alarm?.time;
            if ((type === 'reminder' || type === 'persistent_alarm') && time) {
                const list = challengesOf(t.alarm);
                const challenge = this.wantsChallenge(type, list);
                items.push({
                    id: t.id, title: t.title, type, time, challenge,
                    challenges: challenge ? list : []
                });
            }
        }

        const dayEvents = this.monthEvents.data()[String(now.getDate())] ?? [];
        for (const raw of dayEvents) {
            const ev = normalizeMonthEvent(raw);
            if (ev.alarm.type === 'none' || !ev.alarm.time) continue;
            const list = challengesOf(ev.alarm);
            const challenge = this.wantsChallenge(ev.alarm.type, list);
            items.push({
                id: `${MONTH_ID_PREFIX}${today}:${ev.alarm.time}:${ev.title}`,
                title: ev.title,
                type: ev.alarm.type,
                time: ev.alarm.time,
                challenge,
                challenges: challenge ? list : []
            });
        }
        return items;
    }

    // ==================== منبهات الفون (تشتغل والتطبيق مقفول) ====================
    private syncNative(): void {
        if (this.native.isNative) {
            this.native.syncPushConfig(this.wakeCode.hasCode());
            this.native.sync(this.nativeAlarms(new Date()));
            return;
        }
        // على الموقع: نبعت الفرق للـ Worker عشان الفون يجدولها وهو مقفول
        this.pushSync.sync(this.nativeAlarms(new Date(), true));
    }

    // كل المنبهات الجاية (أسبوعي + شهري) بالوقت الفعلي اللي المفروض ترن فيه
    // forPush: على الموقع بنبعت المنبهات للفون، فالتحدي بيتحدد حسب اختيار المهمة والفون هو اللي يقرر لو عنده كود
    private nativeAlarms(now: Date, forPush = false): NativeAlarm[] {
        const out: NativeAlarm[] = [];
        const nowMs = now.getTime();
        const today = this.weekly.formatDate(now);
        this.loadStateFor(today);

        const add = (id: string, title: string, type: AlarmItem['type'], dateStr: string, time: string, challenge: boolean) => {
            let first = this.dateTimeMs(dateStr, time);
            if (first === null) return;

            // منبه التحدي المبعوت للفون: ميعاده الأصلي بس (الفون هو اللي بيدير التأكيدات والرنين المتواصل)
            const pushedChallenge = forPush && challenge;

            // منبه النهارده: نحترم "تمام" و"تأجيل" اللي حصلوا
            if (dateStr === today) {
                const st = this.state[id];
                if (st?.done) return;
                if (st && !pushedChallenge) first = st.nextAt;
            }

            const count = type === 'persistent_alarm' && !pushedChallenge ? this.NATIVE_REPEATS : 1;
            for (let k = 0; k < count; k++) {
                const at = first + k * this.REPEAT_EVERY_MS;
                if (at > nowMs) out.push({ id, title, type, at, challenge });
            }
        };

        for (const t of this.weekly.tasks()) {
            const type = t.alarm?.type;
            const time = t.alarm?.time;
            if (t.completed || !t.date) continue;
            if ((type === 'reminder' || type === 'persistent_alarm') && time) {
                add(t.id, t.title, type, t.date, time, this.challengeFor(type, t.alarm, forPush));
            }
        }

        const addMonth = (monthKey: string, data: Record<string, StoredMonthEvent[]>) => {
            for (const [day, list] of Object.entries(data ?? {})) {
                const dateStr = `${monthKey}-${day.padStart(2, '0')}`;
                for (const raw of list ?? []) {
                    const ev = normalizeMonthEvent(raw);
                    if (ev.alarm.type === 'none' || !ev.alarm.time) continue;
                    add(`${MONTH_ID_PREFIX}${dateStr}:${ev.alarm.time}:${ev.title}`, ev.title, ev.alarm.type, dateStr, ev.alarm.time,
                        this.challengeFor(ev.alarm.type, ev.alarm, forPush));
                }
            }
        };
        addMonth(this.todayMonthKey(), this.monthEvents.data());
        addMonth(this.nextMonthKey(), this.nextMonthEvents.data());

        return out;
    }

    // التحدي بيشتغل على الفون بس (الموقع ممكن مفيش كاميرا)، ومع منبه ملح،
    // ولو واحد من التحديات مسح كود لازم يكون في كود متسجّل
    private wantsChallenge(type: AlarmItem['type'], list: ConfirmChallengeType[]): boolean {
        return type === 'persistent_alarm'
            && list.length > 0
            && this.native.isNative
            && (!list.includes('scan') || this.wakeCode.hasCode());
    }

    // forPush: الموقع بيبعت المنبه للفون، والفون هو اللي بيدير التحديات
    private challengeFor(
        type: AlarmItem['type'],
        alarm: { challenge?: AlarmChallenge; challenges?: unknown; confirmations?: unknown } | undefined,
        forPush: boolean
    ): boolean {
        const list = challengesOf(alarm);
        if (forPush) return type === 'persistent_alarm' && list.length > 0;
        return this.wantsChallenge(type, list);
    }

    // '2026-12-16' + '09:30' -> وقت بالملي ثانية
    private dateTimeMs(dateStr: string, time: string): number | null {
        const d = /^(\d{4})-(\d{2})-(\d{2})$/.exec(dateStr);
        const t = /^(\d{1,2}):(\d{2})$/.exec(time);
        if (!d || !t) return null;
        return new Date(Number(d[1]), Number(d[2]) - 1, Number(d[3]), Number(t[1]), Number(t[2]), 0, 0).getTime();
    }

    private monthKeyOf(d: Date): string {
        return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
    }

    private alarmTimeMs(time: string | null | undefined, now: Date): number | null {
        if (!time) return null;

        const match = /^(\d{1,2}):(\d{2})$/.exec(time);
        if (!match) return null;

        const at = new Date(now);
        at.setHours(Number(match[1]), Number(match[2]), 0, 0);
        return at.getTime();
    }

    private fire(task: AlarmItem): void {
        const persistent = task.type === 'persistent_alarm';

        this.snoozedAlerts.update(list => list.filter(sn => sn.taskId !== task.id));
        this.activeAlerts.update(list =>
            list.some(a => a.taskId === task.id)
                ? list
                : [...list, {
                    taskId: task.id,
                    title: task.title,
                    time: this.currentTimeLabel(),
                    originalTime: this.to12h(task.time),
                    persistent,
                    challenge: task.challenge,
                    ...this.challengeInfo(task)
                }]
        );

        // على الفون: النظام هو اللي بيشغّل الصوت، فنكتفي بالبانر هنا
        const nativeHandlesSound = this.native.active();

        if (persistent) {
            this.updateRinging();
        } else if (!nativeHandlesSound) {
            this.sound.playReminder();
        }

        if (!nativeHandlesSound && this.permission() === 'granted') {
            try {
                const n = new Notification(persistent ? '⏰ منبه سكينة' : '🌿 تذكير من سكينة', {
                    body: task.title,
                    tag: task.id,
                    requireInteraction: persistent
                });
                n.onclick = () => {
                    window.focus();
                    n.close();
                };
            } catch (err) {
                console.warn('تعذر عرض الإشعار:', err);
            }
        }
    }

    // نوع التحدي الحالي ورقم الخطوة (0 = التحدي الأول، 1.. = تأكيدات)
    private challengeInfo(task: AlarmItem): Partial<ReminderAlert> {
        if (!task.challenge) return {};
        const step = this.state[task.id]?.step ?? 0;
        const challengeType: ConfirmChallengeType = task.challenges[step] ?? 'scan';
        return { challengeType, step, totalSteps: task.challenges.length };
    }

    private currentTimeLabel(): string {
        const d = new Date();
        return this.to12h(`${d.getHours()}:${String(d.getMinutes()).padStart(2, '0')}`);
    }

    // 21:03 -> 9:03 م
    private to12h(time24: string): string {
        const match = /^(\d{1,2}):(\d{2})$/.exec(time24);
        if (!match) return time24;
        const hours = Number(match[1]);
        const suffix = hours >= 12 ? 'م' : 'ص';
        return `${hours % 12 || 12}:${match[2]} ${suffix}`;
    }

    // المنبه الملح بيرن (بالنغمة اللي اخترتيها) لحد ما المستخدمة توقفه
    private updateRinging(): void {
        // منبه التحدي على الفون بيرن من النيتف (خدمة الرنين)، فالتطبيق مبيشغّلش صوته هو كمان
        const needsRinging = !this.native.active()
            && this.activeAlerts().some(a => a.persistent && !(this.native.isNative && a.challenge));

        if (needsRinging && !this.isRinging) {
            this.isRinging = true;
            this.sound.startPersistent();
        } else if (!needsRinging && this.isRinging) {
            this.isRinging = false;
            this.sound.stopPersistent();
        }
    }

    // الحالة بتتحفظ باليوم عشان ما يتكررش التنبيه لو عملتي refresh
    private loadStateFor(today: string): void {
        if (this.stateDate === today) return;
        this.stateDate = today;
        try {
            this.state = JSON.parse(localStorage.getItem(`sakeena_fired_alarms_${today}`) ?? '{}');
        } catch {
            this.state = {};
        }
        try {
            this.snoozedAlerts.set(
                JSON.parse(localStorage.getItem(`sakeena_snoozed_alarms_${today}`) ?? '[]')
            );
        } catch {
            this.snoozedAlerts.set([]);
        }
        // نمسح حالات الأيام اللي فاتت
        Object.keys(localStorage)
            .filter(k =>
                (k.startsWith('sakeena_fired_alarms_') || k.startsWith('sakeena_snoozed_alarms_'))
                && !k.endsWith(today))
            .forEach(k => localStorage.removeItem(k));
    }

    private saveState(): void {
        if (!this.stateDate) return;
        const fired = JSON.stringify(this.state);
        const snoozed = JSON.stringify(this.snoozedAlerts());
        // الفحص بقى كل ثانية، فمنكتبش في التخزين إلا لو في تغيير فعلاً
        if (fired === this.lastSavedFired && snoozed === this.lastSavedSnoozed) return;
        this.lastSavedFired = fired;
        this.lastSavedSnoozed = snoozed;
        localStorage.setItem(`sakeena_fired_alarms_${this.stateDate}`, fired);
        localStorage.setItem(`sakeena_snoozed_alarms_${this.stateDate}`, snoozed);
    }

    ngOnDestroy(): void {
        if (this.timerId) clearInterval(this.timerId);
        this.sound.stopPersistent();
    }
}