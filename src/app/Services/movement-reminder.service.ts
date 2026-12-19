import { Injectable, OnDestroy, computed, effect, inject, signal, untracked } from '@angular/core';
import { WeeklyPlannerService } from './weekly-planner.service';
import { AlarmSoundService } from './alarm-sound.service';
import { NativeAlarmService } from './native-alarm.service';
import {
    MOVEMENT_MESSAGES,
    MOVEMENT_SNOOZE_MINUTES,
    MOVEMENT_WORK_MINUTES,
    MovementAlert,
    MovementMessage,
    MovementNativeAlarm
} from '../Models/movement-reminder';

const WORK_MS = MOVEMENT_WORK_MINUTES * 60_000;
const SNOOZE_MS = MOVEMENT_SNOOZE_MINUTES * 60_000;
const GRACE_MS = 3 * 60_000;          // فجوة أقل من 3 دقايق ما تقطعش الشغل المتواصل
const NATIVE_COUNT = 4;               // عدد تنبيهات الفون المجدولة قدام (كل 45 دقيقة)
const INDEX_KEY = 'sakeena_move_msg_index';

/**
 * تذكير الحركة: بيحسب وقت الشغل المتواصل، وكل 45 دقيقة بيطلّع رسالة مختلفة
 * (مية / حركة / ورد / تسبيح / صلاة على النبي). من غير أي سيرفر.
 *
 * بيعتبر إنك شغالة لما:
 *  - الموقع/التطبيق مفتوح (حتى لو في الخلفية وإنتي شغالة في برنامج تاني)، أو
 *  - تايمر التركيز شغال.
 * استراحة البومودورو، أو نوم الجهاز / قفل التاب أكتر من 3 دقايق بتصفّر العدّاد.
 */
@Injectable({
    providedIn: 'root'
})
export class MovementReminderService implements OnDestroy {
    private weekly = inject(WeeklyPlannerService);
    private sound = inject(AlarmSoundService);
    private native = inject(NativeAlarmService);

    // التنبيه الظاهر دلوقتي (null = مفيش)
    readonly alert = signal<MovementAlert | null>(null);
    // وقت التنبيه الجاي (0 = مفيش جلسة شغل شغالة)
    readonly dueAt = signal<number>(0);

    private sessionStart = 0;
    private lastWorkingAt = 0;
    private lastTickAt = Date.now();
    private messageIndex = this.loadIndex();
    private timerId: ReturnType<typeof setInterval> | null = null;

    // تايمر التركيز شغال / استراحة بومودورو شغالة
    private readonly timerFocusing = computed(() => this.weekly.isRunning() && this.weekly.timerMode() === 'focus');
    private readonly onBreak = computed(() => this.weekly.isRunning() && this.weekly.timerMode() !== 'focus');

    constructor() {
        // الفون: أزرار "قمت ✓" / "بعد 10 دقايق" اللي في الإشعار
        this.native.onMovementAction(action => {
            if (action === 'moved') this.moved();
            else this.later();
        });

        this.timerId = setInterval(() => this.tick(), 1000);

        // لما التايمر يشتغل أو الميعاد يتغير: نسجّل إشعارات الفون (بترن والشاشة مقفولة)
        effect(() => {
            const focusing = this.timerFocusing();
            const due = this.dueAt();
            untracked(() => this.syncNative(focusing, due));
        });
    }

    // "قمت ✓": العدّاد يبدأ من الأول
    moved(): void {
        this.alert.set(null);
        this.startSession(Date.now());
    }

    // "بعد 10 دقايق"
    later(): void {
        this.alert.set(null);
        if (!this.sessionStart) this.startSession(Date.now());
        this.dueAt.set(Date.now() + SNOOZE_MS);
    }

    // ==================== العدّاد ====================
    private tick(): void {
        const now = Date.now();
        const gap = now - this.lastTickAt;
        this.lastTickAt = now;

        // في استراحة بومودورو: ده نفسه الحركة، فنصفّر
        if (this.onBreak()) {
            this.endSession();
            return;
        }

        const focusing = this.timerFocusing();

        // الجهاز كان نايم / التطبيق كان واقف فترة طويلة من غير تايمر: نبدأ من جديد
        if (!focusing && gap > GRACE_MS && this.sessionStart) this.endSession();

        if (!this.sessionStart) this.startSession(now);
        this.lastWorkingAt = now;
        const due = this.dueAt();
        if (due && now >= due && !this.alert()) this.fire(now);
    }

    private startSession(now: number): void {
        this.sessionStart = now;
        this.lastWorkingAt = now;
        this.dueAt.set(now + WORK_MS);
    }

    private endSession(): void {
        this.sessionStart = 0;
        this.lastWorkingAt = 0;
        this.alert.set(null);
        if (this.dueAt() !== 0) this.dueAt.set(0);
    }

    private fire(now: number): void {
        const message = this.messageAt(this.messageIndex);
        this.messageIndex++;
        this.saveIndex();

        const minutes = Math.max(1, Math.round((now - this.sessionStart) / 60_000));
        this.alert.set({ message, minutes, at: now });
        // لو تجاهلتيه، نفكّرك تاني بعد 45 دقيقة برسالة مختلفة
        this.dueAt.set(now + WORK_MS);

        this.sound.playReminder();
        this.showBrowserNotification(message, minutes);
    }

    // إشعار المتصفح بيظهر بس لو التاب مش قدامك (على الفون النظام هو اللي بيعرض)
    private showBrowserNotification(message: MovementMessage, minutes: number): void {
        if (this.native.isNative) return;
        if (document.visibilityState === 'visible') return;
        if (!('Notification' in window) || Notification.permission !== 'granted') return;
        try {
            new Notification(`${message.icon} ${message.title}`, {
                body: `بقالك ${minutes} دقيقة شغالة. ${message.text}`
            });
        } catch { /* بعض المتصفحات مش بتسمح */ }
    }

    // ==================== الفون ====================
    private syncNative(focusing: boolean, due: number): void {
        if (!this.native.isNative) return;
        const items: MovementNativeAlarm[] = [];
        if (focusing && due) {
            for (let k = 0; k < NATIVE_COUNT; k++) {
                items.push({ at: due + k * WORK_MS, message: this.messageAt(this.messageIndex + k) });
            }
        }
        this.native.syncMovement(items);
    }

    // ==================== الرسائل ====================
    private messageAt(index: number): MovementMessage {
        return MOVEMENT_MESSAGES[index % MOVEMENT_MESSAGES.length];
    }

    // أول مرة نبدأ من رسالة عشوائية، وبعدها بالترتيب عشان ما تتكررش ورا بعض
    private loadIndex(): number {
        try {
            const raw = localStorage.getItem(INDEX_KEY);
            const n = raw === null ? NaN : Number(raw);
            if (Number.isFinite(n) && n >= 0) return n;
        } catch { /* مش مهم */ }
        return Math.floor(Math.random() * MOVEMENT_MESSAGES.length);
    }

    private saveIndex(): void {
        try {
            localStorage.setItem(INDEX_KEY, String(this.messageIndex));
        } catch { /* مش مهم */ }
    }

    ngOnDestroy(): void {
        if (this.timerId) clearInterval(this.timerId);
    }
}