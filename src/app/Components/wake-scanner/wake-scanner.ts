import { Component, ElementRef, OnDestroy, effect, inject, signal, untracked, viewChild } from '@angular/core';
import { BrowserMultiFormatReader, IScannerControls } from '@zxing/browser';
import { DecodeHintType } from '@zxing/library';
import { WakeChallengeService } from '../../Services/wake-challenge.service';

@Component({
  selector: 'app-wake-scanner',
  standalone: true,
  templateUrl: './wake-scanner.html',
  styleUrl: './wake-scanner.css',
})
export class WakeScanner implements OnDestroy {
  readonly challenge = inject(WakeChallengeService);

  private readonly videoRef = viewChild<ElementRef<HTMLVideoElement>>('video');

  readonly message = signal<string>('');
  readonly answer = signal<string>('');      // الإجابة المكتوبة (مسألة/عبارة)
  private readonly answerRef = viewChild<ElementRef<HTMLInputElement>>('answerInput');
  readonly starting = signal<boolean>(false);
  readonly ready = signal<boolean>(false);   // الصورة بدأت تظهر فعلاً
  readonly failed = signal<boolean>(false);  // الكاميرا ما اتفتحتش

  // لعبة التتابع
  readonly tiles = [0, 1, 2, 3];
  readonly tileColors = ['#2f7d4f', '#c29342', '#2f6f8f', '#b4475a'];
  readonly phase = signal<'show' | 'input'>('show');
  readonly lit = signal<number>(-1);        // المربع المنوّر دلوقتي
  readonly progress = signal<number>(0);    // كام مربع اتضغط صح
  private seqTimers: ReturnType<typeof setTimeout>[] = [];

  private controls: IScannerControls | null = null;
  private session = 0; // بيمنع بدء كاميرا قديمة بعد ما الشاشة اتقفلت

  constructor() {
    effect(() => {
      // بنتابع الطلب بس. باقي الشغل untracked عشان ظهور الـ video ما يشغّلش الـ effect تاني
      // ويفتح الكاميرا مرتين (كان بيسبب شاشة سودا من غير صورة)
      const req = this.challenge.request();
      untracked(() => {
        if (req) {
          this.message.set('');
          this.answer.set('');
          this.stop();
          if (req.mode === 'sequence') {
            setTimeout(() => this.playSequence(), 300);
            return;
          }
          // تحدي المسألة/الكتابة من غير كاميرا
          if (req.mode === 'math' || req.mode === 'typing') {
            setTimeout(() => this.focusAnswer(), 80);
            return;
          }
          // نستنى الـ video يظهر في الصفحة
          setTimeout(() => void this.start(), 100);
        } else {
          this.stop();
        }
      });
    });
  }

  async start(): Promise<void> {
    const video = this.videoRef()?.nativeElement;
    if (!video || !this.challenge.request()) return;
    const mode = this.challenge.request()?.mode;
    if (mode !== 'register' && mode !== 'verify') return;

    const current = ++this.session;
    this.stop(false);
    this.starting.set(true);
    this.ready.set(false);
    this.failed.set(false);
    this.message.set('');

    try {
      // من غير تحديد أنواع: بيقرا أي نوع باركود أو QR
      const hints = new Map<DecodeHintType, unknown>();
      hints.set(DecodeHintType.TRY_HARDER, true);

      const reader = new BrowserMultiFormatReader(hints, { delayBetweenScanAttempts: 40 });
      const controls = await reader.decodeFromConstraints(
        {
          video: {
            facingMode: { ideal: 'environment' },
            // دقة متوسطة (أسرع في القراءة) + تركيز تلقائي مستمر
            width: { ideal: 1280 },
            height: { ideal: 720 },
            advanced: [{ focusMode: 'continuous' } as MediaTrackConstraintSet]
          },
          audio: false
        },
        video,
        result => {
          if (!result) return;
          this.armHint();
          this.onScanned(result.getText());
        }
      );

      // الشاشة اتقفلت وإحنا بنفتح الكاميرا
      if (current !== this.session || !this.challenge.request()) {
        controls.stop();
        return;
      }
      this.controls = controls;
      this.armHint();
      // لو حدث playing ما وصلش لأي سبب، نظهر الصورة بنفسنا
      setTimeout(() => {
        if (current !== this.session || this.ready()) return;
        if (video.srcObject) {
          void video.play().catch(() => undefined);
          this.ready.set(true);
        }
      }, 1200);
    } catch (err) {
      console.warn('تعذر فتح الكاميرا:', err);
      this.failed.set(true);
    } finally {
      this.starting.set(false);
    }
  }

