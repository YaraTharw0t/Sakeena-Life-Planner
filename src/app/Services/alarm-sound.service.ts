import { Injectable, computed, inject, signal } from '@angular/core';
import { ToneId, ToneOption } from '../Models/alarm-sound';
import { CustomToneService } from './custom-tone.service';

@Injectable({
    providedIn: 'root'
})
export class AlarmSoundService {
    private customTone = inject(CustomToneService);

    readonly tones: ToneOption[] = [
        { id: 'classic', label: 'كلاسيك' },
        { id: 'digital', label: 'ديجيتال' },
        { id: 'bell', label: 'جرس' },
        { id: 'siren', label: 'سارينة' },
        { id: 'gentle', label: 'هادئ' }
    ];

    readonly MAX_CUSTOM_BYTES = 2 * 1024 * 1024; // 2 ميجا

    private readonly TONE_KEY = 'sakeena_alarm_tone';
    private readonly NAME_KEY = 'sakeena_alarm_custom_name';
    private readonly DB_NAME = 'sakeena_audio_db';
    private readonly STORE = 'files';
    private readonly FILE_KEY = 'alarm';
    private readonly LOOP_EVERY_MS = 4000;

    readonly customName = signal<string>(localStorage.getItem(this.NAME_KEY) ?? '');
    readonly selected = signal<ToneId>(this.loadSelected());
    readonly error = signal<string | null>(null);

    // قناة النغمة المرفوعة على الفون (بتتغير لما ترفعي نغمة جديدة، فمنبهات النظام بتتسجل من جديد)
    readonly customChannel = computed(() => this.customTone.channelId());

    private ctx: AudioContext | null = null;
    private loopTimer: ReturnType<typeof setInterval> | null = null;
    private loopAudio: HTMLAudioElement | null = null;
    private previewAudio: HTMLAudioElement | null = null;
    private previewTimer: ReturnType<typeof setTimeout> | null = null;

    // ==================== الاختيار ====================
    setTone(id: ToneId): void {
        if (id === 'custom' && !this.customName()) return;
        this.selected.set(id);
        localStorage.setItem(this.TONE_KEY, id);
    }

    private loadSelected(): ToneId {
        const saved = localStorage.getItem(this.TONE_KEY) as ToneId | null;
        const valid = ['classic', 'digital', 'bell', 'siren', 'gentle', 'custom'];
        if (!saved || !valid.includes(saved)) return 'classic';
        if (saved === 'custom' && !localStorage.getItem(this.NAME_KEY)) return 'classic';
        return saved;
    }

    // ==================== المتصفح بيمنع الصوت لحد أول ضغطة ====================
    unlock(): void {
        try {
            if (!this.ctx) {
                const Ctx = window.AudioContext || (window as any).webkitAudioContext;
                this.ctx = new Ctx();
            }
            if (this.ctx.state === 'suspended') this.ctx.resume();
        } catch (err) {
            console.warn('تعذر تشغيل الصوت:', err);
        }
    }

    // ==================== التذكير العادي: 3 نبرات ====================
    playReminder(): void {
        const ctx = this.ready();
        if (!ctx) return;
        const start = ctx.currentTime + 0.05;
        for (let i = 0; i < 3; i++) {
            this.beep(ctx, start + i * 0.45, i % 2 === 0 ? 880 : 1100, 0.38, 'triangle', 0.8);
        }
    }

    // ==================== المنبه الملح: يتكرر لحد ما يتوقف ====================
    async startPersistent(): Promise<void> {
        this.stopPersistent();

        if (this.selected() === 'custom') {
            const url = await this.customUrl();
            if (url) {
                const audio = new Audio(url);
                audio.loop = true;
                audio.volume = 1;
                this.loopAudio = audio;
                try {
                    await audio.play();
                    return;
                } catch (err) {
                    console.warn('تعذر تشغيل النغمة المرفوعة، هنستخدم الكلاسيك:', err);
                    this.loopAudio = null;
                }
            }
        }

        const id = this.selected() === 'custom' ? 'classic' : (this.selected() as Exclude<ToneId, 'custom'>);
        this.playOnce(id);
        this.loopTimer = setInterval(() => this.playOnce(id), this.LOOP_EVERY_MS);
    }

    stopPersistent(): void {
        if (this.loopTimer) {
            clearInterval(this.loopTimer);
            this.loopTimer = null;
        }
        if (this.loopAudio) {
            this.loopAudio.pause();
            this.loopAudio = null;
        }
    }

    // ==================== التجربة ====================
    async preview(id: ToneId): Promise<void> {
        // ضغطة تانية على تجربة النغمة المرفوعة وهي شغالة = إيقاف
        if (id === 'custom' && this.previewAudio && !this.previewAudio.paused) {
            this.stopPreview();
            return;
        }
        this.stopPreview();
        if (id === 'custom') {
            const url = await this.customUrl();
            if (!url) return;
            const audio = new Audio(url);
            audio.volume = 1;
            this.previewAudio = audio;
            audio.onended = () => {
                if (this.previewAudio === audio) this.previewAudio = null;
            };
            try {
                await audio.play();
            } catch {
                this.previewAudio = null;
            }
            return;
        }
        this.playOnce(id);
    }

    stopPreview(): void {
        if (this.previewTimer) {
            clearTimeout(this.previewTimer);
            this.previewTimer = null;
        }
        if (this.previewAudio) {
            this.previewAudio.pause();
            this.previewAudio = null;
        }
    }

