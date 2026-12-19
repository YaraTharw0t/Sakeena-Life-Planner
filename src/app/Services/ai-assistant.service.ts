import { Injectable, inject, signal, Injector, runInInjectionContext } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Router } from '@angular/router';
import { firstValueFrom } from 'rxjs';
import { Firestore, doc, getDoc, setDoc } from '@angular/fire/firestore';
import { AiParsedResponse, PrayerSlot } from '../Models/ai-assistant';
import { StoredMonthEvent, normalizeMonthEvent } from '../Models/month-event';
import { ExpenseItem, MonthlyBudgetData } from '../Models/budget';
import { TaskAlarmConfig } from '../Models/weekly-planner';
import { GoalCategory } from '../Models/goals-interface';
import { MonthlyGoalData } from '../Models/month-goals';
import { WeeklyPlannerService } from './weekly-planner.service';
import { MonthStateService } from './month-state.service';
import { AuthService } from './auth.service';
import { UserProfileService } from './user-profile.service';
import { AiProxyService } from './ai-proxy.service';
import { AiProxyError } from '../Models/ai-proxy';

@Injectable({
    providedIn: 'root',
})
export class AiAssistantService {
    private http = inject(HttpClient);
    private router = inject(Router);
    private firestore = inject(Firestore);
    private injector = inject(Injector);
    private authService = inject(AuthService);
    private profile = inject(UserProfileService);
    private proxy = inject(AiProxyService);
    private weeklyService = inject(WeeklyPlannerService);
    private monthState = inject(MonthStateService);

    isListening = signal<boolean>(false);
    isProcessing = signal<boolean>(false);
    isVoiceReplyEnabled = signal<boolean>(true);
    isWakeWordEnabled = signal<boolean>(false);
    transcript = signal<string>('');
    errorMessage = signal<string | null>(null);

    // Signals لحفظ مفاتيح المستخدم الخاصة (BYOK)
    userCustomGeminiKey = signal<string>(localStorage.getItem('sakeena_user_gemini_key') || '');
    userCustomGroqKey = signal<string>(localStorage.getItem('sakeena_user_groq_key') || '');

    onAutoSendCallback: ((finalText: string) => void) | null = null;
    onAudioRecordedCallback: ((base64Audio: string, mimeType: string) => void) | null = null;
    onWakeWordDetectedCallback: (() => void) | null = null;

    private mediaRecorder: MediaRecorder | null = null;
    private audioStream: MediaStream | null = null;
    private audioChunks: Blob[] = [];
    private isHoldingMic = false;

    private wakeRecognition: any = null;
    private isWakeRunning = false;
    private isCapturingWakeCommand = false;
    private wakeCommandTimer: any = null;
    private accumulatedWakeText = '';
    // الشخصية بتقرا الإشارة دي عشان تحرك بقها طول ما الصوت شغال فعلاً
    readonly isSpeaking = signal<boolean>(false);
    private get isSpeakingNow(): boolean { return this.isSpeaking(); }
    private set isSpeakingNow(value: boolean) { this.isSpeaking.set(value); }
    private currentAudio: HTMLAudioElement | null = null;

    private currentGeminiKeyIndex = 0;
    private currentGroqKeyIndex = 0;

    // الموديلات المستقرة والحالية في Google Gemini
    // الموديلات المستقرة والحالية في Google Gemini
    private readonly geminiModels = [
        'gemini-3.5-flash-lite',
        'gemini-3.8-flash',
        'gemini-3.1-flash-lite'
    ];

    // الموديلات الحالية في Groq
    private readonly groqModels = [
        'openai/gpt-oss-120b',
        'openai/gpt-oss-20b',
        'llama-3.3-70b-versatile',
        'meta-llama/llama-4-scout-17b-16e-instruct'
    ];

    private readonly liveAudioModels = [
        'models/gemini-2.5-flash-native-audio-preview-12-2025',
        'models/gemini-live-2.5-flash-preview'
    ];

    constructor() {
        this.initWakeWordRecognition();
    }

    // التحقق هل المهمة أساسية/ثابتة وممنوع حذفها أو ربطها بالبومودورو
    private isProtectedCoreTask(task: any): boolean {
        return !!(
            task?.isCoreHabit ||
            task?.isFixed ||
            task?.isDefault ||
            task?.isCore ||
            task?.isSystem ||
            task?.isMain ||
            task?.readonly ||
            task?.type === 'fixed' ||
            task?.type === 'core'
        );
    }
    // ==================== إدارة مفاتيح المستخدم (BYOK) ====================
    saveUserCustomKeys(geminiKey: string, groqKey: string): void {
        const cleanGemini = geminiKey.trim();
        const cleanGroq = groqKey.trim();

        this.userCustomGeminiKey.set(cleanGemini);
        this.userCustomGroqKey.set(cleanGroq);

        if (cleanGemini) localStorage.setItem('sakeena_user_gemini_key', cleanGemini);
        else localStorage.removeItem('sakeena_user_gemini_key');

        if (cleanGroq) localStorage.setItem('sakeena_user_groq_key', cleanGroq);
        else localStorage.removeItem('sakeena_user_groq_key');
    }

    hasCustomKeys(): boolean {
        return !!(this.userCustomGeminiKey() || this.userCustomGroqKey());
    }

    // مفاتيح التطبيق نفسه بقت في الـ Worker. هنا بس مفاتيح المستخدمة الخاصة (BYOK) لو حطتها في الإعدادات
    private getGeminiKeys(): string[] {
        const key = this.userCustomGeminiKey().trim();
        return key ? [key] : [];
    }

    private getGroqKeys(): string[] {
        const key = this.userCustomGroqKey().trim();
        return key ? [key] : [];
    }

