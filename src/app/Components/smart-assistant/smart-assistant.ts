import { Component, ElementRef, NgZone, OnDestroy, computed, effect, inject, signal, untracked, viewChild } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { NavigationEnd, Router } from '@angular/router';
import { toSignal } from '@angular/core/rxjs-interop';
import { filter, map } from 'rxjs';
import { AiAssistantService } from '../../Services/ai-assistant.service';
import { ReminderService } from '../../Services/reminder.service';
import { UserProfileService } from '../../Services/user-profile.service';
import { AiParsedResponse } from '../../Models/ai-assistant';
import { AvatarPose, AvatarState, ChatMessage, ExtraPose, GazePose } from '../../Models/chat-message';
import { BirthdayService, BirthdayPhase } from '../../Services/birthday.service';
import { BirthdaySongService } from '../../Services/birthday-song.service';
import { ProfileSetup } from '../profile-setup/profile-setup';

@Component({
  selector: 'app-smart-assistant',
  standalone: true,
  imports: [CommonModule, FormsModule, ProfileSetup],
  templateUrl: './smart-assistant.html',
  styleUrl: './smart-assistant.css',
})
export class SmartAssistant implements OnDestroy {
  aiService = inject(AiAssistantService);
  private router = inject(Router);
  private ngZone = inject(NgZone);
  private reminders = inject(ReminderService);
  profile = inject(UserProfileService);
  private birthday = inject(BirthdayService);
  private song = inject(BirthdaySongService);

  // حفلة عيد الميلاد
  partying = signal<boolean>(false);
  partyLine = signal<string | null>(null);
  private singing = signal<boolean>(false);
  private partyStarted = false;
  private partyTimer: ReturnType<typeof setTimeout> | null = null;
  confetti = Array.from({ length: 18 }, (_, i) => i);

  isOpen = signal<boolean>(false);
  userInput = signal<string>('');
  messages = signal<ChatMessage[]>([]);

  private nextId = 1;
  private readonly AVATAR_KEY = 'sakeena_avatar_id';
  private readonly STATES: AvatarState[] = ['idle', 'listening', 'thinking', 'talking', 'happy'];
  private readonly EXTRA_POSES: ExtraPose[] = ['blink', 'wave', 'sad', 'sleep', 'surprised', 'think', 'lookleft', 'lookright', 'lookup', 'lookdown', 'lookupleft', 'lookupright'];

  // اسم فولدر الطقم جوه public/design-girl أو public/design-boy (مثلاً: girl أو girl-beige أو boy-navy)
  avatarId = signal<string>(this.loadAvatarId());

  // أطقم الهدوم: full=true يعني كل الوضعيات (17) موجودة في الفولدر، false يعني الـ 5 الأساسية بس
  readonly outfits: { id: string; label: string; color: string; full: boolean; gender: 'female' | 'male' }[] = [
    { id: 'girl', label: 'أسود', color: '#262626', full: true, gender: 'female' },
    { id: 'girl-navy', label: 'كحلي', color: '#1f2f55', full: true, gender: 'female' },
    { id: 'girl-beige', label: 'بيج', color: '#c9a583', full: true, gender: 'female' },
    { id: 'girl-pink', label: 'وردي', color: '#d58a9a', full: true, gender: 'female' },
    { id: 'girl-olive', label: 'زيتي', color: '#5a7332', full: true, gender: 'female' },
    { id: 'girl-burgundy', label: 'عنابي', color: '#7a1230', full: true, gender: 'female' },
    { id: 'girl-lavender', label: 'لافندر', color: '#b7a0dd', full: true, gender: 'female' },
    { id: 'boy', label: 'هودي أبيض', color: '#f1f1f1', full: true, gender: 'male' },
    { id: 'boy-navy', label: 'كحلي', color: '#1f2a44', full: true, gender: 'male' },
    { id: 'boy-olive', label: 'زيتي', color: '#4b5320', full: true, gender: 'male' },
    { id: 'boy-burgundy', label: 'عنابي', color: '#6d1f2f', full: true, gender: 'male' },
    { id: 'boy-charcoal', label: 'فحمي', color: '#3a3d42', full: true, gender: 'male' },
    { id: 'boy-brown', label: 'قهوة', color: '#5a3b2a', full: true, gender: 'male' },
    { id: 'boy-sand', label: 'رملي', color: '#c9b79c', full: true, gender: 'male' },
  ];

  // الأطقم المتاحة للشخصية المختارة (بنت أو راجل)
  visibleOutfits = computed(() => this.outfits.filter(o => o.gender === this.profile.gender()));
  showOutfits = signal<boolean>(false);

  // حالات الشخصية
  private speaking = signal<boolean>(false);
  private mouthOpen = signal<boolean>(true);
  private happy = signal<boolean>(false);

