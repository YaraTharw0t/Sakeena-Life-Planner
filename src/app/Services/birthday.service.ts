import { Injectable, computed, inject, signal } from '@angular/core';
import { UserProfileService } from './user-profile.service';

export type BirthdayPhase = 'ten' | 'five' | 'today';

@Injectable({ providedIn: 'root' })
export class BirthdayService {
    private profile = inject(UserProfileService);

    // بتتحدّث لو اليوم اتغير والموقع مفتوح
    private now = signal<Date>(new Date());

    constructor() {
        if (typeof window !== 'undefined') {
            setInterval(() => this.now.set(new Date()), 10 * 60 * 1000);
        }
    }

    /** عدد الأيام لحد عيد الميلاد الجاي (0 = النهاردة) */
    daysUntil = computed<number | null>(() => {
        const raw = this.profile.birthDate();
        if (!raw) return null;
        const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(raw);
        if (!m) return null;
        const month = +m[2] - 1;
        const day = +m[3];
        const now = this.now();
        const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
        let next = this.occurrence(today.getFullYear(), month, day);
        if (next < today) next = this.occurrence(today.getFullYear() + 1, month, day);
        return Math.round((next.getTime() - today.getTime()) / 86400000);
    });

    /** السنة اللي فيها عيد الميلاد الجاي (عشان نفتكر إننا نبهنا السنة دي) */
    private targetYear = computed<number>(() => {
        const d = this.daysUntil();
        const now = this.now();
        if (d === null) return now.getFullYear();
        const t = new Date(now.getFullYear(), now.getMonth(), now.getDate() + d);
        return t.getFullYear();
    });

    phase = computed<BirthdayPhase | null>(() => {
        const d = this.daysUntil();
        if (d === null) return null;
        if (d === 0) return 'today';
        if (d <= 5) return 'five';
        if (d <= 10) return 'ten';
        return null;
    });

    private shownTick = signal(0);

    /** المرحلة المطلوب عرضها دلوقتي (لو لسه ماتعرضتش السنة دي) */
    due = computed<BirthdayPhase | null>(() => {
        this.shownTick();
        const p = this.phase();
        if (!p) return null;
        if (!this.profile.profileLoaded() || !this.profile.profileCompleted()) return null;
        return this.wasShown(p) ? null : p;
    });

    markShown(phase: BirthdayPhase): void {
        try {
            localStorage.setItem(this.key(phase), '1');
        } catch { /* مش أساسي */ }
        this.shownTick.update(v => v + 1);
    }

    private wasShown(phase: BirthdayPhase): boolean {
        try {
            return localStorage.getItem(this.key(phase)) === '1';
        } catch {
            return false;
        }
    }

    // الـ prefix بيخلي تسجيل الخروج يمسحهم
    private key(phase: BirthdayPhase): string {
        return `sakeena_bday_${phase}_${this.targetYear()}`;
    }

    // 29 فبراير في سنة مش كبيسة => 28 فبراير
    private occurrence(year: number, month: number, day: number): Date {
        if (month === 1 && day === 29 && !this.isLeap(year)) return new Date(year, 1, 28);
        return new Date(year, month, day);
    }

    private isLeap(y: number): boolean {
        return (y % 4 === 0 && y % 100 !== 0) || y % 400 === 0;
    }

    daysWord(n: number): string {
        if (n === 1) return 'يوم واحد';
        if (n === 2) return 'يومين';
        return `${n} أيام`;
    }
}