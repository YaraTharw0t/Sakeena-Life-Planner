import { Injectable, computed, signal } from '@angular/core';

const STORAGE_KEY = 'sakeena_wake_codes';      // قايمة الأكواد (JSON)
const OLD_STORAGE_KEY = 'sakeena_wake_code';   // الكود الواحد القديم (بيتنقل للقايمة أول مرة)

export const MAX_WAKE_CODES = 10;

export type AddCodeResult = 'added' | 'duplicate' | 'full' | 'empty';

/**
 * كود الصحيان اللي المستخدمة سجلته (QR أو باركود منتج) في مكان بعيد عن السرير.
 * كود واحد، وتسجيل كود جديد بيستبدله. بيتحفظ على الجهاز نفسه.
 */
@Injectable({
    providedIn: 'root'
})
export class WakeCodeService {
    private readonly codesSignal = signal<string[]>(this.load());

    readonly codes = this.codesSignal.asReadonly();
    readonly count = computed(() => this.codesSignal().length);
    readonly hasCode = computed(() => this.codesSignal().length > 0);
    readonly isFull = computed(() => this.codesSignal().length >= MAX_WAKE_CODES);

    // بتتغيّر لما أي كود يتضاف أو يتمسح (مستخدمة عشان الـ effects تتابع التغيير)
    readonly code = computed(() => this.codesSignal().join('|') || null);

    add(value: string): AddCodeResult {
        const clean = value.trim();
        if (!clean) return 'empty';
        const list = this.codesSignal();
        if (list.includes(clean)) return 'duplicate';
        if (list.length >= MAX_WAKE_CODES) return 'full';
        this.setList([...list, clean]);
        return 'added';
    }

    // كود واحد: التسجيل بيستبدل الكود القديم
    set(value: string): boolean {
        const clean = value.trim();
        if (!clean) return false;
        this.setList([clean]);
        return true;
    }

    clear(): void {
        this.setList([]);
    }

    // أي كود من المسجلين بيتقبل
    matches(scanned: string): boolean {
        return this.codesSignal().includes(scanned.trim());
    }

    private setList(list: string[]): void {
        this.codesSignal.set(list);
        try {
            if (list.length > 0) localStorage.setItem(STORAGE_KEY, JSON.stringify(list));
            else localStorage.removeItem(STORAGE_KEY);
            localStorage.removeItem(OLD_STORAGE_KEY);
        } catch { /* مش مشكلة لو التخزين مش متاح */ }
    }

    private load(): string[] {
        try {
            const raw = localStorage.getItem(STORAGE_KEY);
            if (raw) {
                const list = JSON.parse(raw);
                if (Array.isArray(list)) {
                    return list.filter((c): c is string => typeof c === 'string' && !!c.trim()).slice(0, MAX_WAKE_CODES);
                }
            }
            // نقل الكود القديم (لو موجود) للقايمة الجديدة
            const old = localStorage.getItem(OLD_STORAGE_KEY);
            if (old && old.trim()) {
                const migrated = [old.trim()];
                localStorage.setItem(STORAGE_KEY, JSON.stringify(migrated));
                localStorage.removeItem(OLD_STORAGE_KEY);
                return migrated;
            }
        } catch { /* مش مشكلة */ }
        return [];
    }
}