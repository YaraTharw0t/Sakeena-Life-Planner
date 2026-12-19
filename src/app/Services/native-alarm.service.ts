import { Injectable, inject, signal } from '@angular/core';
import { Capacitor } from '@capacitor/core';
import { LocalNotifications, LocalNotificationSchema } from '@capacitor/local-notifications';
import { AlarmSoundService } from './alarm-sound.service';
import { CustomToneService } from './custom-tone.service';
import { AlarmRingService } from './alarm-ring.service';
import { NativeAlarm } from '../Models/native-alarm';
import { RingAlarm } from '../Models/alarm-ring';
import { MovementNativeAlarm } from '../Models/movement-reminder';

type BuiltInTone = 'classic' | 'digital' | 'bell' | 'siren' | 'gentle';
type NativeTone = BuiltInTone | 'custom';

const CHANNEL_VERSION = 'v1';          // لو غيرنا ملفات الصوت لازم نغيّره (قنوات أندرويد مش بتتعدل)
const SOURCE = 'sakeena';
const MAX_SCHEDULED = 200;             // أقصى عدد منبهات متسجلة في النظام في نفس الوقت
const EXACT_PROMPT_KEY = 'sakeena_exact_alarm_prompted';
const ACTION_TYPE_ALARM = 'sakeena_alarm_actions';   // أزرار تمام / تأجيل على إشعار المنبه الملح

const ACTION_TYPE_MOVE = 'sakeena_move_actions';     // أزرار قمت / بعد 10 دقايق على إشعار تذكير الحركة
const KIND_MOVEMENT = 'movement';

export type NativeAlarmAction = 'done' | 'snooze';
export type NativeMovementAction = 'moved' | 'later';

const TONE_LABELS: Record<BuiltInTone, string> = {
    classic: 'كلاسيك',
    digital: 'ديجيتال',
    bell: 'جرس',
    siren: 'سارينة',
    gentle: 'هادئ'
};

/**
 * بيسجّل المنبهات في نظام الأندرويد نفسه (LocalNotifications)
 * عشان ترن حتى لو التطبيق مقفول. على الموقع (المتصفح) مفيش أي تأثير.
 */
@Injectable({
    providedIn: 'root'
})
export class NativeAlarmService {
    private sound = inject(AlarmSoundService);
    private customTone = inject(CustomToneService);
    private ring = inject(AlarmRingService);

    readonly isNative = Capacitor.isNativePlatform() && Capacitor.getPlatform() === 'android';

    // true لما الإذن متاح والمنبهات بتتسجل في النظام فعلاً
    readonly active = signal<boolean>(false);

    private initPromise: Promise<boolean> | null = null;
    private listenerAdded = false;
    private actionHandler: ((alarmId: string, action: NativeAlarmAction) => void) | null = null;
    private pendingActions: Array<{ alarmId: string; action: NativeAlarmAction }> = [];
    private movementHandler: ((action: NativeMovementAction) => void) | null = null;
    private pendingMovement: NativeMovementAction[] = [];
    private lastMovementSignature = '';
    private lastSignature = '';
    private queue: Promise<void> = Promise.resolve();

    // ==================== التجهيز: الإذن + القنوات ====================
    init(): Promise<boolean> {
        if (!this.isNative) return Promise.resolve(false);
        if (!this.initPromise) this.initPromise = this.doInit();
        return this.initPromise;
    }

    // بتستقبل اللي يحصل لما المستخدمة تدوس تمام / تأجيل في الإشعار
    onAction(handler: (alarmId: string, action: NativeAlarmAction) => void): void {
        this.actionHandler = handler;
        const queued = this.pendingActions;
        this.pendingActions = [];
        queued.forEach(a => handler(a.alarmId, a.action));
    }

    // أزرار إشعار تذكير الحركة
    onMovementAction(handler: (action: NativeMovementAction) => void): void {
        this.movementHandler = handler;
        const queued = this.pendingMovement;
        this.pendingMovement = [];
        queued.forEach(a => handler(a));
    }

    private addActionListener(): void {
        if (this.listenerAdded) return;
        this.listenerAdded = true;

        LocalNotifications.addListener('localNotificationActionPerformed', event => {
            const action = event.actionId;

            // إشعار تذكير الحركة
            if (event.notification?.extra?.kind === KIND_MOVEMENT) {
                if (action !== 'moved' && action !== 'later') return;
                if (this.movementHandler) this.movementHandler(action);
                else this.pendingMovement.push(action);
                return;
            }

            const alarmId = event.notification?.extra?.alarmId as string | undefined;
            // ضغطة عادية على الإشعار بس بتفتح التطبيق
            if ((action !== 'done' && action !== 'snooze') || !alarmId) return;

            if (this.actionHandler) this.actionHandler(alarmId, action);
            else this.pendingActions.push({ alarmId, action });
        }).catch(err => console.warn('تعذر تسجيل أزرار الإشعار:', err));
    }

