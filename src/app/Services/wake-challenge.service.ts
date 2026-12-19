import { Injectable, inject, signal } from '@angular/core';
import { WakeCodeService } from './wake-code.service';

export type ScanMode = 'register' | 'verify' | 'math' | 'typing' | 'sequence';

// سبب رفض آخر إجابة/كود (عشان الشاشة تعرض الرسالة المناسبة)
export type ScanRejection = 'wrong' | 'duplicate' | 'full' | null;

// مسألة حساب أو عبارة للكتابة
export interface Puzzle {
    question: string;   // اللي بيتعرض على الشاشة
    answer: string;     // الإجابة الصح (بعد التطبيع للعبارات)
}

interface ScanRequest {
    mode: ScanMode;
    puzzle?: Puzzle;
    sequence?: number[];   // لعبة التتابع: ترتيب المربعات (0..3)
    done: (success: boolean) => void;
}

const TYPING_PHRASES = [
    'سبحان الله وبحمده سبحان الله العظيم',
    'لا حول ولا قوة إلا بالله العلي العظيم',
    'أستغفر الله العظيم وأتوب إليه',
    'اللهم أعني على ذكرك وشكرك وحسن عبادتك',
    'حسبي الله لا إله إلا هو عليه توكلت وهو رب العرش العظيم',
    'اللهم إني أسألك علما نافعا ورزقا طيبا وعملا متقبلا',
    'لا إله إلا الله وحده لا شريك له له الملك وله الحمد وهو على كل شيء قدير'
];

/**
 * بيفتح شاشة التحدي (WakeScanner) في أربع أوضاع:
 *  - register: تسجيل كود الصحيان (بيستبدل القديم)
 *  - verify: مسح كود مسجّل عشان المنبه يقف
 *  - math: حل مسألة حساب
 *  - typing: كتابة عبارة زي ما هي
 *  - sequence: لعبة التتابع (مربعات ملونة بتنور بترتيب وتكرريه)
 */
@Injectable({
    providedIn: 'root'
})
export class WakeChallengeService {
    private wakeCode = inject(WakeCodeService);

    // الطلب الحالي (null = الشاشة مقفولة)
    readonly request = signal<ScanRequest | null>(null);

    // سبب رفض آخر كود/إجابة (WakeScanner بيقراه)
    readonly rejection = signal<ScanRejection>(null);

    register(): Promise<boolean> {
        return this.open('register');
    }

    verify(): Promise<boolean> {
        return this.open('verify');
    }

    // مسألة حساب أو كتابة عبارة. level = رقم التأكيد (بيصعّب المسألة)
    solve(type: 'math' | 'typing' | 'sequence', level: number): Promise<boolean> {
        if (type === 'sequence') return this.open('sequence', undefined, this.makeSequence(level));
        return this.open(type, type === 'math' ? this.makeMath(level) : this.makeTyping(level));
    }

    // لعبة التتابع خلصت صح
    finishSequence(): void {
        if (this.request()?.mode === 'sequence') this.close(true);
    }

    // WakeScanner بيستدعيها لما يقرا كود. بترجّع true لو الكود مقبول (والشاشة بتتقفل)
    submit(scanned: string): boolean {
        const req = this.request();
        if (!req) return false;

        if (req.mode === 'register') {
            if (this.wakeCode.set(scanned)) {
                this.close(true);
                return true;
            }
            this.rejection.set('wrong');
            return false;
        }
        if (req.mode === 'verify') {
            if (this.wakeCode.matches(scanned)) {
                this.close(true);
                return true;
            }
            this.rejection.set('wrong');
            return false;
        }
        return false;
    }

    // إجابة مسألة الحساب أو العبارة المكتوبة
    submitAnswer(text: string): boolean {
        const req = this.request();
        if (!req?.puzzle || (req.mode !== 'math' && req.mode !== 'typing')) return false;

        const ok = req.mode === 'math'
            ? this.normalizeDigits(text) === req.puzzle.answer
            : this.normalizeText(text) === this.normalizeText(req.puzzle.answer);
        if (ok) {
            this.close(true);
            return true;
        }
        this.rejection.set('wrong');
        return false;
    }

    cancel(): void {
        this.close(false);
    }

    // ==================== توليد التحديات ====================
    private makeMath(level: number): Puzzle {
        const rnd = (min: number, max: number) => min + Math.floor(Math.random() * (max - min + 1));
        let question: string;
        let answer: number;

        if (level <= 1) {
            const a = rnd(12, 89), b = rnd(12, 89);
            question = `${a} + ${b}`;
            answer = a + b;
        } else if (level === 2) {
            const a = rnd(12, 25), b = rnd(3, 9);
            question = `${a} × ${b}`;
            answer = a * b;
        } else if (level === 3) {
            const a = rnd(100, 400), b = rnd(50, 300), c = rnd(10, 90);
            question = `${a} + ${b} − ${c}`;
            answer = a + b - c;
        } else if (level === 4) {
            const a = rnd(13, 29), b = rnd(6, 12), c = rnd(20, 99);
            question = `${a} × ${b} + ${c}`;
            answer = a * b + c;
        } else {
            const a = rnd(21, 49), b = rnd(7, 15), c = rnd(10, 100);
            question = `${a} × ${b} − ${c}`;
            answer = a * b - c;
        }
        return { question: `${question} = ؟`, answer: String(answer) };
    }

    // طول التتابع بيزيد مع رقم التحدي: 3 ثم 4 ... لحد 8
    private makeSequence(level: number): number[] {
        const length = Math.min(2 + Math.max(1, level), 8);
        const seq: number[] = [];
        for (let i = 0; i < length; i++) seq.push(Math.floor(Math.random() * 4));
        return seq;
    }

    private makeTyping(level: number): Puzzle {
        // التأكيدات الأولى بعبارات أقصر، والأخيرة أطول
        const pool = level <= 2 ? TYPING_PHRASES.slice(0, 3)
            : level <= 4 ? TYPING_PHRASES.slice(1, 5)
                : TYPING_PHRASES.slice(3);
        const phrase = pool[Math.floor(Math.random() * pool.length)];
        return { question: phrase, answer: phrase };
    }

    // بيحوّل الأرقام العربية/الهندية لأرقام عادية ويشيل المسافات
    private normalizeDigits(text: string): string {
        return text
            .replace(/[٠-٩]/g, d => String(d.charCodeAt(0) - 0x0660))
            .replace(/[۰-۹]/g, d => String(d.charCodeAt(0) - 0x06F0))
            .replace(/\s+/g, '')
            .replace(/^\+/, '')
            .replace(/^(-?)0+(?=\d)/, '$1');
    }

    // بيتجاهل التشكيل واختلاف الألف والياء والتاء المربوطة والمسافات
    private normalizeText(text: string): string {
        return text
            .replace(/[\u064B-\u065F\u0670\u0640]/g, '')
            .replace(/[أإآٱ]/g, 'ا')
            .replace(/ى/g, 'ي')
            .replace(/ة/g, 'ه')
            .replace(/\s+/g, ' ')
            .trim();
    }

    private open(mode: ScanMode, puzzle?: Puzzle, sequence?: number[]): Promise<boolean> {
        // لو في شاشة مفتوحة قبل كده نقفلها الأول
        this.close(false);
        this.rejection.set(null);
        return new Promise<boolean>(resolve => {
            this.request.set({ mode, puzzle, sequence, done: resolve });
        });
    }

    private close(success: boolean): void {
        const req = this.request();
        this.request.set(null);
        this.rejection.set(null);
        req?.done(success);
    }
}