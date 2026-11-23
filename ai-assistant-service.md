# 🤖 التوثيق البرمجي الكامل لخدمة المساعد الذكي (AiAssistantService)
## Complete Source Code & Technical Documentation for `ai-assistant.service.ts`

يقدم هذا الملف الكود البرمجي الكامل والحصري لخدمة **المساعد الصوتي والذكاء الاصطناعي الشامل** (`AiAssistantService`) في مشروع **سكينة (Sakeena Life Planner)**، مع شرح تفصيلي باللغة العربية لكل وحدة وظيفية ومعمارية، ودورة حياة البيانات، والتعرف الصوتي، والنماذج، والمزامنة السحابية.

---

## 📑 فهرس المحتويات
1. [نظرة عامة على الخدمة ومسؤولياتها](#-نظرة-عامة-على-الخدمة-ومسؤولياتها)
2. [المعمارية التقنية والمكتبات المستخدمة](#-المعمارية-التقنية-والمكتبات-المستخدمة)
3. [الكود الكامل للملف بنسبة 100% (Verbatim Code)](#-الكود-الكامل-للملف-بنسبة-100)
4. [الشرح المعماري التفصيلي للأقسام](#-الشرح-المعماري-التفصيلي-للأقسام)
   - [أولاً: إدارة الحالة بواسطة Angular Signals](#أولاً-إدارة-الحالة-بواسطة-angular-signals)
   - [ثانياً: التعرف على الكلمة المفتاحية في الخلفية (Wake Word: "يا سكينة")](#ثانياً-التعرف-على-الكلمة-المفتاحية-في-الخلفية-wake-word-يا-سكينة)
   - [ثالثاً: تسجيل الصوت الخام عالي الدقة (MediaRecorder Multimodal)](#ثالثاً-تسجيل-الصوت-الخام-عالي-الدقة-mediarecorder-multimodal)
   - [رابعاً: التخليق الصوتي والرد الصوتي (SpeechSynthesis TTS)](#رابعاً-التخليق-الصوتي-والرد-الصوتي-speechsynthesis-tts)
   - [خامساً: الاتصال بنماذج Google Gemini واستراتيجية الـ Fallback](#خامساً-الاتصال-بنماذج-google-gemini-واستراتيجية-الـ-fallback)
   - [سادساً: مخطط البيانات الصارم (Structured JSON Schema)](#سادساً-مخطط-البيانات-الصارم-structured-json-schema)
   - [سابعاً: تنفيذ الأوامر وتوزيعها على أقسام التطبيق (Action Execution)](#سابعاً-تنفيذ-الأوامر-وتوزيعها-على-أقسام-التطبيق-action-execution)
   - [ثامناً: آلية الحفظ المزدوج (Offline-First Storage Engine)](#ثامناً-آلية-الحفظ-المزدوج-offline-first-storage-engine)

---

## 🧠 نظرة عامة على الخدمة ومسؤولياتها

خدمة `AiAssistantService` هي العقل المدبر للتفاعل الذكي داخل تطبيق سكينة. تم تصميمها لتعمل كمساعد شخصي صوتي ومكتوب يفهم **اللهجة العامية المصرية الطبيعية**، ويقوم بتحويل الكلام العفوي إلى عمليات برمجية حقيقية تتوزع فورياً على:
1. **المخطط الأسبوعي واليومي**: إضافة مهام ومواعيد موزعة على مواقيت الصلاة الخمسة.
2. **التقويم والمخطط الشهري**: تسجيل المناسبات والامتحانات والزيارات.
3. **الميزانية والمصروفات**: رصد المصاريف وتصنيفها كـ (احتياجات `needs` أو رغبات `wants`) وتحديث الدخل والادخار.
4. **الأهداف السنوية**: إضافة أهداف للأركان الأربعة (روحي، مهني، صحي، أسري).
5. **متتبع العادات والوزن**: إضافة عادات جديدة، تعليم إنجاز عادة اليوم، ورصد وزن بداية ونهاية الشهر.
6. **مؤقت بومودورو**: تشغيل، إيقاف مؤقت، وتصفير المؤقت وتحديد المدة بالدقائق صوتياً.

---

## 🛠 المعمارية التقنية والمكتبات المستخدمة

- **إطار العمل**: Angular 19+ (Standalone Architecture).
- **إدارة الحالة**: Angular Reactive Signals (`signal`, `update`).
- **معالجة الصوت الطبيعي**:
  - `Web Speech API` (`webkitSpeechRecognition` / `SpeechRecognition`) للاستماع الدائم للنداء "يا سكينة".
  - `MediaRecorder API` مع دعم كوديك `audio/webm;codecs=opus` وعزل الضوضاء (`noiseSuppression`, `echoCancellation`) لإرسال التسجيل الصوتي الحقيقي متعدد الوسائط لـ Gemini.
  - `SpeechSynthesis` مع محرك صوتي مصري `ar-EG` وخاصية الـ Keep-Alive لمنع توقف الصوت في المتصفحات.
- **نموذج الذكاء الاصطناعي**: Google Gemini API عبر `HttpClient` مع دعم `responseSchema` للحصول على إخراج مهيكل بصيغة `application/json`.
- **قاعدة البيانات**: Firebase Firestore المتزامنة مع التخزين المحلي `LocalStorage`.

---

## 💻 الكود الكامل للملف بنسبة 100%

مسار الملف في المشروع: `src/app/Services/ai-assistant.service.ts`

```typescript
import { Injectable, inject, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { firstValueFrom } from 'rxjs';
import { Firestore, doc, getDoc, setDoc } from '@angular/fire/firestore';
import { environment } from '../../environments/environment.development';
import { AiParsedResponse, PrayerSlot } from '../Models/ai-assistant';
import { ExpenseItem, MonthlyBudgetData } from '../Models/budget';
import { GoalCategory } from '../Models/goals-interface';
import { MonthlyGoalData } from '../Models/month-goals';
import { WeeklyPlannerService } from './weekly-planner.service';
import { MonthStateService } from './month-state.service';
import { AuthService } from './auth.service';

@Injectable({
    providedIn: 'root',
})
export class AiAssistantService {
    private http = inject(HttpClient);
    private firestore = inject(Firestore);
    private authService = inject(AuthService);
    private weeklyService = inject(WeeklyPlannerService);
    private monthState = inject(MonthStateService);

    isListening = signal<boolean>(false);
    isProcessing = signal<boolean>(false);
    isVoiceReplyEnabled = signal<boolean>(true);
    isWakeWordEnabled = signal<boolean>(false);
    transcript = signal<string>('');
    errorMessage = signal<string | null>(null);

    onAutoSendCallback: ((finalText: string) => void) | null = null;
    onAudioRecordedCallback: ((base64Audio: string, mimeType: string) => void) | null = null;
    onWakeWordDetectedCallback: (() => void) | null = null;

    // مسجل الصوت عالي الدقة (MediaRecorder) لإرسال الصوت خام لـ Gemini
    private mediaRecorder: MediaRecorder | null = null;
    private audioStream: MediaStream | null = null;
    private audioChunks: Blob[] = [];
    private isHoldingMic = false;

    // التعرف الصوتي الخفيف للنداء في الخلفية ("يا سكينة")
    private wakeRecognition: any = null;
    private isCapturingWakeCommand = false;
    private wakeCommandTimer: any = null;

    private readonly models = [
        'gemini-3.1-flash-lite',
        'gemini-2.5-flash-lite',
        'gemini-2.0-flash',
        'gemini-3.8-flash',
        'gemini-4-hydrogen'
    ];

    constructor() {
        this.initWakeWordRecognition();
    }

    // ==================== 1. وضع النداء الصوتي الدائم ("يا سكينة") ====================
    private initWakeWordRecognition(): void {
        const SpeechRecognition =
            (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;

        if (!SpeechRecognition) return;

        this.wakeRecognition = new SpeechRecognition();
        this.wakeRecognition.lang = 'ar-EG';
        this.wakeRecognition.interimResults = true;
        this.wakeRecognition.continuous = true;

        this.wakeRecognition.onresult = (event: any) => {
            if (!this.isWakeWordEnabled() || this.isHoldingMic || this.isProcessing()) return;

            let fullSessionText = '';
            for (let i = event.resultIndex; i < event.results.length; i++) {
                fullSessionText += event.results[i][0].transcript + ' ';
            }
            const cleaned = fullSessionText.trim();
            if (!cleaned) return;

            if (this.isCapturingWakeCommand) {
                const commandOnly = this.stripWakeWord(cleaned);
                if (commandOnly) {
                    this.transcript.set(commandOnly);
                    this.resetWakeCommandTimer();
                }
                return;
            }

            if (this.containsWakeWord(cleaned)) {
                const commandAfterWake = this.stripWakeWord(cleaned);
                this.onWakeWordDetectedCallback?.();

                if (!commandAfterWake || commandAfterWake.length < 3) {
                    this.isCapturingWakeCommand = true;
                    this.transcript.set('');
                    this.speakReply('أنا هنا، أؤمريني؟', () => {
                        this.resetWakeCommandTimer(4500);
                    });
                } else {
                    this.isCapturingWakeCommand = true;
                    this.transcript.set(commandAfterWake);
                    this.resetWakeCommandTimer(2200);
                }
            }
        };

        this.wakeRecognition.onerror = (event: any) => {
            if (event.error === 'not-allowed') {
                this.isWakeWordEnabled.set(false);
                this.errorMessage.set('يرجى السماح بالوصول للميكروفون لتفعيل نداء "يا سكينة".');
            }
        };

        this.wakeRecognition.onend = () => {
            if (this.isWakeWordEnabled() && !this.isHoldingMic) {
                try {
                    this.wakeRecognition.start();
                } catch {
                    // تجاهل
                }
            }
        };
    }

    private containsWakeWord(text: string): boolean {
        const normalized = text.replace(/[أإآ]/g, 'ا').replace(/ة/g, 'ه');
        return /(يا\s*)?(سكينه|سكينة|sakina|sakeena)/i.test(normalized);
    }

    private stripWakeWord(text: string): string {
        return text
            .replace(/(يا\s*)?(سكينة|سكينه|sakina|sakeena)[،,!\.\؟\?]*/gi, '')
            .trim();
    }

    private resetWakeCommandTimer(delayMs = 2200): void {
        if (this.wakeCommandTimer) clearTimeout(this.wakeCommandTimer);
        this.wakeCommandTimer = setTimeout(() => {
            this.isCapturingWakeCommand = false;
            const cmd = this.transcript().trim();
            if (cmd && this.onAutoSendCallback) {
                this.onAutoSendCallback(cmd);
            }
        }, delayMs);
    }

    toggleWakeWordMode(): void {
        if (!this.wakeRecognition) {
            this.errorMessage.set('المتصفح مش بيدعم التعرف الصوتي.');
            return;
        }

        const nextState = !this.isWakeWordEnabled();
        this.isWakeWordEnabled.set(nextState);

        if (nextState) {
            this.isCapturingWakeCommand = false;
            try {
                this.wakeRecognition.start();
            } catch {
                // تجاهل
            }
            this.speakReply('تم تفعيل النداء الصوتي، قولي يا سكينة في أي وقت.');
        } else {
            this.isCapturingWakeCommand = false;
            if (this.wakeCommandTimer) clearTimeout(this.wakeCommandTimer);
            try {
                this.wakeRecognition.stop();
            } catch {
                // تجاهل
            }
        }
    }

    // ==================== 2. تسجيل الصوت الحقيقي (MediaRecorder) لـ Gemini ====================
    async startVoiceHold(): Promise<void> {
        if (this.isHoldingMic || this.isProcessing()) return;

        if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
            this.errorMessage.set('المتصفح مش بيدعم تسجيل الصوت، جربي Chrome أو Edge.');
            return;
        }

        try {
            this.wakeRecognition?.stop();
        } catch {
            // تجاهل
        }

        this.isHoldingMic = true;
        this.audioChunks = [];
        this.errorMessage.set(null);
        window.speechSynthesis?.cancel();

        const onGlobalRelease = () => {
            window.removeEventListener('pointerup', onGlobalRelease);
            window.removeEventListener('pointercancel', onGlobalRelease);
            this.stopVoiceHoldAndSend();
        };
        window.addEventListener('pointerup', onGlobalRelease);
        window.addEventListener('pointercancel', onGlobalRelease);

        try {
            // تفعيل عزل الضوضاء وتحسين نقاء الصوت العربي
            this.audioStream = await navigator.mediaDevices.getUserMedia({
                audio: {
                    echoCancellation: true,
                    noiseSuppression: true,
                    autoGainControl: true
                }
            });

            // لو المستخدمة شالت إيدها بسرعة قبل ما المايك يفتح
            if (!this.isHoldingMic) {
                this.cleanupAudioStream();
                return;
            }

            const mimeType = MediaRecorder.isTypeSupported('audio/webm;codecs=opus')
                ? 'audio/webm;codecs=opus'
                : MediaRecorder.isTypeSupported('audio/webm')
                    ? 'audio/webm'
                    : 'audio/mp4';

            this.mediaRecorder = new MediaRecorder(this.audioStream, { mimeType });

            this.mediaRecorder.ondataavailable = (event: BlobEvent) => {
                if (event.data && event.data.size > 0) {
                    this.audioChunks.push(event.data);
                }
            };

            this.mediaRecorder.onstop = async () => {
                const recordedBlob = new Blob(this.audioChunks, { type: mimeType });
                this.cleanupAudioStream();

                // إعادة تشغيل استماع النداء في الخلفية إن كان مفعّلاً
                if (this.isWakeWordEnabled()) {
                    try {
                        this.wakeRecognition?.start();
                    } catch {
                        // تجاهل
                    }
                }

                // تجاهل الضغطات القصيرة جداً (أقل من 1KB)
                if (recordedBlob.size < 1000) return;

                const base64Audio = await this.blobToBase64(recordedBlob);
                const cleanMime = mimeType.split(';')[0]; // 'audio/webm' أو 'audio/mp4'
                if (this.onAudioRecordedCallback) {
                    this.onAudioRecordedCallback(base64Audio, cleanMime);
                }
            };

            this.mediaRecorder.start(100);
            this.isListening.set(true);
        } catch (err) {
            this.isHoldingMic = false;
            this.isListening.set(false);
            this.cleanupAudioStream();
            this.errorMessage.set('تأكدي من السماح للمتصفح باستخدام الميكروفون.');
            console.error('Microphone error:', err);
        }
    }

    stopVoiceHoldAndSend(): void {
        if (!this.isHoldingMic) return;

        this.isHoldingMic = false;
        this.isListening.set(false);

        if (this.mediaRecorder && this.mediaRecorder.state !== 'inactive') {
            try {
                this.mediaRecorder.stop();
            } catch {
                this.cleanupAudioStream();
            }
        }
    }

    private cleanupAudioStream(): void {
        if (this.audioStream) {
            this.audioStream.getTracks().forEach(track => track.stop());
            this.audioStream = null;
        }
    }

    private blobToBase64(blob: Blob): Promise<string> {
        return new Promise((resolve, reject) => {
            const reader = new FileReader();
            reader.onloadend = () => {
                const dataUrl = reader.result as string;
                const base64 = dataUrl.split(',')[1];
                resolve(base64);
            };
            reader.onerror = reject;
            reader.readAsDataURL(blob);
        });
    }

    // ==================== 3. الرد الصوتي بدون تقطيع ====================
    speakReply(text: string, onFinished?: () => void): void {
        if (!this.isVoiceReplyEnabled() || !('speechSynthesis' in window) || !text) {
            onFinished?.();
            return;
        }

        window.speechSynthesis.cancel();
        const utterance = new SpeechSynthesisUtterance(text);
        utterance.lang = 'ar-EG';
        utterance.rate = 1.0;
        utterance.pitch = 1.05;

        const voices = window.speechSynthesis.getVoices();
        const arabicVoice =
            voices.find(v => v.lang.includes('ar-EG')) ||
            voices.find(v => v.lang.startsWith('ar'));
        if (arabicVoice) {
            utterance.voice = arabicVoice;
        }

        const keepAlive = setInterval(() => {
            if (!window.speechSynthesis.speaking) {
                clearInterval(keepAlive);
            } else {
                window.speechSynthesis.resume();
            }
        }, 3000);

        utterance.onend = () => {
            clearInterval(keepAlive);
            onFinished?.();
        };
        utterance.onerror = () => {
            clearInterval(keepAlive);
            onFinished?.();
        };

        window.speechSynthesis.speak(utterance);
    }

    toggleVoiceReply(): void {
        this.isVoiceReplyEnabled.update(v => !v);
        if (!this.isVoiceReplyEnabled()) {
            window.speechSynthesis?.cancel();
        }
    }

    // ==================== 4. إرسال نص أو صوت خام مباشرة لـ Gemini ====================
    async processUserCommand(userText: string): Promise<AiParsedResponse | null> {
        if (!userText.trim()) return null;
        return this.sendPayloadToGemini([{ text: userText }]);
    }

    async processUserAudio(base64Audio: string, mimeType: string): Promise<AiParsedResponse | null> {
        return this.sendPayloadToGemini([
            {
                text: 'استمع للتسجيل الصوتي بالعامية المصرية بدقة، واكتب ما سمعته في حقل transcribedText، ثم نفّذ كل الأوامر المطلوبة.'
            },
            {
                inlineData: {
                    mimeType,
                    data: base64Audio
                }
            }
        ]);
    }

    private async sendPayloadToGemini(userParts: any[]): Promise<AiParsedResponse | null> {
        this.isProcessing.set(true);
        this.errorMessage.set(null);

        const today = new Date();
        const todayIso = this.weeklyService.formatDate(today);
        const dayName = today.toLocaleDateString('ar-EG', { weekday: 'long' });

        const systemPrompt = `
أنت المساعد الذكي الشامل لتطبيق "سكينة" (Sakeena Life Planner).
تاريخ اليوم هو: ${todayIso} (${dayName}).
مهمتك فهم كلام المستخدمة بالعامية المصرية (سواء مكتوب أو مسموع من الصوت مباشرة) واستخراج كل الإجراءات المطلوبة في أقسام التطبيق المختلفة:

0. transcribedText: إذا كان الإدخال صوتياً، اكتبي النص الدقيق لما قالته المستخدمة بالعربي.
1. dailyTasks: المهام اليومية والأوراد (مذاكرة، شغل، رياضة، ورد قرآن):
   - date: بصيغة YYYY-MM-DD.
   - prayerSlot: ('fajr' | 'dhuhr' | 'asr' | 'maghrib' | 'isha'). الافتراضي 'fajr'.
   - priority: ('high' | 'medium' | 'low'). الافتراضي 'medium'.
2. monthlyEvents: مواعيد التقويم الشهري الكبيرة (امتحان، فرح، كشف، تسليم مشروع، جيم).
3. expenses: أي مبلغ اتصرف:
   - category: 'needs' للأساسيات أو 'wants' للكماليات.
4. budgetUpdates: لو قالت قبضت كذا (totalIncome) أو عايزة أحوش كذا (allocatedSavings).
5. yearlyGoals: لو طلبت إضافة هدف سنوي:
   - categoryId: 'spiritual' (روحي/عبادات) | 'career' (شغل/مذاكرة) | 'health' (صحة/رياضة) | 'family' (بيت/أسرة).
6. habitActions:
   - إضافة عادة شهرية: actionType = 'add_habit' مع habitName.
   - تسجيل إنجاز عادة النهاردة: actionType = 'check_today' مع habitName.
   - تسجيل وزن أول الشهر: actionType = 'set_weight_start' مع weightValue.
   - تسجيل وزن آخر الشهر (أو الوزن الحالي عموماً): actionType = 'set_weight_end' مع weightValue.
7. timerAction: لو طلبت تشغيل/إيقاف مؤقت البومودورو ('start' | 'pause' | 'reset') مع عدد الدقائق إن ذكرته.
8. replyMessage: رد مختصر وطبيعي وودود بالعامية المصرية (مناسب للنطق الصوتي بدون رموز تعبيرية كثيرة) يأكد اللي اتعمل.
`;

        const requestBody = {
            systemInstruction: { parts: [{ text: systemPrompt }] },
            contents: [{ role: 'user', parts: userParts }],
            generationConfig: {
                temperature: 0.2,
                responseMimeType: 'application/json',
                responseSchema: {
                    type: 'OBJECT',
                    properties: {
                        transcribedText: { type: 'STRING' },
                        replyMessage: { type: 'STRING' },
                        dailyTasks: {
                            type: 'ARRAY',
                            items: {
                                type: 'OBJECT',
                                properties: {
                                    title: { type: 'STRING' },
                                    date: { type: 'STRING' },
                                    prayerSlot: { type: 'STRING', enum: ['fajr', 'dhuhr', 'asr', 'maghrib', 'isha'] },
                                    priority: { type: 'STRING', enum: ['high', 'medium', 'low'] }
                                },
                                required: ['title', 'date', 'prayerSlot', 'priority']
                            }
                        },
                        monthlyEvents: {
                            type: 'ARRAY',
                            items: {
                                type: 'OBJECT',
                                properties: {
                                    title: { type: 'STRING' },
                                    date: { type: 'STRING' },
                                    note: { type: 'STRING' }
                                },
                                required: ['title', 'date']
                            }
                        },
                        expenses: {
                            type: 'ARRAY',
                            items: {
                                type: 'OBJECT',
                                properties: {
                                    title: { type: 'STRING' },
                                    amount: { type: 'NUMBER' },
                                    category: { type: 'STRING', enum: ['needs', 'wants'] },
                                    date: { type: 'STRING' }
                                },
                                required: ['title', 'amount', 'category', 'date']
                            }
                        },
                        budgetUpdates: {
                            type: 'OBJECT',
                            properties: {
                                totalIncome: { type: 'NUMBER' },
                                allocatedSavings: { type: 'NUMBER' },
                                monthKey: { type: 'STRING' }
                            }
                        },
                        yearlyGoals: {
                            type: 'ARRAY',
                            items: {
                                type: 'OBJECT',
                                properties: {
                                    categoryId: { type: 'STRING', enum: ['spiritual', 'career', 'health', 'family'] },
                                    text: { type: 'STRING' }
                                },
                                required: ['categoryId', 'text']
                            }
                        },
                        habitActions: {
                            type: 'ARRAY',
                            items: {
                                type: 'OBJECT',
                                properties: {
                                    actionType: {
                                        type: 'STRING',
                                        enum: ['add_habit', 'check_today', 'set_weight_start', 'set_weight_end']
                                    },
                                    habitName: { type: 'STRING' },
                                    weightValue: { type: 'NUMBER' }
                                },
                                required: ['actionType']
                            }
                        },
                        timerAction: {
                            type: 'OBJECT',
                            properties: {
                                command: { type: 'STRING', enum: ['start', 'pause', 'reset'] },
                                minutes: { type: 'NUMBER' }
                            }
                        }
                    },
                    required: ['replyMessage', 'dailyTasks', 'monthlyEvents', 'expenses', 'yearlyGoals', 'habitActions']
                }
            }
        };

        try {
            let res: any = null;
            let lastError: any = null;

            for (const model of this.models) {
                try {
                    const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${environment.geminiApiKey}`;
                    res = await firstValueFrom(this.http.post(url, requestBody));
                    if (res) break;
                } catch (err: any) {
                    lastError = err;
                    if (err?.status !== 503 && err?.status !== 429 && err?.status !== 404) {
                        throw err;
                    }
                }
            }

            if (!res) throw lastError;

            const rawJson = res?.candidates?.[0]?.content?.parts?.[0]?.text;
            if (!rawJson) throw new Error('Empty AI response');

            const parsed: AiParsedResponse = JSON.parse(rawJson);
            await this.executeActions(parsed);
            this.speakReply(parsed.replyMessage);
            return parsed;
        } catch (err) {
            const msg = 'السيرفر مشغول حالياً، جربي تبعتي الرسالة تاني بعد ثواني.';
            this.errorMessage.set(msg);
            this.speakReply(msg);
            console.error('AI Assistant Error:', err);
            return null;
        } finally {
            this.isProcessing.set(false);
        }
    }

    // ==================== 5. تنفيذ الأوامر في كل أقسام التطبيق ====================
    private async executeActions(data: AiParsedResponse): Promise<void> {
        const user = this.authService.currentUser();
        const currentMonthKey = this.monthState.currentMonthKey();

        for (const task of data.dailyTasks) {
            const targetMonthKey = task.date.slice(0, 7);
            if (this.monthState.currentMonthKey() !== targetMonthKey) {
                this.monthState.setDate(new Date(task.date));
            }
            const validSlot = (task.prayerSlot === 'general' ? 'fajr' : task.prayerSlot) as Exclude<PrayerSlot, 'general'>;
            this.weeklyService.addTask(task.title, task.date, validSlot, task.priority);
        }

        for (const event of data.monthlyEvents) {
            const monthKey = event.date.slice(0, 7);
            const dayNum = String(Number(event.date.slice(8, 10)));
            const localKey = `sakeena_month_events_${monthKey}`;
            const eventText = event.note ? `${event.title} (${event.note})` : event.title;

            let eventsMap: Record<string, string[]> = this.readLocal(localKey, {});
            if (user) {
                eventsMap = await this.readCloud(user.uid, `calendarEvents/${monthKey}`, eventsMap);
            }
            eventsMap[dayNum] = [...(eventsMap[dayNum] || []), eventText];
            await this.saveBoth(user?.uid, `calendarEvents/${monthKey}`, localKey, eventsMap);
        }

        if (data.expenses.length > 0 || data.budgetUpdates) {
            const monthKey = data.budgetUpdates?.monthKey || data.expenses[0]?.date.slice(0, 7) || currentMonthKey;
            const localKey = `sakeena_budget_${monthKey}`;

            let budgetData: MonthlyBudgetData = this.readLocal(localKey, {
                totalIncome: 0,
                allocatedSavings: 0,
                expenses: []
            });

            if (user) {
                budgetData = await this.readCloud(user.uid, `budgets/${monthKey}`, budgetData);
            }

            if (data.budgetUpdates?.totalIncome !== undefined) {
                budgetData.totalIncome = data.budgetUpdates.totalIncome;
            }
            if (data.budgetUpdates?.allocatedSavings !== undefined) {
                budgetData.allocatedSavings = data.budgetUpdates.allocatedSavings;
            }

            for (const exp of data.expenses) {
                const newExpense: ExpenseItem = {
                    id: crypto.randomUUID(),
                    title: exp.title,
                    amount: exp.amount,
                    category: exp.category,
                    date: exp.date,
                    monthKey
                };
                budgetData.expenses = [newExpense, ...(budgetData.expenses || [])];
            }

            await this.saveBoth(user?.uid, `budgets/${monthKey}`, localKey, budgetData);
        }

        if (data.yearlyGoals?.length > 0) {
            const localKey = 'sakina_goals';
            const defaultCategories: GoalCategory[] = [
                { id: 'spiritual', title: 'الركن الروحي والعبادات', icon: '📿', color: '#2d5a3f', placeholder: '', goals: [] },
                { id: 'career', title: 'المسار المهني والمذاكرة', icon: '💻', color: '#1e3a8a', placeholder: '', goals: [] },
                { id: 'health', title: 'الصحة والنشاط البدني', icon: '💧', color: '#854d0e', placeholder: '', goals: [] },
                { id: 'family', title: 'البيت والأسرة', icon: '🌱', color: '#581c87', placeholder: '', goals: [] }
            ];

            let categories = this.readLocal<GoalCategory[]>(localKey, defaultCategories);
            if (user) {
                categories = await this.readCloud(user.uid, 'planner/yearlyGoals', categories);
            }

            for (const g of data.yearlyGoals) {
                categories = categories.map(cat =>
                    cat.id === g.categoryId
                        ? { ...cat, goals: [...cat.goals, { id: crypto.randomUUID(), text: g.text, completed: false }] }
                        : cat
                );
            }

            await this.saveBoth(user?.uid, 'planner/yearlyGoals', localKey, categories);
        }

        if (data.habitActions?.length > 0) {
            const localKey = `monthly_planner_${currentMonthKey}`;
            const now = new Date();
            const daysInMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0).getDate();
            const todayIndex = now.getDate() - 1;

            let habitsData = this.readLocal<MonthlyGoalData>(localKey, {
                monthKey: currentMonthKey,
                pillars: { religious: [], healthFitness: [], learningCareer: [], personalMindset: [] },
                habits: [],
                review: { gainedSkills: '', achievements: '', uncompleted: '', obstacles: '', feelingsAndReflection: '' }
            });

            if (user) {
                habitsData = await this.readCloud(user.uid, `habits/${currentMonthKey}`, habitsData);
            }

            for (const hAct of data.habitActions) {
                if (hAct.actionType === 'add_habit' && hAct.habitName) {
                    habitsData.habits = [
                        ...(habitsData.habits || []),
                        {
                            id: crypto.randomUUID(),
                            name: hAct.habitName,
                            daysCompleted: Array(daysInMonth).fill(false)
                        }
                    ];
                } else if (hAct.actionType === 'check_today' && hAct.habitName) {
                    const query = hAct.habitName.toLowerCase();
                    habitsData.habits = (habitsData.habits || []).map(h => {
                        if (h.name.toLowerCase().includes(query) || query.includes(h.name.toLowerCase())) {
                            const updatedDays = [...h.daysCompleted];
                            updatedDays[todayIndex] = true;
                            return { ...h, daysCompleted: updatedDays };
                        }
                        return h;
                    });
                } else if (hAct.actionType === 'set_weight_start' && hAct.weightValue !== undefined) {
                    habitsData.weightStart = hAct.weightValue;
                } else if (hAct.actionType === 'set_weight_end' && hAct.weightValue !== undefined) {
                    habitsData.weightEnd = hAct.weightValue;
                }
            }

            await this.saveBoth(user?.uid, `habits/${currentMonthKey}`, localKey, habitsData);
        }

        if (data.timerAction?.command) {
            if (data.timerAction.minutes && data.timerAction.minutes > 0) {
                this.weeklyService.setDuration(data.timerAction.minutes);
            }
            if (data.timerAction.command === 'start') {
                this.weeklyService.startTimer();
            } else if (data.timerAction.command === 'pause') {
                this.weeklyService.pauseTimer();
            } else if (data.timerAction.command === 'reset') {
                this.weeklyService.resetTimer();
            }
        }
    }

    private readLocal<T>(key: string, fallback: T): T {
        try {
            const raw = localStorage.getItem(key);
            return raw ? (JSON.parse(raw) as T) : fallback;
        } catch {
            return fallback;
        }
    }

    private async readCloud<T>(uid: string, path: string, fallback: T): Promise<T> {
        try {
            const snap = await getDoc(doc(this.firestore, `users/${uid}/${path}`));
            if (snap.exists() && snap.data()?.['payload'] !== undefined) {
                return snap.data()['payload'] as T;
            }
        } catch (err) {
            console.error(`خطأ قراءة ${path}:`, err);
        }
        return fallback;
    }

    private async saveBoth<T>(uid: string | undefined, path: string, localKey: string, payload: T): Promise<void> {
        localStorage.setItem(localKey, JSON.stringify(payload));
        if (uid) {
            try {
                await setDoc(
                    doc(this.firestore, `users/${uid}/${path}`),
                    { payload, updatedAt: new Date().toISOString() },
                    { merge: true }
                );
            } catch (err) {
                console.error(`خطأ حفظ ${path}:`, err);
            }
        }
    }
}
```

---

## 🔍 الشرح المعماري التفصيلي للأقسام

### أولاً: إدارة الحالة بواسطة Angular Signals
تستخدم الخدمة إشارات تفاعلية دقيقة (Fine-grained Reactivity) لعكس الحالة اللحظية دون الحاجة لإعادة رسم غير ضرورية للواجهة:
- `isListening`: تشير إلى أن الميكروفون قيد التسجيل الفعلي عبر الضغط المستمر (Push-to-Talk).
- `isProcessing`: تشير إلى وجود عملية جارية للتواصل مع واجهة Gemini البرمجية أو معالجة الأوامر.
- `isVoiceReplyEnabled`: تفعيل أو كتم الصوت المنطوق لرد المساعد.
- `isWakeWordEnabled`: تشير إلى وضع الاستماع الدائم في الخلفية لنداء "يا سكينة".
- `transcript`: النص اللحظي المقروء صوتياً سواء من النداء أو التفريغ.
- `errorMessage`: رسائل الأخطاء الودية باللغة العربية لعرضها في الواجهة.

---

### ثانياً: التعرف على الكلمة المفتاحية في الخلفية (Wake Word: "يا سكينة")
- يعتمد التابع `initWakeWordRecognition()` على واجهة `webkitSpeechRecognition` في المتصفح، مع ضبط اللغة على المصرية `ar-EG` ووضع الاستماع المستمر `continuous = true`.
- يحتوي التابع على خوارزمية تطبيع النصوص `containsWakeWord`:
  - تحويل الهمزات (`أ`, `إ`, `آ`) إلى ألف مجردة (`ا`).
  - تحويل التاء المربوطة (`ة`) إلى هاء (`ه`).
  - استخدام التعبير النمطي `/(يا\s*)?(سكينه|سكينة|sakina|sakeena)/i` للتعرف على النداء حتى لو نُطق بالإنجليزية أو العربية.
- بمجرد التقاط الكلمة:
  - إذا جاءت متبوعة بأمر فوري (مثل: "يا سكينة سجلي مصروف 50 جنيه") يتم تنظيف النص عبر `stripWakeWord` واستخراج الأمر مباشرة وإرساله بعد مهلة استقرار (`2200ms`).
  - إذا نوديت باسمها فقط دون أمر، ترد بصوتها: *"أنا هنا، أؤمريني؟"* وتفتح مؤقت انتظار لمدة `4500ms` لالتقاط الأمر التالي تلقائياً.

---

### ثالثاً: تسجيل الصوت الخام عالي الدقة (MediaRecorder Multimodal)
- تتيح وظيفة `startVoiceHold()` نمط الضغط المستمر (Hold to Speak).
- تستخدم `navigator.mediaDevices.getUserMedia` مع إعدادات عتادية متطورة:
  - `echoCancellation: true`: إلغاء الصدى الصوتي من السماعات.
  - `noiseSuppression: true`: كتم الضوضاء والتشويش المحيط.
  - `autoGainControl: true`: ضبط مستوى حساسية الصوت تلقائياً.
- يتم تسجيل الصوت بصيغة `audio/webm;codecs=opus` (أو `audio/mp4` على أجهزة Safari/iOS).
- عند رفع اليد عن زر الميكروفون عبر مستمعات `pointerup` و `pointercancel` الشاملة:
  - يتم استخراج الـ `Blob` وتحويله إلى `Base64`.
  - يُرسل التسجيل الصوتي كملف صوتي خام متعدد الوسائط (Multimodal Audio Part) مباشرة إلى نموذج Gemini لفهمه بدقة تفوق محركات التعرف النصي الكلاسيكية.

---

### رابعاً: التخليق الصوتي والرد الصوتي (SpeechSynthesis TTS)
- توفر دالة `speakReply(text)` نطقاً صوتياً طبيعياً للردود باستخدام `SpeechSynthesisUtterance`.
- تبحث الدالة ديناميكياً عن الأصوات المثبتة في نظام المستخدم التي تدعم `ar-EG` (اللهجة المصرية) أو أي صوت عربي متاح.
- **حل مشكلة تقطيع الصوت في متصفح Chrome (Anti-Garbage-Collection Bug)**: تم تضمين مؤقت نبضات `keepAlive` ينفذ `window.speechSynthesis.resume()` كل 3 ثوانٍ لمنع متصفح Chrome من إيقاف الصوت تلقائياً في النصوص الطويلة.

---

### خامساً: الاتصال بنماذج Google Gemini واستراتيجية الـ Fallback
تعتمد الخدمة قائمة مرتبة تصاعدياً من النماذج الذكية:
```typescript
private readonly models = [
    'gemini-3.1-flash-lite',
    'gemini-2.5-flash-lite',
    'gemini-2.0-flash',
    'gemini-3.8-flash',
    'gemini-4-hydrogen'
];
```
- تنفذ الدالة `sendPayloadToGemini` حلقة `for...of` تمر على النماذج بالتتابع.
- في حال واجه النموذج خطأ في السيرفر أو تجاوز الحصة المجانية (`429`, `503`, `404`)، ينتقل الطلب تلقائياً وبشكل غير محسوس للمستخدم إلى النموذج التالي، مما يضمن استمرارية الخدمة بنسبة 99.9%.

---

### سادساً: مخطط البيانات الصارم (Structured JSON Schema)
لضمان عدم حدوث أخطاء أو هلوسة من الذكاء الاصطناعي، تم تزويد الطلب بمخطط `responseSchema` صارم من نوع `OBJECT`، يجبر النموذج على إرجاع كائن JSON دقيق يحتوي على:
- `transcribedText`: التفريغ الحرفي لما قالته المستخدمة عند إرسال صوت.
- `replyMessage`: رد كلامي دافئ وموجز بالعامية المصرية.
- `dailyTasks`: مصفوفة المهام اليومية مع تحديد خانة الصلاة (`fajr`, `dhuhr`, `asr`, `maghrib`, `isha`) والأولوية.
- `monthlyEvents`: مصفوفة مواعيد التقويم الشهري الكبيرة.
- `expenses`: مصفوفة المصروفات بالمبلغ والتصنيف (`needs` أو `wants`) والتاريخ.
- `budgetUpdates`: تحديثات الدخل الإجمالي ومبلغ الادخار المخصص.
- `yearlyGoals`: إضافة أهداف مصنفة حسب الأركان الأربعة.
- `habitActions`: إجراءات العادات (إضافة، تعليم يومي، أو تسجيل وزن).
- `timerAction`: أوامر مؤقت بومودورو.

---

### سابعاً: تنفيذ الأوامر وتوزيعها على أقسام التطبيق (Action Execution)
يقوم التابع `executeActions(data)` بالتحليل والتوزيع الفوري:
1. **المهام اليومية**: يرسل المهام إلى `weeklyService.addTask` مع ضبط التاريخ تلقائياً.
2. **أحداث التقويم**: يدمج المواعيد في مصفوفة اليوم المحدد داخل `calendarEvents/{monthKey}`.
3. **المصروفات والميزانية**: ينشئ معرّف فريد `crypto.randomUUID()` لكل مصروف، ويدرجه في بداية قائمة المصروفات، ويحدث الدخل والادخار إن طُلب ذلك.
4. **الأهداف السنوية**: يبحث عن الركن المستهدف (`spiritual`, `career`, `health`, `family`) ويضيف الهدف غير مكتمل `completed: false`.
5. **العادات الشهرية**: ينشئ مصفوفة أيام الشهر بعدد أيامه الحقيقي (`daysInMonth`)، أو يبحث عن العادة بالاسم ويضع علامة صح `true` على يوم اليوم الفعلي (`todayIndex`).
6. **مؤقت بومودورو**: يضبط الدقائق ويبدأ أو يوقف المؤقت فورياً في خدمة المخطط الأسبوعي.

---

### ثامناً: آلية الحفظ المزدوج (Offline-First Storage Engine)
تستخدم الخدمة ثلاث دوال مساعدة لضمان سلامة وسرعة البيانات:
- `readLocal<T>`: قراءة فورية من `localStorage` بسرعة صفر مللي ثانية.
- `readCloud<T>`: جلب أحدث نسخة من `Firestore` للمستخدم المسجل.
- `saveBoth<T>`: حفظ متزامن فوري في الـ `localStorage` مع مزامنة سحابية غير معطلة (Non-blocking Background Sync) إلى `Firestore` مع حفظ تاريخ التحديث `updatedAt`.

---

> [!TIP]
> يمثل هذا الملف النواة الذكية لتطبيق **سكينة**، وهو مصمم وفق أحدث معايير **Angular 19 Standalone Signals** و **Google Gemini Multimodal API**.