  private typeTimer: ReturnType<typeof setInterval> | null = null;
  private mouthTimer: ReturnType<typeof setInterval> | null = null;
  private happyTimer: ReturnType<typeof setTimeout> | null = null;
  private flairTimer: ReturnType<typeof setInterval> | null = null;
  private flairOffTimer: ReturnType<typeof setTimeout> | null = null;
  // حركات صغيرة عشوائية وهي ساكتة (ميلة راس، نظرة لفوق) عشان تبان حية
  private flair = signal<AvatarPose | null>(null);

  // وضعيات مؤقتة: رمشة، تحية، زعل (بعد خطأ)، مفاجأة (لما تسمع النداء)
  private blink = signal<boolean>(false);
  private wave = signal<boolean>(false);
  sad = signal<boolean>(false);
  private surprised = signal<boolean>(false);
  // وضع سماع القرآن: بتهدى وعينها مقفولة لحد ما تخلصي
  listenMode = signal<'quran' | null>(null);
  private listenTimer: ReturnType<typeof setTimeout> | null = null;
  // عينها بتبص ناحية الماوس
  private gaze = signal<GazePose | null>(null);
  private poseTimers = new Set<ReturnType<typeof setTimeout>>();
  private blinkTimer: ReturnType<typeof setTimeout> | null = null;
  private sadTimer: ReturnType<typeof setTimeout> | null = null;

  // فقاعة الكلام فوق راس الشخصية
  greetingVisible = signal<boolean>(true);
  private dismissedId = signal<number | null>(null);
  private greetingTimer: ReturnType<typeof setTimeout> | null = null;

  lastUser = computed(() => [...this.messages()].reverse().find(m => m.role === 'user') ?? null);

  // كلامك بيظهر لحظة عشان تتأكدي إنها سمعت صح، وبعدين بيختفي
  private userBubbleId = signal<number | null>(null);
  private userBubbleTimer: ReturnType<typeof setTimeout> | null = null;
  userBubble = computed(() => {
    const u = this.lastUser();
    return u && u.id === this.userBubbleId() ? u : null;
  });

  // منبه شغال دلوقتي: البنت بتنبّه
  alerting = computed(() => this.reminders.activeAlerts().length > 0);

  // نايمة: النداء الصوتي مقفول والخانة مقفولة ومفيش حاجة بتحصل
  sleeping = computed(() => !this.aiService.isWakeWordEnabled() && !this.isOpen() && this.avatarMode() === 'idle');

  // ترحيب حسب وقت اليوم
  greetingText = computed(() => {
    const h = new Date().getHours();
    const p = this.profile;
    const voc = p.vocative();
    const intro = `أنا ${p.assistantName()}. ${p.g('دوسي', 'دوس')} عليا و${p.g('قوليلي', 'قولي')} أضيفلك إيه في يومك.`;
    if (h >= 4 && h < 12) return `صباح الخير ${voc} ☀️ ${intro}`;
    if (h >= 12 && h < 18) return `${p.g('أهلاً بيكي', 'أهلاً بيك')} ${voc} 🌿 ${intro}`;
    if (h >= 18 && h < 23) return `مساء الخير ${voc} 🌙 ${intro}`;
    return `${p.g('لسه صاحية', 'لسه صاحي')} ${voc}؟ 🌙 ${p.g('قوليلي', 'قولي')} أسجلّك إيه قبل ما ${p.g('تنامي', 'تنام')}.`;
  });

  // نجمة بتلمع ماشية ورا الماوس وبتسيب ذيل نجوم صغيرة (كانفس خفيف)
  private fxCanvas = viewChild<ElementRef<HTMLCanvasElement>>('fx');
  private fxRaf = 0;
  private fxSized = false;
  private mouseX = -100;
  private mouseY = -100;
  private starX = -100;
  private starY = -100;
  private lastMoveAt = 0;
  private lastSpawnX = -100;
  private lastSpawnY = -100;
  private particles: { x: number; y: number; vx: number; vy: number; life: number; max: number; size: number; hue: number }[] = [];
  private readonly canHover = typeof window !== 'undefined' && window.matchMedia('(hover: hover)').matches;

  private onMouseMove = (e: MouseEvent) => {
    this.mouseX = e.clientX;
    this.mouseY = e.clientY;
    this.lastMoveAt = performance.now();
    if (this.starX < 0) {
      this.starX = e.clientX;
      this.starY = e.clientY;
    }
    this.startFx();
  };

  // شرارات صغيرة عند الضغط
  private onPointerDown = (e: PointerEvent) => {
    if (!this.canHover) return;
    for (let i = 0; i < 9; i++) {
      const angle = (Math.PI * 2 * i) / 9 + Math.random() * 0.4;
      const speed = 1.2 + Math.random() * 1.6;
      this.particles.push({
        x: e.clientX, y: e.clientY,
        vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed,
        life: 0, max: 34 + Math.random() * 14, size: 3 + Math.random() * 3, hue: Math.random() < 0.5 ? 0 : 1,
      });
    }
    this.startFx();
  };

