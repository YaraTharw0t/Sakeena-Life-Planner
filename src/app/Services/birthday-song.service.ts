import { Injectable } from '@angular/core';

export interface SongCallbacks {
    /** بتتنادى مع بداية كل سطر من الأغنية */
    onLine: (index: number, text: string) => void;
    onEnd: () => void;
    /** المتصفح منع الصوت لحد أول ضغطة: الأغنية هتبدأ بعد أول ضغطة */
    onWaitingForTap?: () => void;
}

interface Note { f: number; beats: number }

@Injectable({ providedIn: 'root' })
export class BirthdaySongService {
    private ctx: AudioContext | null = null;
    private timers: ReturnType<typeof setTimeout>[] = [];
    private tapHandler: (() => void) | null = null;
    private running = false;
    private master: GainNode | null = null;
    private token = 0;

    // Happy Birthday (لحن في الملكية العامة) بمقام دو
    private readonly G4 = 392; private readonly A4 = 440; private readonly B4 = 493.88;
    private readonly C5 = 523.25; private readonly D5 = 587.33; private readonly E5 = 659.25;
    private readonly F5 = 698.46; private readonly G5 = 783.99;
    private readonly BEAT = 0.55; // ثواني للنبضة

    private melody(): Note[][] {
        const { G4, A4, B4, C5, D5, E5, F5, G5 } = this;
        return [
            [{ f: G4, beats: 0.75 }, { f: G4, beats: 0.25 }, { f: A4, beats: 1 }, { f: G4, beats: 1 }, { f: C5, beats: 1 }, { f: B4, beats: 2 }],
            [{ f: G4, beats: 0.75 }, { f: G4, beats: 0.25 }, { f: A4, beats: 1 }, { f: G4, beats: 1 }, { f: D5, beats: 1 }, { f: C5, beats: 2 }],
            [{ f: G4, beats: 0.75 }, { f: G4, beats: 0.25 }, { f: G5, beats: 1 }, { f: E5, beats: 1 }, { f: C5, beats: 1 }, { f: B4, beats: 1 }, { f: A4, beats: 2 }],
            [{ f: F5, beats: 0.75 }, { f: F5, beats: 0.25 }, { f: E5, beats: 1 }, { f: C5, beats: 1 }, { f: D5, beats: 1 }, { f: C5, beats: 2.5 }],
        ];
    }

    lyrics(name: string): string[] {
        return [
            'Happy birthday to you 🎂',
            'Happy birthday to you 🎈',
            `Happy birthday dear ${name} 🎉`,
            'Happy birthday to you! 🥳',
        ];
    }

    /** @param withSound شغّل الصوت (لو الرد الصوتي مقفول بنعرض الكلام والحركة بس) */
    async play(name: string, withSound: boolean, cb: SongCallbacks): Promise<void> {
        this.stop();
        const my = ++this.token;
        this.running = true;

        if (withSound) {
            const ready = await this.unlock();
            if (my !== this.token) return;
            if (!ready) {
                cb.onWaitingForTap?.();
                this.tapHandler = () => {
                    this.removeTap();
                    void this.unlock().then(() => {
                        if (my === this.token) this.start(name, true, cb, my);
                    });
                };
                document.addEventListener('pointerdown', this.tapHandler, { once: true });
                document.addEventListener('keydown', this.tapHandler, { once: true });
                return;
            }
        }
        this.start(name, withSound, cb, my);
    }

    stop(): void {
        this.token++;
        this.running = false;
        this.timers.forEach(t => clearTimeout(t));
        this.timers = [];
        this.removeTap();
        try { window.speechSynthesis?.cancel(); } catch { /* مش أساسي */ }
        // فصل الـ master بيسكّت أي نغمات لسه متجدولة
        try { this.master?.disconnect(); } catch { /* مش أساسي */ }
        this.master = null;
    }

    get isRunning(): boolean { return this.running; }

    private removeTap(): void {
        if (this.tapHandler) {
            document.removeEventListener('pointerdown', this.tapHandler);
            document.removeEventListener('keydown', this.tapHandler);
            this.tapHandler = null;
        }
    }

    private async unlock(): Promise<boolean> {
        try {
            const Ctx = window.AudioContext || (window as any).webkitAudioContext;
            this.ctx ??= new Ctx();
            if (this.ctx.state === 'suspended') {
                await Promise.race([this.ctx.resume(), new Promise(r => setTimeout(r, 250))]);
            }
            return this.ctx.state === 'running';
        } catch {
            return false;
        }
    }

    private start(name: string, withSound: boolean, cb: SongCallbacks, my: number): void {
        if (withSound && this.ctx) {
            this.master = this.ctx.createGain();
            this.master.gain.value = 0.5; // النغمة هادية عشان صوتها هي يبان
            this.master.connect(this.ctx.destination);
        }
        const lines = this.lyrics(name);
        const melody = this.melody();
        let offset = 0;

        melody.forEach((notes, i) => {
            const lineStartSec = offset;
            this.timers.push(setTimeout(() => {
                if (my !== this.token) return;
                cb.onLine(i, lines[i]);
            }, lineStartSec * 1000));
            if (withSound) {
                let t = lineStartSec;
                for (const n of notes) {
                    this.bell(n.f, t, n.beats * this.BEAT);
                    t += n.beats * this.BEAT;
                }
            }
            offset += notes.reduce((s, n) => s + n.beats, 0) * this.BEAT;
        });

        this.timers.push(setTimeout(() => {
            if (my !== this.token) return;
            this.running = false;
            cb.onEnd();
        }, (offset + 0.6) * 1000));
    }

    // صوت جرس ناعم: sine + نغمة أعلى خفيفة مع envelope
    private bell(freq: number, startSec: number, durSec: number): void {
        const ctx = this.ctx;
        const out = this.master;
        if (!ctx || !out) return;
        const t0 = ctx.currentTime + 0.05 + startSec;
        const len = Math.max(0.2, durSec * 0.95);
        const make = (f: number, type: OscillatorType, peak: number) => {
            const osc = ctx.createOscillator();
            const gain = ctx.createGain();
            osc.type = type;
            osc.frequency.setValueAtTime(f, t0);
            gain.gain.setValueAtTime(0.0001, t0);
            gain.gain.exponentialRampToValueAtTime(peak, t0 + 0.02);
            gain.gain.exponentialRampToValueAtTime(0.0001, t0 + len);
            osc.connect(gain).connect(out);
            osc.start(t0);
            osc.stop(t0 + len + 0.05);
        };
        make(freq, 'triangle', 0.16);
        make(freq * 2, 'sine', 0.05);
    }
}