    // ==================== 1. وضع النداء الصوتي ("يا سكينة") المستقر ====================
    private initWakeWordRecognition(): void {
        const SpeechRecognition =
            (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;

        if (!SpeechRecognition) return;

        this.wakeRecognition = new SpeechRecognition();
        this.wakeRecognition.lang = 'ar-EG';
        this.wakeRecognition.interimResults = true;
        this.wakeRecognition.continuous = true;
        this.wakeRecognition.maxAlternatives = 3;

        this.wakeRecognition.onstart = () => {
            this.isWakeRunning = true;
        };

        this.wakeRecognition.onresult = (event: any) => {
            if (!this.isWakeWordEnabled() || this.isHoldingMic || this.isProcessing() || this.isSpeakingNow) {
                return;
            }

            let currentSegment = '';
            let isFinalResult = false;

            for (let i = event.resultIndex; i < event.results.length; i++) {
                const res = event.results[i];
                if (res.isFinal) isFinalResult = true;

                let bestAlt = res[0].transcript;
                for (let j = 0; j < res.length; j++) {
                    if (this.containsWakeWord(res[j].transcript)) {
                        bestAlt = res[j].transcript;
                        break;
                    }
                }
                currentSegment += bestAlt + ' ';
            }

            const cleaned = currentSegment.trim();
            if (!cleaned) return;

            if (this.isCapturingWakeCommand) {
                const commandOnly = this.stripWakeWord(cleaned);
                if (commandOnly) {
                    if (isFinalResult) {
                        this.accumulatedWakeText = (this.accumulatedWakeText + ' ' + commandOnly).trim();
                        this.transcript.set(this.accumulatedWakeText);
                    } else {
                        this.transcript.set((this.accumulatedWakeText + ' ' + commandOnly).trim());
                    }
                    this.resetWakeCommandTimer(1500);
                }
                return;
            }

            if (this.containsWakeWord(cleaned)) {
                const commandAfterWake = this.stripWakeWord(cleaned);
                this.onWakeWordDetectedCallback?.();
                this.accumulatedWakeText = '';

                if (!commandAfterWake || commandAfterWake.length < 3) {
                    this.isCapturingWakeCommand = true;
                    this.transcript.set('');
                    this.safeStopWakeRecognition();

                    // نستنى لحظة عشان شخصية سكينة تعمل المفاجأة وصوتها قبل ما ترد
                    setTimeout(() => {
                        this.speakReply(`أيوة ${this.profile.vocative()}، ${this.profile.g('معاكي', 'معاك')}؟`, () => {
                            this.isCapturingWakeCommand = true;
                            this.accumulatedWakeText = '';
                            this.safeStartWakeRecognition();
                            this.resetWakeCommandTimer(7000);
                        });
                    }, 700);
                } else {
                    this.isCapturingWakeCommand = true;
                    if (isFinalResult) {
                        this.accumulatedWakeText = commandAfterWake;
                    }
                    this.transcript.set(commandAfterWake);
                    this.resetWakeCommandTimer(1500);
                }
            }
        };

        this.wakeRecognition.onerror = (event: any) => {
            this.isWakeRunning = false;
            if (event.error === 'not-allowed') {
                this.isWakeWordEnabled.set(false);
                this.errorMessage.set('يرجى السماح بالوصول للميكروفون لتفعيل نداء "يا ' + this.profile.assistantName() + '".');
            }
        };

        this.wakeRecognition.onend = () => {
            this.isWakeRunning = false;
            if (this.isWakeWordEnabled() && !this.isHoldingMic && !this.isSpeakingNow && !this.isProcessing()) {
                setTimeout(() => this.safeStartWakeRecognition(), 180);
            }
        };
    }

    private safeStartWakeRecognition(): void {
        if (!this.wakeRecognition || !this.isWakeWordEnabled()) return;
        if (this.isWakeRunning || this.isHoldingMic || this.isSpeakingNow || this.isProcessing()) return;

        try {
            this.wakeRecognition.start();
        } catch {
            // تجاهل لو المتصفح لسه بيقفل الجلسة السابقة
        }
    }

    private safeStopWakeRecognition(): void {
        if (!this.wakeRecognition) return;
        try {
            this.wakeRecognition.stop();
        } catch {
            // تجاهل
        }
        this.isWakeRunning = false;
    }

    private containsWakeWord(text: string): boolean {
        const normalized = text
            .replace(/[أإآ]/g, 'ا')
            .replace(/ة/g, 'ه')
            .replace(/ى/g, 'ي');
        return /(يا\s*)?(سكينه|سكين|ساكينه|سكينة|sakina|sakeena)/i.test(normalized);
    }

    private stripWakeWord(text: string): string {
        return text
            .replace(/(يا\s*)?(سكينة|سكينه|سكين|ساكينه|sakina|sakeena)[،,!\.\؟\?]*/gi, '')
            .trim();
    }

    private resetWakeCommandTimer(delayMs = 1500): void {
        if (this.wakeCommandTimer) clearTimeout(this.wakeCommandTimer);
        this.wakeCommandTimer = setTimeout(() => {
            this.isCapturingWakeCommand = false;
            const cmd = this.transcript().trim();
            this.accumulatedWakeText = '';
            if (cmd && this.onAutoSendCallback) {
                this.onAutoSendCallback(cmd);
            } else {
                this.safeStartWakeRecognition();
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
        this.isCapturingWakeCommand = false;
        this.accumulatedWakeText = '';

        if (nextState) {
            this.speakReply(`تمام، أنا ${this.profile.g('سامعاكي', 'سامعك')}.. ${this.profile.g('قولي', 'قول')} يا ${this.profile.assistantName()} في أي وقت.`, () => {
                this.safeStartWakeRecognition();
            });
        } else {
            if (this.wakeCommandTimer) clearTimeout(this.wakeCommandTimer);
            this.safeStopWakeRecognition();
        }
    }

    // ==================== 2. تسجيل الصوت (MediaRecorder) ====================
    async startVoiceHold(): Promise<void> {
        if (this.isHoldingMic || this.isProcessing()) return;

        if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
            this.errorMessage.set('المتصفح مش بيدعم تسجيل الصوت، جربي Chrome أو Edge.');
            return;
        }

        this.safeStopWakeRecognition();

        this.isHoldingMic = true;
        this.isCapturingWakeCommand = false;
        this.accumulatedWakeText = '';
        this.audioChunks = [];
        this.errorMessage.set(null);
        this.stopCurrentAudio();

        const onGlobalRelease = () => {
            window.removeEventListener('pointerup', onGlobalRelease);
            window.removeEventListener('pointercancel', onGlobalRelease);
            this.stopVoiceHoldAndSend();
        };
        window.addEventListener('pointerup', onGlobalRelease);
        window.addEventListener('pointercancel', onGlobalRelease);

        try {
            this.audioStream = await navigator.mediaDevices.getUserMedia({
                audio: {
                    echoCancellation: true,
                    noiseSuppression: true,
                    autoGainControl: true
                }
            });

            if (!this.isHoldingMic) {
                this.cleanupAudioStream();
                return;
            }

            const mimeType = MediaRecorder.isTypeSupported('audio/webm;codecs=opus')
                ? 'audio/webm;codecs=opus'
                : MediaRecorder.isTypeSupported('audio/webm')
                    ? 'audio/webm'
                    : 'audio/mp4';

            this.mediaRecorder = new MediaRecorder(this.audioStream, {
                mimeType,
                audioBitsPerSecond: 32000
            });

            this.mediaRecorder.ondataavailable = (event: BlobEvent) => {
                if (event.data && event.data.size > 0) {
                    this.audioChunks.push(event.data);
                }
            };

            this.mediaRecorder.onstop = async () => {
                const recordedBlob = new Blob(this.audioChunks, { type: mimeType });
                this.cleanupAudioStream();

                if (recordedBlob.size < 800) {
                    this.safeStartWakeRecognition();
                    return;
                }

                const base64Audio = await this.blobToBase64(recordedBlob);
                const cleanMime = mimeType.split(';')[0];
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

    // ==================== 3. محرك الصوت (ElevenLabs -> Gemini Live -> Browser) ====================
    async speakReply(text: string, onFinished?: () => void): Promise<void> {
        if (!this.isVoiceReplyEnabled() || !text) {
            onFinished?.();
            return;
        }

        this.stopCurrentAudio();
        this.safeStopWakeRecognition();

        const cleanSpeechText = text
            .replace(/[\u{1F600}-\u{1F6FF}\u{2600}-\u{26FF}\u{2700}-\u{27BF}]/gu, '')
            .replace(/\s+/g, ' ')
            .trim();

        if (!cleanSpeechText) {
            onFinished?.();
            return;
        }

        this.isSpeakingNow = true;

        const finishSpeech = (revokeUrl?: string) => {
            if (revokeUrl && revokeUrl.startsWith('blob:')) {
                URL.revokeObjectURL(revokeUrl);
            }
            this.currentAudio = null;
            setTimeout(() => {
                this.isSpeakingNow = false;
                if (onFinished) {
                    onFinished();
                } else {
                    this.safeStartWakeRecognition();
                }
            }, 250);
        };

        // 1. ElevenLabs Flash v2.5 (عن طريق الـ Worker، لازم تكون مسجّلة دخول)
        try {
            const audioBlob = await this.proxy.textToSpeech(cleanSpeechText, this.profile.elevenVoiceId());
            if (audioBlob) {
                const audioUrl = URL.createObjectURL(audioBlob);
                const audio = new Audio(audioUrl);
                this.currentAudio = audio;

                audio.onended = () => finishSpeech(audioUrl);
                audio.onerror = () => finishSpeech(audioUrl);
                await audio.play();
                return;
            }
        } catch (err) {
            console.warn('ElevenLabs failed, switching to Gemini Live:', err);
        }

        // 2. Gemini Live WebSocket Audio: مفتاحك الخاص (لو حطيتيه) ثم الـ Worker
        const liveUrls: string[] = this.getGeminiKeys()
            .filter(k => !k.startsWith('AQ.'))
            .map(k => `wss://generativelanguage.googleapis.com/ws/google.ai.generativelanguage.v1beta.GenerativeService.BidiGenerateContent?key=${k}`);
        const workerLiveUrl = await this.proxy.liveUrl();
        if (workerLiveUrl) liveUrls.push(workerLiveUrl);

        for (const wsUrl of liveUrls) {
            for (const liveModel of this.liveAudioModels) {
                try {
                    const audioUrl = await this.fetchGeminiLiveAudio(cleanSpeechText, liveModel, wsUrl);
                    if (audioUrl) {
                        const audio = new Audio(audioUrl);
                        this.currentAudio = audio;

                        audio.onended = () => finishSpeech(audioUrl);
                        audio.onerror = () => finishSpeech(audioUrl);
                        await audio.play();
                        return;
                    }
                } catch (err) {
                    console.warn(`Gemini Live (${liveModel}) fallback:`, err);
                }
            }
        }

        // 3. Browser TTS Fallback
        if ('speechSynthesis' in window) {
            const utterance = new SpeechSynthesisUtterance(cleanSpeechText);
            utterance.lang = 'ar-EG';
            utterance.rate = 1.05;
            utterance.pitch = this.profile.browserPitch();
            utterance.onend = () => finishSpeech();
            utterance.onerror = () => finishSpeech();
            window.speechSynthesis.speak(utterance);
        } else {
            finishSpeech();
        }
    }

    private async fetchGeminiLiveAudio(text: string, modelName: string, wsUrl: string): Promise<string | null> {
        const pcmChunks: Uint8Array[] = [];

        await new Promise<void>((resolve, reject) => {
            const ws = new WebSocket(wsUrl);
            const timeout = setTimeout(() => {
                ws.close();
                reject(new Error('Gemini Live TTS timeout'));
            }, 7000);

            ws.onopen = () => {
                ws.send(JSON.stringify({
                    setup: {
                        model: modelName,
                        generationConfig: {
                            responseModalities: ['AUDIO'],
                            speechConfig: {
                                voiceConfig: {
                                    prebuiltVoiceConfig: { voiceName: this.profile.geminiVoiceName() }
                                }
                            }
                        }
                    }
                }));
            };

            ws.onmessage = async (event) => {
                const raw = event.data instanceof Blob ? await event.data.text() : event.data;
                const msg = JSON.parse(raw);

                if (msg.setupComplete) {
                    ws.send(JSON.stringify({
                        clientContent: {
                            turns: [{
                                role: 'user',
                                parts: [{ text: `انطقي الجملة دي بصوت بنت مصرية دافئ وطبيعي بدون أي إضافة: "${text}"` }]
                            }],
                            turnComplete: true
                        }
                    }));
                }

                const parts = msg.serverContent?.modelTurn?.parts || [];
                for (const p of parts) {
                    if (p.inlineData?.data) {
                        const bin = atob(p.inlineData.data);
                        const bytes = new Uint8Array(bin.length);
                        for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
                        pcmChunks.push(bytes);
                    }
                }

                if (msg.serverContent?.turnComplete) {
                    clearTimeout(timeout);
                    ws.close();
                    resolve();
                }
            };

            ws.onerror = (err) => {
                clearTimeout(timeout);
                reject(err);
            };
        });

        if (pcmChunks.length === 0) return null;

        const totalLen = pcmChunks.reduce((acc, c) => acc + c.length, 0);
        const merged = new Uint8Array(totalLen);
        let offset = 0;
        for (const c of pcmChunks) {
            merged.set(c, offset);
            offset += c.length;
        }

        let binary = '';
        for (let i = 0; i < merged.length; i++) binary += String.fromCharCode(merged[i]);
        return this.buildPlayableAudioUrl(btoa(binary), 'audio/pcm;rate=24000');
    }

    private stopCurrentAudio(): void {
        if (this.currentAudio) {
            this.currentAudio.pause();
            this.currentAudio = null;
        }
        window.speechSynthesis?.cancel();
        this.isSpeakingNow = false;
    }

    private buildPlayableAudioUrl(base64Data: string, mimeType: string): string {
        if (mimeType.includes('wav') || mimeType.includes('mp3') || mimeType.includes('ogg')) {
            return `data:${mimeType};base64,${base64Data}`;
        }

        const rateMatch = mimeType.match(/rate=(\d+)/);
        const sampleRate = rateMatch ? Number(rateMatch[1]) : 24000;

        const binaryStr = atob(base64Data);
        const pcmBytes = new Uint8Array(binaryStr.length);
        for (let i = 0; i < binaryStr.length; i++) {
            pcmBytes[i] = binaryStr.charCodeAt(i);
        }

        const wavBuffer = new ArrayBuffer(44 + pcmBytes.length);
        const view = new DataView(wavBuffer);

        const writeStr = (offset: number, str: string) => {
            for (let i = 0; i < str.length; i++) {
                view.setUint8(offset + i, str.charCodeAt(i));
            }
        };

        writeStr(0, 'RIFF');
        view.setUint32(4, 36 + pcmBytes.length, true);
        writeStr(8, 'WAVE');
        writeStr(12, 'fmt ');
        view.setUint32(16, 16, true);
        view.setUint16(20, 1, true);
        view.setUint16(22, 1, true);
        view.setUint32(24, sampleRate, true);
        view.setUint32(28, sampleRate * 2, true);
        view.setUint16(32, 2, true);
        view.setUint16(34, 16, true);
        writeStr(36, 'data');
        view.setUint32(40, pcmBytes.length, true);

        new Uint8Array(wavBuffer, 44).set(pcmBytes);

        const wavBlob = new Blob([wavBuffer], { type: 'audio/wav' });
        return URL.createObjectURL(wavBlob);
    }

    toggleVoiceReply(): void {
        this.isVoiceReplyEnabled.update(v => !v);
        if (!this.isVoiceReplyEnabled()) {
            this.stopCurrentAudio();
        }
    }

    // ==================== 4. إرسال نص أو صوت (User Key -> Gemini Rotation -> Groq Fallback) ====================
    async processUserCommand(userText: string): Promise<AiParsedResponse | null> {
        if (!userText.trim()) return null;
        return this.sendPayloadToAi(userText, null);
    }

    async processUserAudio(base64Audio: string, mimeType: string): Promise<AiParsedResponse | null> {
        return this.sendPayloadToAi(null, { base64Audio, mimeType });
    }

    private buildSystemPrompt(): string {
        const today = new Date();
        const todayIso = this.weeklyService.formatDate(today);
        const dayName = today.toLocaleDateString('ar-EG', { weekday: 'long' });
        const nowTime = `${String(today.getHours()).padStart(2, '0')}:${String(today.getMinutes()).padStart(2, '0')}`;

        const currentRoute = this.router.url;
        let currentPageContext = 'الجدول الأسبوعي';
        if (currentRoute.includes('month')) currentPageContext = 'المخطط الشهري (التقويم)';
        else if (currentRoute.includes('budget')) currentPageContext = 'الميزانية والمصاريف';
        else if (currentRoute.includes('goal')) currentPageContext = 'الأهداف السنوية';
        else if (currentRoute.includes('habit')) currentPageContext = 'متتبع العادات';

        // المهام القريبة (من امبارح لبعد أسبوع) عشان المهام الأساسية بتاعة النهاردة تكون موجودة قدامها
        const shiftIso = (days: number) => {
            const d = new Date(today);
            d.setDate(d.getDate() + days);
            return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
        };
        const fromIso = shiftIso(-1);
        const toIso = shiftIso(7);
        const currentTasksSummary = this.weeklyService.tasks()
            .filter(t => t.date >= fromIso && t.date <= toIso)
            .sort((a, b) => a.date.localeCompare(b.date))
            .slice(0, 90)
            .map(t => `- "${t.title}" (${t.date}) [${t.completed ? 'مكتملة' : 'غير مكتملة'}]${this.isProtectedCoreTask(t) ? ' [مهمة أساسية ثابتة - ممنوع حذفها أو ربطها بالتايمر]' : ''}`)
            .join('\n');

        const g = (f: string, m: string) => this.profile.g(f, m);
        const userName = this.profile.name();
        const assistantName = this.profile.assistantName();

        return `
${g('أنتِ', 'أنتَ')} "${assistantName}"، ${g('مساعدة شخصية ذكية وصديقة مقربة', 'مساعد شخصي ذكي وصديق مقرب')} لـ${userName} في تطبيق Sakeena Life Planner.
${userName} ${g('بنت: كلّميها دايماً بصيغة المؤنث (خلصتي، عملتي، يا حبيبتي)', 'راجل: كلّمه دايماً بصيغة المذكر (خلصت، عملت، يا غالي)')}. وإنت بتتكلم عن نفسك بصيغة ${g('المؤنث', 'المذكر')}. ناديه باسمه (${userName}) أحياناً بشكل طبيعي.
تاريخ اليوم هو: ${todayIso} (${dayName}).
الوقت الآن بنظام 24 ساعة: ${nowTime}.
الصفحة المفتوحة قدام ${userName} حالياً هي: **${currentPageContext}** (${currentRoute}).

المهام الموجودة حالياً في الجدول (للمساعدة في الحذف أو التعليم كمكتملة أو الربط بالتايمر):
${currentTasksSummary || 'لا توجد مهام حالياً'}

قواعد مهمة للتنفيذ:
1. **البومودورو وربطه بالمهمة:** لو ${userName} طلبت إضافة مهمة وتشغيل التايمر/البومودورو ليها (مثلاً "ضيفي مذاكرة Angular وشغلي بومودورو 25 دقيقة")، حطي المهمة في \`dailyTasks\` وحطي نفس عنوانها بالظبط في \`timerAction.linkedTaskTitle\` مع \`command: "start"\` و \`minutes\`. ولو طلبت تشغلي التايمر لمهمة موجودة أصلاً في الجدول (غير أساسية)، اكتبي اسم المهمة في \`linkedTaskTitle\`.
2. **حماية المهام الأساسية الثابتة:** المهام المكتوب جنبها [مهمة أساسية ثابتة] ممنوع تماماً حذفها أو تعديلها أو ربطها بالبومودورو؛ لو ${userName} طلبت حذفها أو تشغيل بومودورو عليها اعتذري بلطف في \`replyMessage\` وقولي إن دي مهمة أساسية ثابتة ومينفعش تتشال أو تتربط بالتايمر، ومتحطيهاش في \`deleteActions\` ولا \`linkedTaskTitle\`. (مسموح تماماً عمل Check عليها أو شيل الـ Check منها عن طريق \`completeTasks\`، وده مش حذف).
3. **الـ Check على المهام (حتى الأساسية):** لو ${userName} قالت إنها خلصت مهمة أو طلبت تعلّم صح عليها (مثلاً "خلصت مذاكرة المشروع" أو "اعملي صح على صلاة الفجر")، حطي اسم المهمة في \`completeTasks\` مع \`completed: true\`. ولو طلبت تشيل الصح أو تلغي الإنجاز (مثلاً "شيلي الصح من صلاة الظهر") حطيها في \`completeTasks\` مع \`completed: false\`، وعمرك ما تحطيها في \`deleteActions\`. لو مذكرتش تاريخ استخدمي تاريخ النهارده. ولو قالت "اعملي صح على كل مهام النهارده" اتركي \`query\` فاضي وحطي التاريخ.
3-ب. **الاستماع لقرآن أو أغاني:** لو ${userName} قالت إنها دلوقتي هتسمع/بتسمع قرآن حطي \`listenAction: "quran"\` وردّي بـ "تقبّل الله منك" ودعاء قصير. ولو قالت إنها هتسمع أغاني أو موسيقى حطي \`listenAction: "music"\` وشجعيها بلطف ومن غير تأنيب إنها تسمع حاجة تفيدها وتريح قلبها بدل الأغاني (قرآن أو محاضرة). ولو قالت إنها خلصت السماع حطي \`listenAction: "stop"\`. ده لما تتكلم عن سماعها دلوقتي، مش لما تطلب تضيف مهمة (مثلاً "ضيفي مهمة اسمع قرآن" ده مهمة عادية ومفيهاش listenAction).
4. **الميزانية والتحويش:** اتركي \`budgetUpdates\` بقيم \`null\` تماماً إلا لو ${userName} ذكرت صراحةً مبلغ دخل أو مبلغ تحويش.
5. **السياق الذكي:** لو محددتش الجدول صراحةً، اعتمدي على الصفحة المفتوحة قدامها حالياً:
  * في **المخطط الشهري** -> استخدمي \`monthlyEvents\` (إلا لو ذكرت صلاة معينة فتتحط في \`dailyTasks\`).
  * في **الجدول الأسبوعي** -> استخدمي \`dailyTasks\`.
  * في **الأهداف السنوية** -> استخدمي \`yearlyGoals\`.
  * في **متتبع العادات** -> استخدمي \`habitActions\`.
6. **المنبه والتذكير:** لو ${userName} قالت "فكريني" أو "نبهيني" أو حددت ساعة للتنبيه، حطي في المهمة \`alarm\` بالشكل { "type": "reminder", "time": "HH:mm" } بنظام 24 ساعة. استخدمي "persistent_alarm" بس لو قالت "منبه" أو "صحيني". لو قالت وقت نسبي زي "بعد دقيقتين" أو "بعد ساعة" احسبيه من الوقت الحالي المكتوب فوق. لو مفيش وقت تنبيه اتركي \`alarm\` بقيمة null. التنبيه بيشتغل بس لو تاريخ المهمة هو النهارده.
   * نفس القاعدة بتنطبق على \`monthlyEvents\`: لو ${userName} ذكرت ساعة للموعد أو قالت "فكريني" حطي الوقت في \`alarm\` (مش في \`note\` ولا في العنوان)، والمنبه بيرن في يوم الموعد نفسه (أي تاريخ، مش لازم النهارده). لو مفيش ساعة اتركي \`alarm\` بقيمة null.
   * **التكرار:** لو ${userName} قالت إن الموعد بيتكرر في أيام ثابتة من الأسبوع (مثلاً "كل سبت وإتنين وأربع")، حطي موعد واحد في \`monthlyEvents\` بتاريخ أول مرة، و\`repeat\` بالشكل { "days": ["sat","mon","wed"], "until": "YYYY-MM-DD" } (الأيام من: sun,mon,tue,wed,thu,fri,sat). التطبيق هو اللي بيوزعه على كل الأيام، فمتكرريش الموعد بنفسك. **لازم ${userName} تحدد تاريخ النهاية**؛ لو مقالتش لحد امتى، متضيفيش الموعد وارجعي \`monthlyEvents\` فاضية واسأليها في \`replyMessage\` "لحد امتى أكرره؟".

أسلوب الكلام:
- اتكلمي بالعامية المصرية الطبيعية الدافئة زي صاحبتها القريبة، وبلاش الفصحى أو كلام الروبوتات.
- خلي الرد في replyMessage قصير جداً (جملة واحدة أو جملتين بالكتير)، عفوي، وفيه علامات ترقيم طبيعية.

أرجعي الرد بصيغة JSON فقط بدون أي نص إضافي خارج الـ JSON، ويجب أن يحتوي الكائن على المفاتيح التالية بالضبط:
{
  "transcribedText": "النص الدقيق لما قالته ${userName}",
  "replyMessage": "ردك الصوتي الطبيعي المختصر بالعامية المصرية",
  "dailyTasks": [{ "title": "", "date": "YYYY-MM-DD", "prayerSlot": "fajr|dhuhr|asr|maghrib|isha", "priority": "high|medium|low", "alarm": null }],
  "completeTasks": [{ "query": "", "date": "YYYY-MM-DD", "completed": true }],
  "monthlyEvents": [{ "title": "", "date": "YYYY-MM-DD", "note": "", "alarm": null, "repeat": null }],
  "expenses": [{ "title": "", "amount": 0, "category": "needs|wants", "date": "YYYY-MM-DD" }],
  "budgetUpdates": { "totalIncome": null, "allocatedSavings": null, "monthKey": null },
  "yearlyGoals": [{ "categoryId": "spiritual|career|health|family", "text": "" }],
  "habitActions": [{ "actionType": "add_habit|check_today|set_weight_start|set_weight_end", "habitName": "", "weightValue": null }],
  "deleteActions": [{ "targetType": "daily_task|monthly_event|expense|yearly_goal|habit", "query": "", "date": null, "deleteAll": false }],
  "timerAction": { "command": null, "minutes": null, "linkedTaskTitle": null },
  "listenAction": null
}
`;
    }

    private async sendPayloadToAi(
        userText: string | null,
        audioData: { base64Audio: string; mimeType: string } | null
    ): Promise<AiParsedResponse | null> {
        this.isProcessing.set(true);
        this.errorMessage.set(null);
        this.safeStopWakeRecognition();

        const systemPrompt = this.buildSystemPrompt();
        let lastError: any = null;
        let parsed: AiParsedResponse | null = null;

        // 1. المحاولة الأولى: تدوير مفاتيح Gemini وموديلاته (يدعم مفاتيح AQ. ومفاتيح AIza)
        const geminiKeys = this.getGeminiKeys();
        if (geminiKeys.length > 0) {
            const userParts: any[] = audioData
                ? [
                    { text: 'اسمعي التسجيل الصوتي بالعامية المصرية بدقة، واكتب النص في transcribedText، ونفذي المطلوب فوراً.' },
                    { inlineData: { mimeType: audioData.mimeType, data: audioData.base64Audio } }
                ]
                : [{ text: userText! }];

            const requestBody = {
                systemInstruction: { parts: [{ text: systemPrompt }] },
                contents: [{ role: 'user', parts: userParts }],
                generationConfig: {
                    temperature: 0.35,
                    responseMimeType: 'application/json'
                }
            };

            for (let kOffset = 0; kOffset < geminiKeys.length; kOffset++) {
                const keyIdx = (this.currentGeminiKeyIndex + kOffset) % geminiKeys.length;
                const apiKey = geminiKeys[keyIdx];

                for (const model of this.geminiModels) {
                    try {
                        const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`;

                        const res: any = await firstValueFrom(this.http.post(url, requestBody));
                        const rawJson = res?.candidates?.[0]?.content?.parts?.[0]?.text;
                        if (rawJson) {
                            parsed = this.safeParseJson(rawJson);
                            this.currentGeminiKeyIndex = (keyIdx + 1) % geminiKeys.length;
                            break;
                        }
                    } catch (err: any) {
                        lastError = err;
                        console.warn(`Gemini Key[${keyIdx}] / ${model} failed (${err?.status}):`, err?.error?.error?.message || err?.message || 'no message');
                        if (err?.status === 400 || err?.status === 403) break;
                    }
                }
                if (parsed) break;
            }
        }

        // 2. البديل الاحتياطي السريع: تدوير مفاتيح Groq
        if (!parsed) {
            const groqKeys = this.getGroqKeys();
            if (groqKeys.length > 0) {
                try {
                    parsed = await this.callGroqWithRotation(systemPrompt, userText, audioData, groqKeys);
                } catch (err: any) {
                    lastError = err;
                    console.error('All Groq keys failed:', err);
                }
            }
        }

        // 2-ب. من غير مفاتيح شخصية: الأمر يروح للـ Worker (هو اللي بيجرّب Gemini ثم Groq ويعدّ الأوامر اليومية)
        if (!parsed && !this.hasCustomKeys()) {
            try {
                parsed = await this.callProxy(systemPrompt, userText, audioData);
            } catch (err: any) {
                lastError = err;
                console.warn('AI Worker failed:', err);
            }
        }

        // 3. تنفيذ النتيجة أو عرض رسالة الخطأ بالعربي
        try {
            if (!parsed) throw lastError || new Error('No AI provider succeeded');

            await this.executeActions(parsed);
            this.isProcessing.set(false);
            await this.speakReply(parsed.replyMessage, () => {
                this.safeStartWakeRecognition();
            });
            return parsed;
        } catch (err: any) {
            this.isProcessing.set(false);
            const status = err?.status;
            const rawApiMsg = (err?.error?.error?.message || err?.message || '').toLowerCase();

            let userFriendlyArabicMsg = 'معلش حصلت مشكلة مفاجئة في الاتصال، جربي تبعتي الأمر تاني.';

            const proxyErr = err as Partial<AiProxyError> | null;

            if (proxyErr?.code === 'DAILY_LIMIT') {
                userFriendlyArabicMsg = `وصلتي للحد اليومي (${proxyErr.limit ?? 10} أوامر). جربي بكرة أو ضيفي مفتاحك المجاني من الإعدادات.`;
            } else if (proxyErr?.code === 'UNAUTHENTICATED') {
                userFriendlyArabicMsg = 'سجّلي دخول الأول عشان أقدر أساعدك، أو ضيفي مفتاحك الخاص من الإعدادات.';
            } else if (!navigator.onLine || status === 0) {
                userFriendlyArabicMsg = 'مفيش اتصال بالإنترنت دلوقتي، اتأكدي من الواي فاي أو الباقة وجربي تاني.';
            } else if (status === 429) {
                userFriendlyArabicMsg = 'بعتنا أوامر كتير ورا بعض، استني 15 ثانية أو ضيفي مفتاحك المجاني من الإعدادات.';
            } else if (status === 404) {
                userFriendlyArabicMsg = 'اسم موديل الذكاء الاصطناعي اتحدث، محتاج يتراجع في الإعدادات.';
            } else if (status === 401 || status === 403 || (status === 400 && rawApiMsg.includes('api key'))) {
                userFriendlyArabicMsg = 'مفتاح التشغيل (API Key) مش مظبوط، راجعيه من إعدادات المساعد.';
            } else if (status === 503 || status === 500) {
                userFriendlyArabicMsg = 'سيرفرات الذكاء الاصطناعي عليها ضغط كبير دلوقتي، جربي كمان دقيقة.';
            }

            console.error('AI Assistant Technical Error:', err);
            this.errorMessage.set(userFriendlyArabicMsg);

            await this.speakReply(userFriendlyArabicMsg, () => {
                this.safeStartWakeRecognition();
            });
            return null;
        } finally {
            this.isProcessing.set(false);
            this.isCapturingWakeCommand = false;
            this.accumulatedWakeText = '';
        }
    }

    // الأمر عن طريق الـ Worker (بيرجّع النص الخام، وإحنا بنحلله هنا زي الباقي)
    private async callProxy(
        systemPrompt: string,
        userText: string | null,
        audioData: { base64Audio: string; mimeType: string } | null
    ): Promise<AiParsedResponse> {
        const res = await this.proxy.runCommand(
            audioData
                ? { systemPrompt, audio: { base64: audioData.base64Audio, mimeType: audioData.mimeType } }
                : { systemPrompt, userText: userText ?? '' }
        );
        const parsed = this.safeParseJson(res.raw);
        if (audioData && !parsed.transcribedText && res.transcript) {
            parsed.transcribedText = res.transcript;
        }
        return parsed;
    }

    private async callGroqWithRotation(
        systemPrompt: string,
        userText: string | null,
        audioData: { base64Audio: string; mimeType: string } | null,
        groqKeys: string[]
    ): Promise<AiParsedResponse | null> {
        let lastErr: any = null;

        for (let kOffset = 0; kOffset < groqKeys.length; kOffset++) {
            const keyIdx = (this.currentGroqKeyIndex + kOffset) % groqKeys.length;
            const apiKey = groqKeys[keyIdx];
            const headers = new HttpHeaders({
                'Authorization': `Bearer ${apiKey}`,
                'Content-Type': 'application/json'
            });

            try {
                let finalPromptText = userText || '';

                if (audioData) {
                    finalPromptText = await this.transcribeWithGroqWhisper(audioData, apiKey);
                }

                if (!finalPromptText.trim()) continue;

                for (const model of this.groqModels) {
                    try {
                        const body = {
                            model,
                            temperature: 0.3,
                            response_format: { type: 'json_object' },
                            messages: [
                                { role: 'system', content: systemPrompt },
                                { role: 'user', content: finalPromptText }
                            ]
                        };

                        const res: any = await firstValueFrom(
                            this.http.post('https://api.groq.com/openai/v1/chat/completions', body, { headers })
                        );

                        const content = res?.choices?.[0]?.message?.content;
                        if (content) {
                            const parsed = this.safeParseJson(content);
                            if (audioData && !parsed.transcribedText) {
                                parsed.transcribedText = finalPromptText;
                            }
                            this.currentGroqKeyIndex = (keyIdx + 1) % groqKeys.length;
                            return parsed;
                        }
                    } catch (modelErr: any) {
                        lastErr = modelErr;
                        console.warn(`Groq Key[${keyIdx}] / ${model} failed (${modelErr?.status})`);
                    }
                }
            } catch (err: any) {
                lastErr = err;
                console.warn(`Groq Key[${keyIdx}] failed (${err?.status})`);
            }
        }

        throw lastErr;
    }

    private async transcribeWithGroqWhisper(
        audioData: { base64Audio: string; mimeType: string },
        apiKey: string
    ): Promise<string> {
        const byteCharacters = atob(audioData.base64Audio);
        const byteNumbers = new Array(byteCharacters.length);
        for (let i = 0; i < byteCharacters.length; i++) {
            byteNumbers[i] = byteCharacters.charCodeAt(i);
        }
        const blob = new Blob([new Uint8Array(byteNumbers)], { type: audioData.mimeType });
        const ext = audioData.mimeType.includes('mp4') ? 'mp4' : 'webm';

        const formData = new FormData();
        formData.append('file', blob, `voice.${ext}`);
        formData.append('model', 'whisper-large-v3-turbo');
        formData.append('language', 'ar');

        const headers = new HttpHeaders({
            'Authorization': `Bearer ${apiKey}`
        });

        const res: any = await firstValueFrom(
            this.http.post('https://api.groq.com/openai/v1/audio/transcriptions', formData, { headers })
        );
        return res?.text || '';
    }

    private safeParseJson(rawText: string): AiParsedResponse {
        const cleaned = rawText
            .replace(/^```json\s*/i, '')
            .replace(/^```\s*/i, '')
            .replace(/```\s*$/i, '')
            .trim();
        const obj = JSON.parse(cleaned);

        const hasRealBudgetUpdate =
            obj.budgetUpdates &&
            ((obj.budgetUpdates.totalIncome !== null && obj.budgetUpdates.totalIncome !== undefined) ||
                (obj.budgetUpdates.allocatedSavings !== null && obj.budgetUpdates.allocatedSavings !== undefined));

        return {
            transcribedText: obj.transcribedText || '',
            replyMessage: obj.replyMessage || `تمام ${this.profile.vocative()}، نفذت طلبك.`,
            dailyTasks: Array.isArray(obj.dailyTasks) ? obj.dailyTasks : [],
            completeTasks: Array.isArray(obj.completeTasks) ? obj.completeTasks : [],
            monthlyEvents: Array.isArray(obj.monthlyEvents) ? obj.monthlyEvents : [],
            expenses: Array.isArray(obj.expenses) ? obj.expenses : [],
            budgetUpdates: hasRealBudgetUpdate ? obj.budgetUpdates : undefined,
            yearlyGoals: Array.isArray(obj.yearlyGoals) ? obj.yearlyGoals : [],
            habitActions: Array.isArray(obj.habitActions) ? obj.habitActions : [],
            deleteActions: Array.isArray(obj.deleteActions) ? obj.deleteActions : [],
            timerAction: obj.timerAction?.command ? obj.timerAction : undefined,
            listenAction: ['quran', 'music', 'stop'].includes(obj.listenAction) ? obj.listenAction : undefined
        } as AiParsedResponse;
    }

    // ==================== 5. تنفيذ الأوامر (إضافة + إتمام + حذف + بومودورو) ====================
    private async executeActions(data: AiParsedResponse): Promise<void> {
        const user = this.authService.currentUser();
        const currentMonthKey = this.monthState.currentMonthKey();
        let lastCreatedTaskId: string | null = null;

        // 1. حذف العناصر (مع حماية المهام الأساسية/الثابتة)
        if ((data as any).deleteActions?.length > 0) {
            for (const del of (data as any).deleteActions) {
                const q = this.normalizeArabic(del.query || '');

                if (del.targetType === 'daily_task') {
                    const allTasks = this.weeklyService.tasks();
                    const matches = allTasks.filter(t => {
                        if (this.isProtectedCoreTask(t)) return false;
                        const dateMatch = del.date ? t.date === del.date : true;
                        if (del.deleteAll) return dateMatch;
                        const titleNorm = this.normalizeArabic(t.title);
                        return dateMatch && (titleNorm.includes(q) || q.includes(titleNorm));
                    });
                    for (const m of matches) {
                        this.weeklyService.deleteTask(m.id);
                    }
                } else if (del.targetType === 'monthly_event') {
                    const monthKey = del.date ? del.date.slice(0, 7) : currentMonthKey;
                    const localKey = `sakeena_month_events_${monthKey}`;
                    let eventsMap: Record<string, StoredMonthEvent[]> = this.readLocal(localKey, {});
                    if (user) {
                        eventsMap = await this.readCloud(user.uid, `calendarEvents/${monthKey}`, eventsMap);
                    }

                    const targetDay = del.date ? String(Number(del.date.slice(8, 10))) : null;
                    for (const dayKey of Object.keys(eventsMap)) {
                        if (targetDay && dayKey !== targetDay) continue;
                        if (del.deleteAll) {
                            delete eventsMap[dayKey];
                        } else {
                            eventsMap[dayKey] = (eventsMap[dayKey] || []).filter(ev => {
                                const evNorm = this.normalizeArabic(normalizeMonthEvent(ev).title);
                                return !(evNorm.includes(q) || q.includes(evNorm));
                            });
                            if (eventsMap[dayKey].length === 0) delete eventsMap[dayKey];
                        }
                    }
                    await this.saveBoth(user?.uid, `calendarEvents/${monthKey}`, localKey, eventsMap);
                } else if (del.targetType === 'expense') {
                    const monthKey = del.date ? del.date.slice(0, 7) : currentMonthKey;
                    const localKey = `sakeena_budget_${monthKey}`;
                    let budgetData: MonthlyBudgetData = this.readLocal(localKey, {
                        totalIncome: 0,
                        allocatedSavings: 0,
                        expenses: []
                    });
                    if (user) {
                        budgetData = await this.readCloud(user.uid, `budgets/${monthKey}`, budgetData);
                    }

                    if (del.deleteAll) {
                        budgetData.expenses = [];
                    } else {
                        budgetData.expenses = (budgetData.expenses || []).filter(exp => {
                            const expNorm = this.normalizeArabic(exp.title);
                            return !(expNorm.includes(q) || q.includes(expNorm));
                        });
                    }
                    await this.saveBoth(user?.uid, `budgets/${monthKey}`, localKey, budgetData);
                } else if (del.targetType === 'yearly_goal') {
                    const localKey = 'sakina_goals';
                    let categories = this.readLocal<GoalCategory[]>(localKey, []);
                    if (user) {
                        categories = await this.readCloud(user.uid, 'planner/yearlyGoals', categories);
                    }
                    categories = categories.map(cat => ({
                        ...cat,
                        goals: del.deleteAll
                            ? []
                            : cat.goals.filter(g => {
                                const gNorm = this.normalizeArabic(g.text);
                                return !(gNorm.includes(q) || q.includes(gNorm));
                            })
                    }));
                    await this.saveBoth(user?.uid, 'planner/yearlyGoals', localKey, categories);
                } else if (del.targetType === 'habit') {
                    const localKey = `monthly_planner_${currentMonthKey}`;
                    let habitsData = this.readLocal<MonthlyGoalData>(localKey, {
                        monthKey: currentMonthKey,
                        pillars: { religious: [], healthFitness: [], learningCareer: [], personalMindset: [] },
                        habits: [],
                        review: { gainedSkills: '', achievements: '', uncompleted: '', obstacles: '', feelingsAndReflection: '' }
                    });
                    if (user) {
                        habitsData = await this.readCloud(user.uid, `habits/${currentMonthKey}`, habitsData);
                    }
                    habitsData.habits = del.deleteAll
                        ? []
                        : (habitsData.habits || []).filter(h => {
                            const hNorm = this.normalizeArabic(h.name);
                            return !(hNorm.includes(q) || q.includes(hNorm));
                        });
                    await this.saveBoth(user?.uid, `habits/${currentMonthKey}`, localKey, habitsData);
                }
            }
        }

        // 2. تعليم المهام كمكتملة (Check)
        if ((data as any).completeTasks?.length > 0) {
            const todayIsoForCheck = (() => {
                const n = new Date();
                return `${n.getFullYear()}-${String(n.getMonth() + 1).padStart(2, '0')}-${String(n.getDate()).padStart(2, '0')}`;
            })();
            for (const comp of (data as any).completeTasks) {
                const q = this.normalizeArabic(comp.query || '');
                const targetDate: string = comp.date || todayIsoForCheck;
                // true = حطي صح، false = شيلي الصح (من غير ما نحذف أي مهمة)
                const wantCompleted = comp.completed !== false;
                // لو مفيش اسم، يبقى المقصود كل مهام اليوم المحدد
                if (!q && !comp.date) continue;

                const matches = this.weeklyService.tasks().filter(t => {
                    if (t.date !== targetDate) return false;
                    if (!!t.completed === wantCompleted) return false;
                    if (!q) return true;
                    const titleNorm = this.normalizeArabic(t.title);
                    return titleNorm.includes(q) || q.includes(titleNorm);
                });

                for (const m of matches) {
                    if (typeof (this.weeklyService as any).toggleTaskCompletion === 'function') {
                        (this.weeklyService as any).toggleTaskCompletion(m.id);
                    } else if (typeof (this.weeklyService as any).toggleTask === 'function') {
                        (this.weeklyService as any).toggleTask(m.id);
                    }
                }
            }
        }

        // 3. إضافة المهام اليومية
        for (const task of data.dailyTasks) {
            const targetMonthKey = task.date.slice(0, 7);
            if (this.monthState.currentMonthKey() !== targetMonthKey) {
                this.monthState.setDate(new Date(task.date));
            }
            const validSlot = this.resolveSlot(
                task,
                data.dailyTasks.length === 1 ? `${data.transcribedText} ${data.replyMessage}` : ''
            );
            const createdTask = this.weeklyService.addTask(task.title, task.date, validSlot, task.priority, this.buildAlarm(task));
            if (createdTask && typeof createdTask === 'object' && 'id' in createdTask) {
                lastCreatedTaskId = (createdTask as any).id;
            }
        }

        // 4. أحداث التقويم الشهري (الموعد المتكرر بيتوزع على كل تواريخه)
        for (const event of data.monthlyEvents) {
            const eventText = event.note ? `${event.title} (${event.note})` : event.title;
            const alarm = this.buildAlarm(event);
            const stored: StoredMonthEvent = alarm.type === 'none'
                ? eventText
                : { title: eventText, alarm: { type: alarm.type, time: alarm.time ?? null } };

            // نجمع التواريخ حسب الشهر عشان نقرا ونحفظ مرة واحدة لكل شهر
            const byMonth = new Map<string, string[]>();
            for (const date of this.expandEventDates(event)) {
                const monthKey = date.slice(0, 7);
                const dayNum = String(Number(date.slice(8, 10)));
                byMonth.set(monthKey, [...(byMonth.get(monthKey) ?? []), dayNum]);
            }

            for (const [monthKey, days] of byMonth) {
                const localKey = `sakeena_month_events_${monthKey}`;
                let eventsMap: Record<string, StoredMonthEvent[]> = this.readLocal(localKey, {});
                if (user) {
                    eventsMap = await this.readCloud(user.uid, `calendarEvents/${monthKey}`, eventsMap);
                }
                for (const dayNum of days) {
                    eventsMap[dayNum] = [...(eventsMap[dayNum] || []), stored];
                }
                await this.saveBoth(user?.uid, `calendarEvents/${monthKey}`, localKey, eventsMap);
            }
        }

        // 5. الميزانية والمصاريف (كل مصروف في شهره)
        const budget = data.budgetUpdates;
        const hasValidBudgetUpdate =
            !!budget && (budget.totalIncome != null || budget.allocatedSavings != null);
        const budgetMonthKey = budget?.monthKey || currentMonthKey;
        const todayIso = this.weeklyService.formatDate(new Date());

        const expensesByMonth = new Map<string, typeof data.expenses>();
        for (const exp of data.expenses) {
            const date = exp.date || todayIso;
            const key = date.slice(0, 7);
            expensesByMonth.set(key, [...(expensesByMonth.get(key) || []), { ...exp, date }]);
        }
        if (hasValidBudgetUpdate && !expensesByMonth.has(budgetMonthKey)) {
            expensesByMonth.set(budgetMonthKey, []);
        }

        for (const [monthKey, monthExpenses] of expensesByMonth) {
            const localKey = `sakeena_budget_${monthKey}`;
            let budgetData: MonthlyBudgetData = this.readLocal(localKey, {
                totalIncome: 0,
                allocatedSavings: 0,
                expenses: []
            });

            if (user) {
                budgetData = await this.readCloud(user.uid, `budgets/${monthKey}`, budgetData);
            }

            if (monthKey === budgetMonthKey) {
                if (budget?.totalIncome != null) budgetData.totalIncome = budget.totalIncome;
                if (budget?.allocatedSavings != null) budgetData.allocatedSavings = budget.allocatedSavings;
            }

            for (const exp of monthExpenses) {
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

        // 6. الأهداف السنوية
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

        // 7. العادات والوزن
        // 7. العادات والوزن (check_today في شهر النهارده، والباقي في الشهر المفتوح)
        const now = new Date();
        const todayMonthKey = this.weeklyService.formatDate(now).slice(0, 7);

        const habitsByMonth = new Map<string, NonNullable<typeof data.habitActions>>();
        for (const action of data.habitActions || []) {
            const key = action.actionType === 'check_today' ? todayMonthKey : currentMonthKey;
            habitsByMonth.set(key, [...(habitsByMonth.get(key) || []), action]);
        }

        for (const [monthKey, actions] of habitsByMonth) {
            const localKey = `monthly_planner_${monthKey}`;
            const [year, month] = monthKey.split('-').map(Number);
            const daysInMonth = new Date(year, month, 0).getDate();

            let habitsData = this.readLocal<MonthlyGoalData>(localKey, {
                monthKey,
                pillars: { religious: [], healthFitness: [], learningCareer: [], personalMindset: [] },
                habits: [],
                review: { gainedSkills: '', achievements: '', uncompleted: '', obstacles: '', feelingsAndReflection: '' }
            });

            if (user) {
                habitsData = await this.readCloud(user.uid, `habits/${monthKey}`, habitsData);
            }

            for (const hAct of actions) {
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
                    const query = this.normalizeArabic(hAct.habitName);
                    habitsData.habits = (habitsData.habits || []).map(h => {
                        const hNorm = this.normalizeArabic(h.name);
                        if (hNorm.includes(query) || query.includes(hNorm)) {
                            const updatedDays = [...h.daysCompleted];
                            updatedDays[now.getDate() - 1] = true;
                            return { ...h, daysCompleted: updatedDays };
                        }
                        return h;
                    });
                } else if (hAct.actionType === 'set_weight_start' && hAct.weightValue != null) {
                    habitsData.weightStart = hAct.weightValue;
                } else if (hAct.actionType === 'set_weight_end' && hAct.weightValue != null) {
                    habitsData.weightEnd = hAct.weightValue;
                }
            }

            await this.saveBoth(user?.uid, `habits/${monthKey}`, localKey, habitsData);
        }

        // 8. تشغيل البومودورو وربطه بالمهمة العادية فقط (ممنوع المهام الأساسية)
        if (data.timerAction?.command) {
            if (data.timerAction.command === 'start') {
                if (data.timerAction.minutes && data.timerAction.minutes > 0) {
                    this.weeklyService.setDuration(data.timerAction.minutes);
                }

                const targetTitle = this.normalizeArabic((data.timerAction as any).linkedTaskTitle || '');
                let taskIdToBind: string | null = lastCreatedTaskId;

                if (!taskIdToBind && targetTitle) {
                    const existingTask = this.weeklyService.tasks().find(t => {
                        if (this.isProtectedCoreTask(t)) return false;
                        const tNorm = this.normalizeArabic(t.title);
                        return !t.completed && (tNorm.includes(targetTitle) || targetTitle.includes(tNorm));
                    });
                    if (existingTask) {
                        taskIdToBind = existingTask.id;
                    }
                }

                if (taskIdToBind) {
                    this.weeklyService.selectTaskForTimer(taskIdToBind);
                }
                this.weeklyService.startTimer();

            } else if (data.timerAction.command === 'pause') {
                this.weeklyService.pauseTimer();
            } else if (data.timerAction.command === 'reset') {
                this.weeklyService.resetTimer();
            }
        }
    }
    private resolveSlot(task: any, fallbackText: string): Exclude<PrayerSlot, 'general'> {
        const patterns: [Exclude<PrayerSlot, 'general'>, RegExp][] = [
            ['fajr', /fajr|فجر|الصبح/],
            ['dhuhr', /dhuhr|duhr|zuhr|الظهر|الضهر|^ظهر|^ضهر/],
            ['asr', /asr|العصر|^عصر/],
            ['maghrib', /maghrib|مغرب/],
            ['isha', /isha|العشاء|العشا(?!ن)|^عشاء|بالليل/]
        ];

        // الأول من خانة الوقت، ولو مش مفهومة ندور في كلامك ورد سكينة
        const sources = [task.prayerSlot, task.timeSlot, task.slot, task.time, fallbackText];

        for (const source of sources) {
            const text = this.normalizeArabic(String(source || ''));
            const match = patterns.find(([, regex]) => regex.test(text));
            if (match) return match[0];
        }

        console.warn('وقت المهمة مش مفهوم:', task);
        return 'fajr';
    }
    // كل تواريخ الموعد: تاريخ واحد، أو كل الأيام المطابقة لـ repeat لحد until (بحد أقصى سنة)
    private expandEventDates(event: any): string[] {
        const start: string = event?.date;
        if (!/^\d{4}-\d{2}-\d{2}$/.test(start ?? '')) return [];

        const codes = ['sun', 'mon', 'tue', 'wed', 'thu', 'fri', 'sat'];
        const days: number[] = Array.isArray(event?.repeat?.days)
            ? event.repeat.days.map((d: string) => codes.indexOf(String(d).toLowerCase().slice(0, 3))).filter((n: number) => n >= 0)
            : [];
        const until: string = event?.repeat?.until;
        if (days.length === 0 || !/^\d{4}-\d{2}-\d{2}$/.test(until ?? '') || until < start) return [start];

        const fmt = (d: Date) =>
            `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
        const [y, m, d0] = start.split('-').map(Number);
        const result: string[] = [];
        const cursor = new Date(y, m - 1, d0);
        for (let i = 0; i < 366; i++) {
            const iso = fmt(cursor);
            if (iso > until) break;
            if (days.includes(cursor.getDay())) result.push(iso);
            cursor.setDate(cursor.getDate() + 1);
        }
        return result.length > 0 ? result : [start];
    }

    // يحوّل منبه الـ AI لشكل المنبه في المخطط، ولو الوقت غلط يرجع من غير منبه
    private buildAlarm(task: any): TaskAlarmConfig {
        const type = task?.alarm?.type;
        const time = String(task?.alarm?.time ?? '').trim();
        const validType = type === 'reminder' || type === 'persistent_alarm';
        if (!validType || !/^([01]?\d|2[0-3]):[0-5]\d$/.test(time)) {
            return { type: 'none' };
        }
        return { type, time: time.padStart(5, '0'), isAcknowledged: false, snoozeCount: 0 };
    }

    private normalizeArabic(text: string): string {
        return text
            .toLowerCase()
            .replace(/[أإآ]/g, 'ا')
            .replace(/ة/g, 'ه')
            .replace(/ى/g, 'ي')
            .replace(/[\u064B-\u065F]/g, '')
            .trim();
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
        // لو القراءة فشلت بنسيب الـ error يطلع، عشان ما نحفظش فوق السحابة ببيانات قديمة
        const snap = await runInInjectionContext(this.injector, () =>
            getDoc(doc(this.firestore, `users/${uid}/${path}`))
        );
        const payload = snap.data()?.['payload'];
        return payload !== undefined ? (payload as T) : fallback;
    }

    private async saveBoth<T>(uid: string | undefined, path: string, localKey: string, payload: T): Promise<void> {
        localStorage.setItem(localKey, JSON.stringify(payload));
        if (uid) {
            try {
                await runInInjectionContext(this.injector, () =>
                    setDoc(
                        doc(this.firestore, `users/${uid}/${path}`),
                        { payload, updatedAt: new Date().toISOString() }
                    )
                );
            } catch (err) {
                console.error(`خطأ حفظ ${path}:`, err);
            }
        }
    }
}