  // بيعرض التتابع: كل مربع بينوّر بالترتيب، وبعدها دورها
  private playSequence(): void {
    const seq = this.challenge.request()?.sequence;
    if (!seq) return;
    this.clearSeqTimers();
    this.phase.set('show');
    this.progress.set(0);
    this.lit.set(-1);
    let t = 800;
    for (const idx of seq) {
      this.seqTimers.push(setTimeout(() => this.lit.set(idx), t));
      this.seqTimers.push(setTimeout(() => this.lit.set(-1), t + 550));
      t += 850;
    }
    this.seqTimers.push(setTimeout(() => {
      this.lit.set(-1);
      this.phase.set('input');
    }, t));
  }

  // ضغطة على مربع
  tap(i: number): void {
    const seq = this.challenge.request()?.sequence;
    if (!seq || this.phase() !== 'input') return;

    this.lit.set(i);
    this.seqTimers.push(setTimeout(() => this.lit.set(-1), 180));

    if (seq[this.progress()] === i) {
      const next = this.progress() + 1;
      this.progress.set(next);
      this.message.set('');
      if (next >= seq.length) this.challenge.finishSequence();
      return;
    }
    // غلط: نعيد العرض من الأول
    this.message.set('الترتيب غلط، اتفرجي تاني 🧩');
    this.phase.set('show');
    this.seqTimers.push(setTimeout(() => this.playSequence(), 900));
  }

  replay(): void {
    this.message.set('');
    this.playSequence();
  }

  private clearSeqTimers(): void {
    this.seqTimers.forEach(t => clearTimeout(t));
    this.seqTimers = [];
  }

  private focusAnswer(): void {
    this.answerRef()?.nativeElement.focus();
  }

  // زرار "تأكيد" أو Enter في تحدي المسألة/الكتابة
  submitAnswer(): void {
    const text = this.answer().trim();
    if (!text) return;
    if (this.challenge.submitAnswer(text)) return;
    this.message.set(this.challenge.request()?.mode === 'math'
      ? 'الإجابة غلط، جرّبي تاني 🧮'
      : 'العبارة مش مطابقة، راجعيها وجرّبي تاني ⌨️');
    this.answer.set('');
    this.focusAnswer();
  }

  private lastWrongAt = 0;
  private hintTimer: ReturnType<typeof setTimeout> | null = null;

  // لو الكاميرا شغالة ومفيش كود اتقري بعد كام ثانية، نعرض تلميح بدل ما الشاشة تفضل ساكتة
  private armHint(): void {
    if (this.hintTimer) clearTimeout(this.hintTimer);
    this.hintTimer = setTimeout(() => {
      if (!this.challenge.request() || this.failed()) return;
      this.message.set('الكاميرا لسه مش قادرة تقرا الكود. ابعدي الموبايل 20–30 سم، وخلي الكود واضح ومفيش لمعان، والإضاءة كويسة. لو برضو مش بيتقري جرّبي كود تاني (QR أسهل).');
    }, 6000);
  }

  private onScanned(text: string): void {
    const accepted = this.challenge.submit(text);
    if (accepted) return;

    // كود مرفوض: نعرض رسالة بدون ما نزعج بتكرارها كل ثانية
    const now = Date.now();
    if (now - this.lastWrongAt > 1500) {
      this.lastWrongAt = now;
      const reason = this.challenge.rejection();
      this.message.set(
        reason === 'duplicate' ? 'الكود ده مسجّل قبل كده. اختاري كود تاني في مكان تاني 🔑'
          : reason === 'full' ? 'وصلتي لأقصى عدد أكواد (10).'
            : 'ده مش الكود المسجّل. دوري على الكود الصح 🔑'
      );
    }
  }

  private stop(invalidate = true): void {
    this.clearSeqTimers();
    if (this.hintTimer) {
      clearTimeout(this.hintTimer);
      this.hintTimer = null;
    }
    if (invalidate) this.session++;
    this.controls?.stop();
    this.controls = null;
    this.ready.set(false);
    const video = this.videoRef()?.nativeElement;
    if (video) video.srcObject = null;
  }

  cancel(): void {
    this.challenge.cancel();
  }

  ngOnDestroy(): void {
    this.stop();
  }
}