    private async doInit(): Promise<boolean> {
        try {
            this.addActionListener();
            let perm = await LocalNotifications.checkPermissions();
            if (perm.display !== 'granted') {
                perm = await LocalNotifications.requestPermissions();
            }
            if (perm.display !== 'granted') {
                console.warn('إذن الإشعارات مرفوض، المنبهات هتشتغل والتطبيق مفتوح بس.');
                return false;
            }

            await this.createChannels();
            await LocalNotifications.registerActionTypes({
                types: [{
                    id: ACTION_TYPE_ALARM,
                    actions: [
                        { id: 'done', title: 'تمام ✓' },
                        { id: 'snooze', title: 'تأجيل 😴' }
                    ]
                }, {
                    id: ACTION_TYPE_MOVE,
                    actions: [
                        { id: 'moved', title: 'قمت ✓' },
                        { id: 'later', title: 'بعد 10 دقايق' }
                    ]
                }]
            });
            await this.askExactAlarms();
            this.active.set(true);
            return true;
        } catch (err) {
            console.warn('تعذر تجهيز المنبهات في النظام:', err);
            return false;
        }
    }

    private async createChannels(): Promise<void> {
        const common = { importance: 5 as const, visibility: 1 as const, vibration: true, lights: true };

        await LocalNotifications.createChannel({
            id: `sakeena_reminder_${CHANNEL_VERSION}`,
            name: 'تذكيرات سكينة',
            description: 'تذكير بنغمة قصيرة',
            sound: 'sakeena_reminder.ogg',
            ...common
        });

        for (const tone of Object.keys(TONE_LABELS) as BuiltInTone[]) {
            await LocalNotifications.createChannel({
                id: this.alarmChannelId(tone),
                name: `منبه سكينة (${TONE_LABELS[tone]})`,
                description: 'المنبه الملح اللي بيتكرر لحد ما توقفيه',
                sound: `sakeena_${tone}.ogg`,
                ...common
            });
        }
    }

    // أندرويد 12+: لازم المستخدمة تسمح بـ "المنبهات والتذكيرات" عشان المنبه يرن في ثانيته بالظبط
    private async askExactAlarms(): Promise<void> {
        const exact = await LocalNotifications.checkExactNotificationSetting();
        if (exact.exact_alarm === 'granted') return;

        // نفتح شاشة الإعدادات مرة واحدة بس
        if (localStorage.getItem(EXACT_PROMPT_KEY)) return;
        localStorage.setItem(EXACT_PROMPT_KEY, '1');
        await LocalNotifications.changeExactNotificationSetting();
    }

    // ==================== المزامنة ====================
    // بياخد القائمة الكاملة للمنبهات الجاية ويخلي نظام الأندرويد مطابق ليها
    sync(alarms: NativeAlarm[]): void {
        if (!this.isNative) return;

        this.queue = this.queue
            .then(async () => {
                if (!(await this.init())) return;

                const tone = this.nativeTone();
                const now = Date.now();
                const upcoming = alarms
                    .filter(a => a.at > now + 2000)
                    .sort((a, b) => a.at - b.at)
                    .slice(0, MAX_SCHEDULED);

                // لو مفيش أي تغيير عن آخر مرة ما نعملش حاجة
                const signature = JSON.stringify([tone, this.customTone.channelId(), upcoming.map(a => [a.id, a.type, a.at, a.title, !!a.challenge])]);
                if (signature === this.lastSignature) return;

                // منبهات التحدي: رنين متواصل من النيتف (أول ميعاد بس لكل منبه، من غير تكرار كل 3 دقايق)
                const ringMap = new Map<string, RingAlarm>();
                const regular: NativeAlarm[] = [];
                for (const a of upcoming) {
                    if (a.type === 'persistent_alarm' && a.challenge) {
                        if (!ringMap.has(a.id)) ringMap.set(a.id, { id: a.id, title: a.title, at: a.at });
                    } else {
                        regular.push(a);
                    }
                }
                await this.ring.schedule([...ringMap.values()]);

                const pending = await LocalNotifications.getPending();
                const mine = pending.notifications.filter(n => n.extra?.kind !== KIND_MOVEMENT);
                if (mine.length > 0) {
                    await LocalNotifications.cancel({
                        notifications: mine.map(n => ({ id: n.id }))
                    });
                }
                if (regular.length > 0) {
                    await LocalNotifications.schedule({
                        notifications: regular.map(a => this.toNotification(a, tone))
                    });
                }
                this.lastSignature = signature;
            })
            .catch(err => console.warn('تعذرت مزامنة المنبهات مع النظام:', err));
    }

