import { Injectable, OnDestroy, computed, effect, inject, signal, untracked } from '@angular/core';
import { WeeklyPlannerService } from './weekly-planner.service';
import { PlannerTask } from '../Models/weekly-planner';
import { AlarmSoundService } from './alarm-sound.service';
import { ReminderAlert, SnoozedAlert, FireState } from '../Models/reminder';
import { PlannerCloudService } from './planner-cloud.service';
import { StoredMonthEvent, normalizeMonthEvent } from '../Models/month-event';

// عنصر منبه موحد: مهمة أسبوعية أو موعد من التقويم الشهري
interface AlarmItem {
    id: string;
    title: string;
    type: 'reminder' | 'persistent_alarm';
    time: string; // HH:mm
}

const MONTH_ID_PREFIX = 'month:';

@Injectable({
    providedIn: 'root'
})
export class ReminderService implements OnDestroy {
    private weekly = inject(WeeklyPlannerService);
    private sound = inject(AlarmSoundService);
    private cloud = inject(PlannerCloudService);

    // مواعيد الشهر الحالي (الفعلي، مش الشهر المعروض في التقويم)
    private todayMonthKey = signal<string>(this.monthKeyOf(new Date()));
    private monthEvents = this.cloud.createSyncedState<Record<string, StoredMonthEvent[]>>({
        cloudPath: computed(() => `calendarEvents/${this.todayMonthKey()}`),
        localStorageKey: computed(() => `sakeena_month_events_${this.todayMonthKey()}`),
        defaultValue: () => ({})
    });

    private readonly CHECK_EVERY_MS = 1_000;     // فحص كل ثانية عشان التنبيه يرن في لحظته
    private readonly REPEAT_EVERY_MS = 3 * 60_000;   // المنبه الملح بيتكرر كل 3 دقايق
    private readonly MISSED_AFTER_MS = 120 * 60_000; // بعد ساعتين نعتبره فات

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
        this.timerId = setInterval(() => this.check(), this.CHECK_EVERY_MS);
        this.check();

        // أي تغيير في المهام (check / حذف / إضافة) يتفحص فوراً، فالصوت يقف أول ما تعملي check
        effect(() => {
            this.weekly.tasks();
            this.monthEvents.data();
            untracked(() => this.check());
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
    }

    private check(): void {
        const now = new Date();
        const today = this.weekly.formatDate(now);
        this.loadStateFor(today);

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
        this.activeAlerts.update(list => list.filter(a => isLive(a.taskId)));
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
            if (nowMs - alarmMs > this.MISSED_AFTER_MS) {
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

    // مهام اليوم اللي ليها منبه + مواعيد التقويم الشهري اللي ليها منبه
    private todayItems(tasks: PlannerTask[], today: string, now: Date): AlarmItem[] {
        const items: AlarmItem[] = [];

        for (const t of tasks) {
            if (t.date !== today || t.completed) continue;
            const type = t.alarm?.type;
            const time = t.alarm?.time;
            if ((type === 'reminder' || type === 'persistent_alarm') && time) {
                items.push({ id: t.id, title: t.title, type, time });
            }
        }

        const dayEvents = this.monthEvents.data()[String(now.getDate())] ?? [];
        for (const raw of dayEvents) {
            const ev = normalizeMonthEvent(raw);
            if (ev.alarm.type === 'none' || !ev.alarm.time) continue;
            items.push({
                id: `${MONTH_ID_PREFIX}${today}:${ev.alarm.time}:${ev.title}`,
                title: ev.title,
                type: ev.alarm.type,
                time: ev.alarm.time
            });
        }
        return items;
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
                    persistent
                }]
        );

        if (persistent) {
            this.updateRinging();
        } else {
            this.sound.playReminder();
        }

        if (this.permission() === 'granted') {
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
        const needsRinging = this.activeAlerts().some(a => a.persistent);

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