    // ==================== النغمة المرفوعة (بتتخزن في المتصفح) ====================
    async uploadCustom(file: File): Promise<void> {
        this.error.set(null);

        if (!file.type.startsWith('audio/')) {
            this.error.set('الملف لازم يكون صوت (mp3 أو m4a أو wav).');
            return;
        }
        if (file.size > this.MAX_CUSTOM_BYTES) {
            this.error.set('الملف كبير، الحد الأقصى 2 ميجا. اختاري نغمة أقصر.');
            return;
        }

        try {
            await this.idbPut(file);
            localStorage.setItem(this.NAME_KEY, file.name);
            this.customName.set(file.name);
            this.setTone('custom');

            // على الفون: نسجّل النغمة في النظام عشان ترن والتطبيق مقفول
            if (this.customTone.isNative) {
                const ok = await this.customTone.save(file);
                if (!ok) {
                    this.error.set('النغمة اتحفظت، بس مقدرتش أسجلها للمنبه وهو مقفول (هيرن بالكلاسيك).');
                }
            }
        } catch (err) {
            console.error('تعذر حفظ النغمة:', err);
            this.error.set('مقدرتش أحفظ النغمة، جربي ملف تاني.');
        }
    }

    async removeCustom(): Promise<void> {
        this.stopPreview();
        try {
            await this.idbDelete();
        } catch { /* مش مهم */ }
        await this.customTone.remove();
        localStorage.removeItem(this.NAME_KEY);
        this.customName.set('');
        if (this.selected() === 'custom') this.setTone('classic');
    }

    private async customUrl(): Promise<string | null> {
        try {
            const blob = await this.idbGet();
            return blob ? URL.createObjectURL(blob) : null;
        } catch {
            return null;
        }
    }

    // ==================== توليد النغمات بالكود ====================
    private ready(): AudioContext | null {
        this.unlock();
        return this.ctx;
    }

    private playOnce(id: Exclude<ToneId, 'custom'>): void {
        const ctx = this.ready();
        if (!ctx) return;
        const t = ctx.currentTime + 0.05;

        switch (id) {
            case 'classic':
                for (let i = 0; i < 5; i++) {
                    this.beep(ctx, t + i * 0.45, i % 2 === 0 ? 880 : 1100, 0.38, 'triangle', 0.8);
                }
                break;

            case 'digital':
                for (let i = 0; i < 8; i++) {
                    this.beep(ctx, t + i * 0.2, 1400, 0.12, 'square', 0.35);
                }
                break;

            case 'bell':
                for (let i = 0; i < 3; i++) {
                    this.beep(ctx, t + i * 0.6, 1000, 1.5, 'sine', 0.8);
                    this.beep(ctx, t + i * 0.6, 2000, 0.9, 'sine', 0.25);
                }
                break;

            case 'siren': {
                const osc = ctx.createOscillator();
                const gain = ctx.createGain();
                osc.type = 'sawtooth';
                osc.frequency.setValueAtTime(600, t);
                osc.frequency.linearRampToValueAtTime(1200, t + 0.8);
                osc.frequency.linearRampToValueAtTime(600, t + 1.6);
                gain.gain.setValueAtTime(0.0001, t);
                gain.gain.linearRampToValueAtTime(0.3, t + 0.05);
                gain.gain.setValueAtTime(0.3, t + 1.5);
                gain.gain.exponentialRampToValueAtTime(0.0001, t + 1.6);
                osc.connect(gain);
                gain.connect(ctx.destination);
                osc.start(t);
                osc.stop(t + 1.65);
                break;
            }

            case 'gentle':
                [523, 659, 784, 1047].forEach((freq, i) => {
                    this.beep(ctx, t + i * 0.4, freq, 0.7, 'sine', 0.5);
                });
                break;
        }
    }

    private beep(
        ctx: AudioContext,
        t: number,
        freq: number,
        duration: number,
        type: OscillatorType,
        volume: number
    ): void {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = type;
        osc.frequency.setValueAtTime(freq, t);
        gain.gain.setValueAtTime(0.0001, t);
        gain.gain.linearRampToValueAtTime(volume, t + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.0001, t + duration);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(t);
        osc.stop(t + duration + 0.02);
    }

    // ==================== IndexedDB ====================
    private openDb(): Promise<IDBDatabase> {
        return new Promise((resolve, reject) => {
            const req = indexedDB.open(this.DB_NAME, 1);
            req.onupgradeneeded = () => req.result.createObjectStore(this.STORE);
            req.onsuccess = () => resolve(req.result);
            req.onerror = () => reject(req.error);
        });
    }

    private async idbPut(blob: Blob): Promise<void> {
        const db = await this.openDb();
        await new Promise<void>((resolve, reject) => {
            const tx = db.transaction(this.STORE, 'readwrite');
            tx.objectStore(this.STORE).put(blob, this.FILE_KEY);
            tx.oncomplete = () => resolve();
            tx.onerror = () => reject(tx.error);
        });
        db.close();
    }

    private async idbGet(): Promise<Blob | undefined> {
        const db = await this.openDb();
        const blob = await new Promise<Blob | undefined>((resolve, reject) => {
            const req = db.transaction(this.STORE, 'readonly').objectStore(this.STORE).get(this.FILE_KEY);
            req.onsuccess = () => resolve(req.result as Blob | undefined);
            req.onerror = () => reject(req.error);
        });
        db.close();
        return blob;
    }

    private async idbDelete(): Promise<void> {
        const db = await this.openDb();
        await new Promise<void>((resolve, reject) => {
            const tx = db.transaction(this.STORE, 'readwrite');
            tx.objectStore(this.STORE).delete(this.FILE_KEY);
            tx.oncomplete = () => resolve();
            tx.onerror = () => reject(tx.error);
        });
        db.close();
    }
}