    // إشعارات تذكير الحركة (بتتبدّل لوحدها من غير ما تلمس المنبهات)
    syncMovement(items: MovementNativeAlarm[]): void {
        if (!this.isNative) return;

        this.queue = this.queue
            .then(async () => {
                if (!(await this.init())) return;

                const now = Date.now();
                const upcoming = items.filter(i => i.at > now + 2000).sort((a, b) => a.at - b.at);

                const signature = JSON.stringify(upcoming.map(i => [i.at, i.message.id]));
                if (signature === this.lastMovementSignature) return;

                const pending = await LocalNotifications.getPending();
                const mine = pending.notifications.filter(n => n.extra?.kind === KIND_MOVEMENT);
                if (mine.length > 0) {
                    await LocalNotifications.cancel({ notifications: mine.map(n => ({ id: n.id })) });
                }
                if (upcoming.length > 0) {
                    await LocalNotifications.schedule({
                        notifications: upcoming.map(i => ({
                            id: this.numericId(`move@${i.at}`),
                            title: `${i.message.icon} ${i.message.title}`,
                            body: i.message.text,
                            schedule: { at: new Date(i.at), allowWhileIdle: true },
                            channelId: `sakeena_reminder_${CHANNEL_VERSION}`,
                            smallIcon: 'ic_stat_sakeena',
                            iconColor: '#2C4D35',
                            actionTypeId: ACTION_TYPE_MOVE,
                            extra: { source: SOURCE, kind: KIND_MOVEMENT }
                        }))
                    });
                }
                this.lastMovementSignature = signature;
            })
            .catch(err => console.warn('تعذرت مزامنة تذكيرات الحركة:', err));
    }

    // بيشيل الإشعارات اللي ظهرت في شريط الإشعارات (بعد "تمام" أو "تأجيل")
    clearDelivered(): void {
        if (!this.isNative || !this.active()) return;
        LocalNotifications.removeAllDeliveredNotifications().catch(() => { /* مش مهم */ });
    }

    // بيعرّف النيتف بالنغمة المختارة وكود الصحيان، عشان المنبهات اللي بتيجي بـ push تتجدول بنفس الإعدادات
    syncPushConfig(hasWakeCode: boolean): void {
        if (!this.isNative) return;
        void this.customTone.setPushConfig(this.nativeTone(), hasWakeCode);
    }

    // بيوقف الرنين المتواصل (بعد مسح الكود بنجاح)
    stopRing(): void {
        void this.ring.stop();
    }

    // لو المستخدمة محتاجة تفتح إعداد "المنبهات والتذكيرات" تاني
    openExactSettings(): void {
        if (!this.isNative) return;
        LocalNotifications.changeExactNotificationSetting().catch(() => { /* مش مهم */ });
    }

    // ==================== أدوات داخلية ====================
    private toNotification(a: NativeAlarm, tone: NativeTone): LocalNotificationSchema {
        const persistent = a.type === 'persistent_alarm';
        return {
            id: this.numericId(`${a.id}@${a.at}`),
            title: persistent ? '⏰ منبه سكينة' : '🌿 تذكير من سكينة',
            body: a.title,
            schedule: { at: new Date(a.at), allowWhileIdle: true },
            channelId: persistent ? this.alarmChannelId(tone) : `sakeena_reminder_${CHANNEL_VERSION}`,
            smallIcon: 'ic_stat_sakeena',
            iconColor: '#2C4D35',
            // المنبه اللي عليه تحدي من غير أزرار: التوقيف بيتم بمسح الكود جوه التطبيق
            actionTypeId: persistent && !a.challenge ? ACTION_TYPE_ALARM : undefined,
            extra: { source: SOURCE, alarmId: a.id }
        };
    }

    private alarmChannelId(tone: NativeTone): string {
        if (tone === 'custom') return this.customTone.channelId();
        return `sakeena_alarm_${tone}_${CHANNEL_VERSION}`;
    }

    // النغمة المرفوعة بتشتغل لو اتسجلت في النظام (قناتها موجودة)، غير كده بنستخدم الكلاسيك
    private nativeTone(): NativeTone {
        const selected = this.sound.selected();
        if (selected !== 'custom') return selected;
        return this.customTone.channelId() ? 'custom' : 'classic';
    }

    // رقم ثابت لكل منبه (النظام بيطلب رقم صحيح)
    private numericId(key: string): number {
        let hash = 2166136261;
        for (let i = 0; i < key.length; i++) {
            hash ^= key.charCodeAt(i);
            hash = Math.imul(hash, 16777619);
        }
        return ((hash >>> 0) % 2147483646) + 1;
    }
}