  private startFx(): void {
    if (!this.canHover || this.fxRaf) return;
    this.fxRaf = requestAnimationFrame(this.drawFx);
  }

  private resizeFx = () => {
    this.fxSized = true;
    const c = this.fxCanvas()?.nativeElement;
    if (!c) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    c.width = Math.floor(window.innerWidth * dpr);
    c.height = Math.floor(window.innerHeight * dpr);
    c.getContext('2d')?.setTransform(dpr, 0, 0, dpr, 0, 0);
  };

  // نجمة بأربع رؤوس
  private drawStar(ctx: CanvasRenderingContext2D, x: number, y: number, r: number, rot = 0): void {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(rot);
    ctx.beginPath();
    for (let i = 0; i < 8; i++) {
      const rad = i % 2 === 0 ? r : r * 0.32;
      const ang = (Math.PI / 4) * i - Math.PI / 2;
      const px = Math.cos(ang) * rad;
      const py = Math.sin(ang) * rad;
      if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  private drawFx = () => {
    this.updateLook();
    const c = this.fxCanvas()?.nativeElement;
    const ctx = c?.getContext('2d');
    if (!c || !ctx) { this.fxRaf = 0; return; }
    if (!this.fxSized) {
      this.resizeFx();
      this.fxSized = true;
    }

    const now = performance.now();
    this.starX += (this.mouseX - this.starX) * 0.2;
    this.starY += (this.mouseY - this.starY) * 0.2;

    // ذيل: نجمة صغيرة كل ما تتحرك مسافة كفاية
    const dist = Math.hypot(this.starX - this.lastSpawnX, this.starY - this.lastSpawnY);
    if (dist > 14) {
      this.lastSpawnX = this.starX;
      this.lastSpawnY = this.starY;
      this.particles.push({
        x: this.starX + (Math.random() - 0.5) * 6, y: this.starY + (Math.random() - 0.5) * 6,
        vx: (Math.random() - 0.5) * 0.4, vy: 0.25 + Math.random() * 0.3,
        life: 0, max: 30 + Math.random() * 12, size: 2.5 + Math.random() * 3, hue: Math.random() < 0.5 ? 0 : 1,
      });
    }

    ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);

    // الجزيئات (الذيل والشرارات)
    this.particles = this.particles.filter(p => p.life < p.max);
    for (const p of this.particles) {
      p.life++;
      p.x += p.vx;
      p.y += p.vy;
      const k = 1 - p.life / p.max;
      ctx.globalAlpha = Math.max(0, k) * 0.9;
      ctx.fillStyle = p.hue ? '#e0b84c' : '#4f8a68';
      this.drawStar(ctx, p.x, p.y, p.size * (0.5 + k * 0.6), p.life * 0.06);
    }

    // النجمة الرئيسية: بتنبض
    const idleFor = now - this.lastMoveAt;
    const pulse = 1 + Math.sin(now / 240) * 0.14;
    ctx.globalAlpha = 1;
    ctx.shadowColor = 'rgba(224, 184, 76, 0.85)';
    ctx.shadowBlur = 12;
    ctx.fillStyle = '#e0b84c';
    this.drawStar(ctx, this.starX, this.starY, 11 * pulse, now / 1400);
    ctx.shadowBlur = 0;
    ctx.fillStyle = '#2f5d43';
    this.drawStar(ctx, this.starX, this.starY, 5 * pulse, now / 1400);

    // بنوقف الرسم بعد ما الماوس يسكت شوية والجزيئات تخلص
    const settled = Math.abs(this.mouseX - this.starX) < 0.4 && Math.abs(this.mouseY - this.starY) < 0.4;
    if (settled && idleFor > 2500 && this.particles.length === 0) {
      this.fxRaf = 0;
      return;
    }
    this.fxRaf = requestAnimationFrame(this.drawFx);
  };

  // الراس بتميل شوية ناحية الماوس
  private lookEl = viewChild<ElementRef<HTMLElement>>('look');
  private updateLook(): void {
    const el = this.lookEl()?.nativeElement;
    if (!el) return;
    const r = el.getBoundingClientRect();
    const cx = r.left + r.width / 2;
    const dx = Math.max(-1, Math.min(1, (this.mouseX - cx) / (window.innerWidth / 2)));
    el.style.setProperty('--look-rot', `${(dx * 3).toFixed(2)}deg`);
    el.style.setProperty('--look-x', `${(dx * 5).toFixed(1)}px`);

    // اتجاه النظر: من راسها (تقريباً 12% من فوق) لمكان الماوس
    const vx = this.mouseX - cx;
    const vy = this.mouseY - (r.top + r.height * 0.12);
    let next: GazePose | null = null;
    if (Math.hypot(vx, vy) > 90) {
      const deg = (Math.atan2(-vy, vx) * 180) / Math.PI;
      if (deg > -25 && deg <= 25) next = 'lookright';
      else if (deg > 25 && deg <= 65) next = 'lookupright';
      else if (deg > 65 && deg <= 115) next = 'lookup';
      else if (deg > 115 && deg <= 155) next = 'lookupleft';
      else if (deg > 155 || deg <= -155) next = 'lookleft';
      else next = 'lookdown';
    }
    if (next !== this.gaze()) {
      this.ngZone.run(() => this.gaze.set(next));
    }
  }

  private lastAssistant = computed(() => [...this.messages()].reverse().find(m => m.role === 'assistant') ?? null);
  speechReply = computed(() => {
    const m = this.lastAssistant();
    return m && m.id !== this.dismissedId() ? m : null;
  });

  // الحالة الأساسية (للحركة)
  avatarMode = computed<AvatarState>(() => {
    if (this.aiService.isListening()) return 'listening';
    if (this.aiService.isProcessing()) return 'thinking';
    if (this.speaking() || this.aiService.isSpeaking() || this.singing()) return 'talking';
    if (this.happy()) return 'happy';
    if (this.isOpen() && this.userInput().trim()) return 'listening'; // بتقرا اللي بتكتبيه
    return 'idle';
  });

  // الصورة المعروضة (وهي بتتكلم بنبدّل بين فم مفتوح ومقفول)
  avatarState = computed<AvatarPose>(() => {
    const mode = this.avatarMode();
    // المفاجأة بتغلب أي وضع تاني لحظة سماع اسمها
    if (this.surprised() && !this.aiService.isSpeaking()) return 'surprised';
    if (mode === 'talking') return this.mouthOpen() ? 'talking' : 'idle';
    if (mode === 'idle') {
      if (this.alerting()) return 'happy';
      if (this.sleeping()) return 'sleep';
      if (this.sad()) return 'sad';
      if (this.listenMode() === 'quran') return 'sleep';
      if (this.wave()) return 'wave';
      if (this.blink()) return 'blink';
      if (this.gaze()) return this.gaze()!;
      return this.flair() ?? 'idle';
    }
    return mode;
  });

  // الشخصية كاملة (للشاشات الكبيرة) والنصفية (للموبايل)
  avatarFullSrc = computed(() => this.srcFor(this.avatarState()));

  stateLabel = computed(() => {
    switch (this.avatarMode()) {
      case 'listening': return 'باسمعك...';
      case 'thinking': return 'بفكر...';
      default: return '';
    }
  });

  isCoverPage = toSignal(
    this.router.events.pipe(
      filter(event => event instanceof NavigationEnd),
      map((event: any) => event.urlAfterRedirects === '/' || event.urlAfterRedirects === '/cover')
    ),
    { initialValue: this.router.url === '/' || this.router.url === '/cover' }
  );

  constructor() {
    // لما جنس الحساب يتحمل من Firestore (أو يتغير) نبدل الشخصية لو مش مطابقة
    effect(() => {
      const prefix = this.profile.isMale() ? 'boy' : 'girl';
      untracked(() => {
        if (!this.avatarId().startsWith(prefix)) this.chooseOutfit(prefix);
      });
    });

    // تذكير عيد الميلاد (قبلها بـ 10 و5 أيام) وحفلة يوم عيد الميلاد
    effect(() => {
      const due = this.birthday.due();
      if (!due || this.isCoverPage() || this.partyStarted) return;
      untracked(() => {
        this.partyStarted = true;
        this.partyTimer = setTimeout(() => this.runBirthday(due), 2500);
      });
    });

    // تحميل مسبق لكل صور الشخصية عشان ما يحصلش وميض عند تبديل الحالة
    this.STATES.forEach(state => {
      new Image().src = this.srcFor(state);
    });
    this.EXTRA_POSES.forEach(pose => (new Image().src = this.srcFor(pose)));

    // رمشة عين كل كام ثانية (عشوائي)
    const scheduleBlink = () => {
      this.blinkTimer = setTimeout(() => {
        this.pose(this.blink, 160);
        scheduleBlink();
      }, 2500 + Math.random() * 3500);
    };
    scheduleBlink();

    // تحية في الأول
    this.poseTimers.add(setTimeout(() => this.pose(this.wave, 2200), 700));

    // بتزعل شوية لما يحصل خطأ
    effect(() => {
      if (this.aiService.errorMessage()) {
        this.sad.set(true);
        if (this.sadTimer) clearTimeout(this.sadTimer);
        if (this.listenTimer) clearTimeout(this.listenTimer);
        this.sadTimer = setTimeout(() => this.sad.set(false), 4000);
      }
    });

    // الفم بيتحرك طول ما البنت بتتكلم (كتابة الرد أو صوت شغال فعلاً)
    effect(() => {
      const talking = this.speaking() || this.aiService.isSpeaking() || this.singing();
      if (talking && !this.mouthTimer) {
        this.mouthOpen.set(true);
        this.mouthTimer = setInterval(() => this.mouthOpen.update(v => !v), 190);
      } else if (!talking && this.mouthTimer) {
        clearInterval(this.mouthTimer);
        this.mouthTimer = null;
        this.mouthOpen.set(true);
      }
    });

    effect(() => {
      const voiceText = this.aiService.transcript();
      if (voiceText) {
        this.userInput.set(voiceText);
      }
    });

    this.ngZone.runOutsideAngular(() => {
      document.addEventListener('mousemove', this.onMouseMove, { passive: true });
      document.addEventListener('pointerdown', this.onPointerDown, { passive: true });
      window.addEventListener('resize', this.resizeFx);
    });

    // كل كام ثانية حركة صغيرة عشوائية وهي ساكتة
    this.flairTimer = setInterval(() => {
      if (this.avatarMode() !== 'idle' || this.sleeping()) return;
      const options: AvatarPose[] = ['listening', 'thinking', 'think'];
      this.flair.set(options[Math.floor(Math.random() * options.length)]);
      this.flairOffTimer = setTimeout(() => this.flair.set(null), 1400);
    }, 6500);

    // رسالة الترحيب بتختفي لوحدها بعد شوية
    this.greetingTimer = setTimeout(() => this.greetingVisible.set(false), 9000);

    // استقبال الصوت المسجل عالي الدقة وإرساله مباشرة لـ Gemini
    this.aiService.onAudioRecordedCallback = (base64Audio: string, mimeType: string) => {
      this.ngZone.run(async () => {
        const result = await this.aiService.processUserAudio(base64Audio, mimeType);
        if (result) {
          this.addUserMessage(result.transcribedText?.trim() || 'رسالة صوتية', true);
          this.userInput.set('');
          this.aiService.transcript.set('');
          this.showReply(result);
        }
      });
    };

    // استقبال أمر وضع النداء "يا سكينة"
    this.aiService.onWakeWordDetectedCallback = () => {
      this.ngZone.run(() => {
        this.isOpen.set(true);
        this.pose(this.surprised, 650);
        this.playSurpriseSound();
      });
    };

    this.aiService.onAutoSendCallback = (spokenText: string) => {
      this.ngZone.run(() => {
        this.userInput.set(spokenText);
        this.sendMessage();
      });
    };
  }

  toggleChat(): void {
    this.isOpen.update(open => !open);
  }

  closeChat(): void {
    this.isOpen.set(false);
  }

  // الضغط المستمر على المايك: نمنع السحب/التحديد ونثبّت المؤشر عشان الرفع يتلقط صح
  onMicDown(event: PointerEvent): void {
    event.preventDefault();
    try {
      (event.currentTarget as HTMLElement).setPointerCapture(event.pointerId);
    } catch {
      // مش مشكلة لو المتصفح ما دعمهاش
    }
    console.log('[سكينة] بدأ تسجيل المايك');
    this.aiService.startVoiceHold();
  }

  // الضغط على البنت: بتفرح وتفتح/تقفل خانة الكلام
  onGirlClick(): void {
    // الضغط على البنت بيفتح الخانة بس، والقفل من زرار ✕ اللي فوق الخانة
    this.greetingVisible.set(false);
    if (!this.isOpen()) {
      this.isOpen.set(true);
      this.pose(this.wave, 1800);
    }
  }

  clearChat(): void {
    this.stopTalking();
    this.messages.set([]);
    this.dismissedId.set(null);
    this.userBubbleId.set(null);
  }

  async sendMessage(): Promise<void> {
    const text = this.userInput().trim();
    if (!text || this.aiService.isProcessing()) return;

    this.greetingVisible.set(false);
    const userMsgId = this.addUserMessage(text, false);
    this.userInput.set('');
    this.aiService.transcript.set('');

    // أوامر السماع (قرآن/أغاني) بنفهمها هنا من غير ما نستهلك أمر من الـ AI
    const listen = this.detectListen(text);
    if (listen) {
      await this.handleListen(listen);
      return;
    }

    const result = await this.aiService.processUserCommand(text);

    if (result) {
      this.showReply(result);
    } else {
      // فشل الطلب: نشيل الرسالة ونرجّع النص عشان تقدر تعيد المحاولة
      this.messages.update(list => list.filter(m => m.id !== userMsgId));
      this.userInput.set(text);
    }
  }

  // رد نصي بس (من غير مهام): لازم كل المصفوفات تبقى موجودة عشان القالب و hasActions
  private plainReply(text: string, extra: Partial<AiParsedResponse> = {}): AiParsedResponse {
    return {
      replyMessage: text,
      dailyTasks: [],
      monthlyEvents: [],
      expenses: [],
      yearlyGoals: [],
      habitActions: [],
      ...extra,
    };
  }

  hasActions(res: AiParsedResponse): boolean {
    return (
      res.dailyTasks.length > 0 ||
      (res.completeTasks?.length ?? 0) > 0 ||
      res.monthlyEvents.length > 0 ||
      res.expenses.length > 0 ||
      res.yearlyGoals.length > 0 ||
      res.habitActions.length > 0 ||
      res.budgetUpdates?.totalIncome != null ||
      res.budgetUpdates?.allocatedSavings != null ||
      !!res.timerAction?.command
    );
  }

  ngOnDestroy(): void {
    this.song.stop();
    if (this.partyTimer) clearTimeout(this.partyTimer);
    this.stopTalking();
    document.removeEventListener('mousemove', this.onMouseMove);
    document.removeEventListener('pointerdown', this.onPointerDown);
    window.removeEventListener('resize', this.resizeFx);
    if (this.fxRaf) cancelAnimationFrame(this.fxRaf);
    if (this.userBubbleTimer) clearTimeout(this.userBubbleTimer);
    if (this.mouthTimer) clearInterval(this.mouthTimer);
    if (this.happyTimer) clearTimeout(this.happyTimer);
    if (this.greetingTimer) clearTimeout(this.greetingTimer);
    if (this.flairTimer) clearInterval(this.flairTimer);
    if (this.blinkTimer) clearTimeout(this.blinkTimer);
    if (this.sadTimer) clearTimeout(this.sadTimer);
    this.poseTimers.forEach(t => clearTimeout(t));
    if (this.flairOffTimer) clearTimeout(this.flairOffTimer);
  }

  // ==================== المحادثة ====================
  private addUserMessage(text: string, viaVoice: boolean): number {
    const id = this.nextId++;
    this.messages.update(list => [...list, { id, role: 'user', text, shown: text, viaVoice }]);
    // الكلام المكتوب أو اللي بيظهر في الخانة مش محتاج فقاعة؛ بنظهر بس اللي اتسجل بالمايك (الضغط المستمر) ولمدة قصيرة
    if (viaVoice) {
      this.userBubbleId.set(id);
      if (this.userBubbleTimer) clearTimeout(this.userBubbleTimer);
      this.userBubbleTimer = setTimeout(() => this.userBubbleId.set(null), 2500);
    }
    return id;
  }

  private showReply(result: AiParsedResponse): void {
    if (result.listenAction) this.applyListenAction(result.listenAction);
    const id = this.nextId++;
    const text = result.replyMessage ?? '';
    this.messages.update(list => [...list, { id, role: 'assistant', text, shown: '', result }]);
    this.revealReply(id, text, result);
  }

  // تأثير الكتابة التدريجية: الشخصية بتتكلم وفمها بيتحرك أثناءها
  private revealReply(id: number, fullText: string, result: AiParsedResponse): void {
    this.stopTalking();
    if (this.happyTimer) clearTimeout(this.happyTimer);
    this.happy.set(false);

    const chars = Array.from(fullText);
    if (chars.length === 0) {
      this.finishReveal(result);
      return;
    }

    // مدة الكلام: أطول لو الرد الصوتي شغال عشان البنت تفضل بتتكلم طول ما الصوت شغال
    const perChar = this.aiService.isVoiceReplyEnabled() ? 75 : 30;
    const maxMs = this.aiService.isVoiceReplyEnabled() ? 15000 : 5000;
    const durationMs = Math.min(maxMs, Math.max(1200, chars.length * perChar));
    const step = Math.max(1, Math.ceil(chars.length / (durationMs / 40)));
    let shownCount = 0;

    this.speaking.set(true);
    this.typeTimer = setInterval(() => {
      shownCount = Math.min(chars.length, shownCount + step);
      const shown = chars.slice(0, shownCount).join('');
      this.messages.update(list => list.map(m => (m.id === id ? { ...m, shown } : m)));
      if (shownCount >= chars.length) {
        this.finishReveal(result);
      }
    }, 40);
  }

  private finishReveal(result: AiParsedResponse): void {
    this.stopTalking();
    if (this.hasActions(result)) {
      this.celebrate(2600);
    }
  }

  private celebrate(ms: number): void {
    if (this.happyTimer) clearTimeout(this.happyTimer);
    this.happy.set(true);
    this.happyTimer = setTimeout(() => this.happy.set(false), ms);
  }

  private stopTalking(): void {
    if (this.typeTimer) {
      clearInterval(this.typeTimer);
      this.typeTimer = null;
    }
    this.speaking.set(false);
  }

  // ==================== عيد الميلاد ====================
  private runBirthday(phase: BirthdayPhase): void {
    this.birthday.markShown(phase);
    const p = this.profile;
    const voc = p.vocative();
    const days = this.birthday.daysUntil() ?? 0;

    if (phase === 'ten') {
      const text = `${voc}، فاضل ${this.birthday.daysWord(days)} على عيد ميلادك 🎂 ${p.g('جهزي', 'جهز')} نفسك، أنا محضّرالك مفاجأة 🎁`;
      this.showReply(this.plainReply(text));
      this.celebrate(3000);
      void this.aiService.speakReply(text);
      return;
    }
    if (phase === 'five') {
      const when = days === 1 ? 'بكرة عيد ميلادك' : `فاضل ${this.birthday.daysWord(days)} بس على عيد ميلادك`;
      const text = `${when} ${voc} 🎈 ${p.g('مستعدة', 'مستعد')} للاحتفال؟ أنا متحمسة أكتر منك!`;
      this.showReply(this.plainReply(text));
      this.celebrate(3500);
      void this.aiService.speakReply(text);
      return;
    }
    void this.startParty();
  }

  private async startParty(): Promise<void> {
    const p = this.profile;
    this.stopTalking();
    this.partying.set(true);
    this.happy.set(true);
    this.isOpen.set(false);
    this.greetingVisible.set(false);
    this.partyLine.set(`كل سنة ${p.g('وانتي', 'وانت')} طيب${p.g('ة', '')} ${p.vocative()} 🎂`);

    await this.song.play(p.name(), this.aiService.isVoiceReplyEnabled(), {
      onLine: (i, text) => {
        this.ngZone.run(() => {
          // صوتها هي بيغني الكلمات (الاسم داخل السطر التالت)
          if (this.aiService.isVoiceReplyEnabled()) {
            const sung = ['Happy birthday to you', 'Happy birthday to you', `Happy birthday dear ${p.name()}`, 'Happy birthday to you'];
            void this.aiService.speakReply(sung[i]);
          }
          this.partyLine.set(text);
          this.singing.set(true);
          // الفم بيقفل لحظة بين كل سطر
          setTimeout(() => this.singing.set(false), 2200);
        });
      },
      onWaitingForTap: () => this.ngZone.run(() => this.partyLine.set('اضغط في أي مكان عشان أغنيلك 🎶'.replace('اضغط', p.g('اضغطي', 'اضغط')))),
      onEnd: () => this.ngZone.run(() => this.finishParty(true)),
    });
  }

  private finishParty(withWish: boolean): void {
    const p = this.profile;
    this.singing.set(false);
    this.partying.set(false);
    this.partyLine.set(null);
    this.happy.set(false);
    if (!withWish) return;
    const text = `كل سنة ${p.g('وانتي', 'وانت')} طيب${p.g('ة', '')} يا ${p.name()} 🎂🎉 عيد ميلاد سعيد! ربنا يسعد قلبك ويحقق كل اللي نفسك فيه 🤍`;
    this.showReply(this.plainReply(text));
    this.celebrate(4000);
    void this.aiService.speakReply(text);
  }

  stopParty(): void {
    this.song.stop();
    this.finishParty(false);
  }

  // ==================== الشخصية ====================
  // يشغّل وضعية لمدة ms وبعدين يطفيها
  private pose(flag: ReturnType<typeof signal<boolean>>, ms: number): void {
    flag.set(true);
    const t = setTimeout(() => {
      flag.set(false);
      this.poseTimers.delete(t);
    }, ms);
    this.poseTimers.add(t);
  }

  private srcFor(state: AvatarPose): string {
    const id = this.avatarId();
    const prefix = id.split('-')[0];
    const folder = prefix === 'boy' ? 'design-boy' : 'design-girl';
    return `${folder}/${id}/${prefix}-${this.resolvePose(state)}-full.webp`;
  }

  // الأطقم اللي ماعندهاش الوضعيات الإضافية بتستخدم أقرب وضعية أساسية
  private resolvePose(state: AvatarPose): AvatarPose {
    const outfit = this.outfits.find(o => o.id === this.avatarId());
    if (!outfit || outfit.full || this.STATES.includes(state as AvatarState)) return state;
    return state === 'wave' ? 'happy' : state === 'think' ? 'thinking' : 'idle';
  }

  // صوت مفاجأة قصير ولطيف (مصنوع بالكود، من غير ملف صوت)
  private audioCtx: AudioContext | null = null;
  private playSurpriseSound(): void {
    if (!this.aiService.isVoiceReplyEnabled()) return;
    try {
      const Ctx = window.AudioContext || (window as any).webkitAudioContext;
      this.audioCtx ??= new Ctx();
      const ctx = this.audioCtx;
      if (ctx.state === 'suspended') void ctx.resume();
      const t0 = ctx.currentTime;
      const blip = (start: number, from: number, to: number, dur: number) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(from, t0 + start);
        osc.frequency.exponentialRampToValueAtTime(to, t0 + start + dur);
        gain.gain.setValueAtTime(0.0001, t0 + start);
        gain.gain.exponentialRampToValueAtTime(0.2, t0 + start + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.0001, t0 + start + dur);
        osc.connect(gain).connect(ctx.destination);
        osc.start(t0 + start);
        osc.stop(t0 + start + dur + 0.02);
      };
      // "أوه!" : نغمتين طالعين بسرعة
      blip(0, 520, 780, 0.14);
      blip(0.13, 780, 1180, 0.2);
    } catch { /* الصوت مش أساسي */ }
  }

