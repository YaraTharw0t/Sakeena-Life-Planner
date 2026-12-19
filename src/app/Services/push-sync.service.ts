import { Injectable, inject } from '@angular/core';
import { Capacitor } from '@capacitor/core';
import { environment } from '../../environments/environment';
import { NativeAlarm } from '../Models/native-alarm';
import { AuthService } from './auth.service';

const SENT_KEY = 'sakeena_push_sent';     // المنبهات اللي الفون عارفها (keys بتاعة id@وقت)
const DEBOUNCE_MS = 1500;
const MAX_CHUNK_BYTES = 3000;              // حد الـ Worker/FCM حوالي 3.5KB للرسالة الواحدة
const MAX_TITLE = 100;

type SetAlarm = { id: string; title: string; type: NativeAlarm['type']; at: number; challenge?: boolean };

/**
 * على الموقع (اللاب) بس: لما المنبهات تتغير بيبعت الفرق للـ Worker،
 * والـ Worker يبعت push لفونك فيجدولها والتطبيق مقفول.
 * على الفون نفسه مفيش أي تأثير (هو بيجدول لنفسه).
 */
@Injectable({
    providedIn: 'root'
})
export class PushSyncService {
    private auth = inject(AuthService);

    private timer: ReturnType<typeof setTimeout> | null = null;
    private latest: NativeAlarm[] = [];
    private running = false;
    private dirty = false;

    private get baseUrl(): string {
        return String((environment as any).aiProxyUrl ?? '').replace(/\/+$/, '');
    }

    // بتتنادى بالقائمة الكاملة للمنبهات الجاية (بعد كل تغيير)
    sync(alarms: NativeAlarm[]): void {
        if (Capacitor.isNativePlatform() || !this.baseUrl) return;
        this.latest = alarms;
        if (this.timer) clearTimeout(this.timer);
        this.timer = setTimeout(() => void this.flush(), DEBOUNCE_MS);
    }

    private async flush(): Promise<void> {
        if (this.running) { this.dirty = true; return; }
        this.running = true;
        try {
            await this.doFlush();
        } catch (err) {
            console.warn('تعذر إرسال المنبهات للفون:', err);
        } finally {
            this.running = false;
            if (this.dirty) { this.dirty = false; this.sync(this.latest); }
        }
    }

    private async doFlush(): Promise<void> {
        const token = await this.auth.getIdToken();
        if (!token) return;

        const now = Date.now();
        const current = new Map<string, NativeAlarm>();
        for (const a of this.latest) current.set(this.keyOf(a), a);

        const previous = this.loadSent();
        // أول مرة: الفون عنده المنبهات الحالية بالفعل (اتسجلت لما التطبيق اتفتح)، فنبدأ من هنا
        if (previous === null) {
            this.saveSent([...current.keys()]);
            return;
        }

        const prevSet = new Set(previous);
        const added = [...current.entries()].filter(([k]) => !prevSet.has(k)).map(([, a]) => a);
        // الملغي = كان مبعوت وبقى مش موجود وميعاده لسه ما جاش (اللي فات وقته بيختفي لوحده)
        const removed = previous.filter(k => !current.has(k) && this.atOf(k) > now + 5000);

        if (added.length === 0 && removed.length === 0) {
            this.saveSent([...current.keys()]);
            return;
        }

        for (const chunk of this.chunk(removed, k => k.length + 4)) {
            if (!(await this.post(token, { kind: 'cancel', keys: chunk }))) return;
        }

        const payloads: SetAlarm[] = added.map(a => ({
            id: a.id,
            title: a.title.slice(0, MAX_TITLE),
            type: a.type,
            at: a.at,
            challenge: a.challenge === true
        }));
        for (const chunk of this.chunk(payloads, a => JSON.stringify(a).length + 4)) {
            if (!(await this.post(token, { kind: 'set', alarms: chunk }))) return;
        }

        // اتبعت كله بنجاح
        this.saveSent([...current.keys()]);
    }

    // بيقسّم القايمة لأجزاء كل جزء مش أكبر من الحد (بالبايت التقريبي) وأقل من 25 عنصر
    private chunk<T>(items: T[], size: (item: T) => number): T[][] {
        const out: T[][] = [];
        let cur: T[] = [];
        let bytes = 0;
        for (const item of items) {
            // العربي في JSON بيتحسب بحد أقصى 3 بايت للحرف، فنضرب في 3 للأمان
            const s = size(item) * 3;
            if (cur.length > 0 && (bytes + s > MAX_CHUNK_BYTES || cur.length >= 25)) {
                out.push(cur);
                cur = [];
                bytes = 0;
            }
            cur.push(item);
            bytes += s;
        }
        if (cur.length) out.push(cur);
        return out;
    }

    private async post(token: string, body: unknown): Promise<boolean> {
        try {
            const res = await fetch(`${this.baseUrl}/push`, {
                method: 'POST',
                headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
                body: JSON.stringify(body)
            });
            if (!res.ok) console.warn('الـ Worker رفض طلب الـ push:', res.status);
            return res.ok;
        } catch {
            return false;
        }
    }

    // نفس مفتاح NativeAlarmService: id@الوقت
    private keyOf(a: NativeAlarm): string {
        return `${a.id}@${a.at}`;
    }

    private atOf(key: string): number {
        return Number(key.slice(key.lastIndexOf('@') + 1));
    }

    private loadSent(): string[] | null {
        try {
            const raw = localStorage.getItem(SENT_KEY);
            if (!raw) return null;
            const parsed = JSON.parse(raw);
            return Array.isArray(parsed) ? parsed.filter(k => typeof k === 'string') : null;
        } catch {
            return null;
        }
    }

    private saveSent(keys: string[]): void {
        try {
            localStorage.setItem(SENT_KEY, JSON.stringify(keys));
        } catch { /* مش مهم */ }
    }
}