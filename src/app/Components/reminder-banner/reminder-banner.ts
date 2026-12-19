import { Component, OnDestroy, inject, signal } from '@angular/core';
import { ReminderService } from '../../Services/reminder.service';
import { WakeChallengeService } from '../../Services/wake-challenge.service';
import { ReminderAlert } from '../../Models/reminder';

@Component({
  selector: 'app-reminder-banner',
  standalone: true,
  templateUrl: './reminder-banner.html',
  styleUrl: './reminder-banner.css',
})
export class ReminderBanner implements OnDestroy {
  readonly reminders = inject(ReminderService);
  private readonly wakeChallenge = inject(WakeChallengeService);

  // الوقت الحالي بيتحدث كل ثانية عشان العدّاد التنازلي
  readonly now = signal<number>(Date.now());
  private readonly tickId = setInterval(() => this.now.set(Date.now()), 1000);

  // ===== سحب مربع العدّاد بالماوس / اللمس =====
  private readonly POS_KEY = 'sakeena_snooze_chip_pos';
  readonly pos = signal<{ x: number; y: number } | null>(this.loadPos());
  readonly dragging = signal<boolean>(false);
  private dragOffset: { dx: number; dy: number } | null = null;

  // منبه عليه تحدي: بنفتح التحدي الحالي (كود / مسألة / كتابة)، ولو نجحتي المنبه يقف أو يترتب تأكيد بعد 10 دقايق
  async solveChallenge(alert: ReminderAlert): Promise<void> {
    const type = alert.challengeType ?? 'scan';
    const ok = type === 'scan'
      ? await this.wakeChallenge.verify()
      : await this.wakeChallenge.solve(type, (alert.step ?? 0) + 1);
    if (ok) this.reminders.completeStep(alert.taskId);
  }

  // "تحدي 2 من 4" (بيظهر بس لو في أكتر من تحدي)
  stepLabel(alert: ReminderAlert): string {
    return alert.totalSteps && alert.totalSteps > 1 ? `تحدي ${(alert.step ?? 0) + 1} من ${alert.totalSteps}` : '';
  }

  challengeLabel(alert: ReminderAlert): string {
    const type = alert.challengeType ?? 'scan';
    if (type === 'math') return '🧮 حلي المسألة عشان توقفي المنبه';
    if (type === 'typing') return '⌨️ اكتبي العبارة عشان توقفي المنبه';
    if (type === 'sequence') return '🧩 كرري التتابع عشان توقفي المنبه';
    return '🔑 امسحي الكود عشان توقفي المنبه';
  }

  startDrag(ev: PointerEvent, el: HTMLElement): void {
    // الأزرار (✕) تفضل شغالة عادي
    if ((ev.target as HTMLElement).closest('button')) return;
    const rect = el.getBoundingClientRect();
    this.dragOffset = { dx: ev.clientX - rect.left, dy: ev.clientY - rect.top };
    this.pos.set({ x: rect.left, y: rect.top });
    this.dragging.set(true);
    el.setPointerCapture(ev.pointerId);
  }

  onDrag(ev: PointerEvent, el: HTMLElement): void {
    if (!this.dragOffset) return;
    this.pos.set(this.clamp(ev.clientX - this.dragOffset.dx, ev.clientY - this.dragOffset.dy, el));
  }

  endDrag(ev: PointerEvent, el: HTMLElement): void {
    if (!this.dragOffset) return;
    this.dragOffset = null;
    this.dragging.set(false);
    if (el.hasPointerCapture(ev.pointerId)) el.releasePointerCapture(ev.pointerId);
    try {
      localStorage.setItem(this.POS_KEY, JSON.stringify(this.pos()));
    } catch { /* مش مشكلة لو التخزين مش متاح */ }
  }

  // يمنع المربع يخرج برا الشاشة
  private clamp(x: number, y: number, el: HTMLElement): { x: number; y: number } {
    const maxX = Math.max(0, window.innerWidth - el.offsetWidth);
    const maxY = Math.max(0, window.innerHeight - el.offsetHeight);
    return { x: Math.min(Math.max(0, x), maxX), y: Math.min(Math.max(0, y), maxY) };
  }

  private loadPos(): { x: number; y: number } | null {
    try {
      const raw = localStorage.getItem(this.POS_KEY);
      if (!raw) return null;
      const p = JSON.parse(raw);
      if (typeof p?.x !== 'number' || typeof p?.y !== 'number') return null;
      return {
        x: Math.min(Math.max(0, p.x), Math.max(0, window.innerWidth - 120)),
        y: Math.min(Math.max(0, p.y), Math.max(0, window.innerHeight - 60)),
      };
    } catch {
      return null;
    }
  }

  remaining(until: number): string {
    const totalSeconds = Math.max(0, Math.ceil((until - this.now()) / 1000));
    const mins = String(Math.floor(totalSeconds / 60)).padStart(2, '0');
    const secs = String(totalSeconds % 60).padStart(2, '0');
    return `${mins}:${secs}`;
  }

  ngOnDestroy(): void {
    clearInterval(this.tickId);
  }
}