  // ===== سماع القرآن والأغاني =====
  private detectListen(raw: string): 'quran' | 'music' | 'stop' | null {
    const t = raw
      .replace(/[\u064B-\u065F\u0670]/g, '')
      .replace(/[أإآ]/g, 'ا')
      .replace(/ة/g, 'ه')
      .replace(/ى/g, 'ي');
    if (t.length > 50 || /(ضيف|مهمه|ذكر|منبه|فكر|اضافه|سجل)/.test(t)) return null;
    const quran = /(قران|قرءان|سوره|تلاوه|ايات|الشيخ)/;
    const music = /(اغاني|اغنيه|موسيقي|مزيكا|غنا)/;
    if (/(خلصت|وقفت|قفلت|كفايه|بطلت)/.test(t) && (quran.test(t) || music.test(t) || /سماع/.test(t))) return 'stop';
    if (!/(هسمع|هاسمع|هشغل|بسمع|سامعه|سامع|شغلت)/.test(t)) return null;
    if (quran.test(t)) return 'quran';
    if (music.test(t)) return 'music';
    return null;
  }

  private applyListenAction(action: 'quran' | 'music' | 'stop'): void {
    if (this.listenTimer) clearTimeout(this.listenTimer);
    if (action === 'quran') {
      this.listenMode.set('quran');
      // لو نسيتي تقفليه، بيقفل لوحده بعد ساعة
      this.listenTimer = setTimeout(() => this.listenMode.set(null), 60 * 60 * 1000);
    } else {
      this.listenMode.set(null);
      if (action === 'music') this.celebrate(2600);
    }
  }

  private async handleListen(action: 'quran' | 'music' | 'stop'): Promise<void> {
    const p = this.profile;
    const voc = p.vocative();
    const replies = {
      quran: `تقبّل الله منك ${voc} 🤍 ربنا يجعله نور لقلبك. هسكت وأسمع ${p.g('معاكي', 'معاك')}.`,
      music: `${voc}، خلينا نسمع حاجة تريّح قلبك وتفيدك 🤍 ${p.g('جرّبي', 'جرّب')} قرآن أو محاضرة حلوة، وأنا جنبك.`,
      stop: `تقبّل الله 🤍 ${p.g('قوليلي', 'قولي')} أضيفلك إيه في يومك.`,
    };
    const text = replies[action];
    this.showReply(this.plainReply(text, { listenAction: action }));
    await this.aiService.speakReply(text);
  }

  // أزرار الاختصار
  toggleQuranMode(): void {
    void this.handleListen(this.listenMode() === 'quran' ? 'stop' : 'quran');
  }

  musicNudge(): void {
    void this.handleListen('music');
  }

  toggleOutfits(): void {
    this.showOutfits.update(v => !v);
  }

  chooseOutfit(id: string): void {
    this.avatarId.set(id);
    try {
      localStorage.setItem(this.AVATAR_KEY, id);
    } catch { /* مش مشكلة */ }
    [...this.STATES, ...this.EXTRA_POSES].forEach(p => (new Image().src = this.srcFor(p)));
    this.showOutfits.set(false);
    this.pose(this.wave, 1500);
  }

  onImgError(event: Event): void {
    console.warn('صورة الشخصية مش موجودة في:', (event.target as HTMLImageElement).src);
  }

  // اختيار الشخصية: بنت (سكينة) أو راجل (سكين)
  chooseGender(gender: 'female' | 'male'): void {
    this.profile.setGender(gender);
    this.chooseOutfit(gender === 'male' ? 'boy' : 'girl');
    this.showOutfits.set(true);
  }

  private loadAvatarId(): string {
    const defaultId = this.profile.isMale() ? 'boy' : 'girl';
    try {
      const saved = localStorage.getItem(this.AVATAR_KEY);
      // لو المحفوظ مش من نفس نوع الشخصية الحالية نرجع للافتراضي
      return saved && saved.startsWith(defaultId) ? saved : defaultId;
    } catch {
      return defaultId;
    }
  }
}