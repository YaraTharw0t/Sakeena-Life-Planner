import { Injectable, inject, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';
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
    private router = inject(Router);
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

    private mediaRecorder: MediaRecorder | null = null;
    private audioStream: MediaStream | null = null;
    private audioChunks: Blob[] = [];
    private isHoldingMic = false;

    private wakeRecognition: any = null;
    private isCapturingWakeCommand = false;
    private wakeCommandTimer: any = null;
    private accumulatedWakeText = '';
    private isSpeakingNow = false;
    private currentAudio: HTMLAudioElement | null = null;

    private readonly models = [
        'gemini-2.5-flash-lite',
        'gemini-2.0-flash',
        'gemini-3.1-flash-lite',
        'gemini-3.8-flash',
        'gemini-4-hydrogen'
    ];

    private readonly liveAudioModels = [
        'models/gemini-2.5-flash-native-audio-preview-12-2025',
        'models/gemini-live-2.5-flash-preview'
    ];

    constructor() {
        this.initWakeWordRecognition();
    }

    // ==================== 1. وضع النداء الصوتي ("يا سكينة") ====================
    private initWakeWordRecognition(): void {
        const SpeechRecognition =
            (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;

        if (!SpeechRecognition) return;

        this.wakeRecognition = new SpeechRecognition();
        this.wakeRecognition.lang = 'ar-EG';
        this.wakeRecognition.interimResults = true;
        this.wakeRecognition.continuous = true;
        this.wakeRecognition.maxAlternatives = 3;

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
                    this.resetWakeCommandTimer(1600);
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
                    try { this.wakeRecognition.stop(); } catch { }

                    this.speakReply('أيوة يا يارا، معاكي؟', () => {
                        this.isCapturingWakeCommand = true;
                        this.accumulatedWakeText = '';
                        try { this.wakeRecognition.start(); } catch { }
                        this.resetWakeCommandTimer(6000);
                    });
                } else {
                    this.isCapturingWakeCommand = true;
                    if (isFinalResult) {
                        this.accumulatedWakeText = commandAfterWake;
                    }
                    this.transcript.set(commandAfterWake);
                    this.resetWakeCommandTimer(1600);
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
            if (this.isWakeWordEnabled() && !this.isHoldingMic && !this.isSpeakingNow) {
                setTimeout(() => {
                    if (this.isWakeWordEnabled() && !this.isHoldingMic && !this.isSpeakingNow) {
                        try {
                            this.wakeRecognition.start();
                        } catch {
                            // تجاهل
                        }
                    }
                }, 100);
            }
        };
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

    private resetWakeCommandTimer(delayMs = 1600): void {
        if (this.wakeCommandTimer) clearTimeout(this.wakeCommandTimer);
        this.wakeCommandTimer = setTimeout(() => {
            this.isCapturingWakeCommand = false;
            const cmd = this.transcript().trim();
            this.accumulatedWakeText = '';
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
        this.isCapturingWakeCommand = false;
        this.accumulatedWakeText = '';

        if (nextState) {
            try {
                this.wakeRecognition.start();
            } catch {
                // تجاهل
            }
            this.speakReply('تمام، أنا سامعاكي.. قولي يا سكينة في أي وقت.');
        } else {
            if (this.wakeCommandTimer) clearTimeout(this.wakeCommandTimer);
            try {
                this.wakeRecognition.stop();
            } catch {
                // تجاهل
            }
        }
    }

    // ==================== 2. تسجيل الصوت (MediaRecorder) لـ Gemini ====================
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

                if (this.isWakeWordEnabled()) {
                    setTimeout(() => {
                        try {
                            this.wakeRecognition?.start();
                        } catch {
                            // تجاهل
                        }
                    }, 100);
                }

                if (recordedBlob.size < 800) return;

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
                if (this.isWakeWordEnabled() && !this.isHoldingMic) {
                    try { this.wakeRecognition?.start(); } catch { }
                }
                onFinished?.();
            }, 220);
        };

        // 1. ElevenLabs Flash v2.5
        const elevenKey = (environment as any).elevenLabsApiKey?.trim();
        if (elevenKey) {
            try {
                const voiceId = 'EXAVITQu4vr4xnSDxMaL';
                const url = `https://api.elevenlabs.io/v1/text-to-speech/${voiceId}?output_format=mp3_44100_128`;

                const response = await fetch(url, {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                        'xi-api-key': elevenKey
                    },
                    body: JSON.stringify({
                        text: cleanSpeechText,
                        model_id: 'eleven_flash_v2_5',
                        voice_settings: {
                            stability: 0.45,
                            similarity_boost: 0.80,
                            style: 0.35
                        }
                    })
                });

                if (response.ok) {
                    const audioBlob = await response.blob();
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
        }

        // 2. Gemini Live WebSocket Audio
        for (const liveModel of this.liveAudioModels) {
            try {
                const audioUrl = await this.fetchGeminiLiveAudio(cleanSpeechText, liveModel);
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

        // 3. Browser TTS Fallback
        if ('speechSynthesis' in window) {
            const utterance = new SpeechSynthesisUtterance(cleanSpeechText);
            utterance.lang = 'ar-EG';
            utterance.rate = 1.05;
            utterance.onend = () => finishSpeech();
            utterance.onerror = () => finishSpeech();
            window.speechSynthesis.speak(utterance);
        } else {
            finishSpeech();
        }
    }

    private async fetchGeminiLiveAudio(text: string, modelName: string): Promise<string | null> {
        const pcmChunks: Uint8Array[] = [];
        const wsUrl = `wss://generativelanguage.googleapis.com/ws/google.ai.generativelanguage.v1beta.GenerativeService.BidiGenerateContent?key=${environment.geminiApiKey}`;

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
                                    prebuiltVoiceConfig: { voiceName: 'Aoede' }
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

    // ==================== 4. إرسال نص أو صوت لـ Gemini ====================
    async processUserCommand(userText: string): Promise<AiParsedResponse | null> {
        if (!userText.trim()) return null;
        return this.sendPayloadToGemini([{ text: userText }]);
    }

    async processUserAudio(base64Audio: string, mimeType: string): Promise<AiParsedResponse | null> {
        return this.sendPayloadToGemini([
            {
                text: 'اسمعي التسجيل الصوتي بالعامية المصرية بدقة، واكتب النص في transcribedText، ونفذي المطلوب فوراً سواء إضافة أو حذف أو تعديل.'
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

        const currentRoute = this.router.url;
        let currentPageContext = 'الجدول الأسبوعي';
        if (currentRoute.includes('month')) currentPageContext = 'المخطط الشهري (التقويم)';
        else if (currentRoute.includes('budget')) currentPageContext = 'الميزانية والمصاريف';
        else if (currentRoute.includes('goal')) currentPageContext = 'الأهداف السنوية';
        else if (currentRoute.includes('habit')) currentPageContext = 'متتبع العادات';

        const currentTasksSummary = this.weeklyService.tasks()
            .slice(-25)
            .map(t => `- "${t.title}" (${t.date})`)
            .join('\n');

        const systemPrompt = `
أنتِ "سكينة"، مساعدة شخصية ذكية وصديقة مقربة ليارا في تطبيق Sakeena Life Planner.
تاريخ اليوم هو: ${todayIso} (${dayName}).
الصفحة المفتوحة قدام يارا حالياً هي: **${currentPageContext}** (${currentRoute}).

المهام الموجودة حالياً في الجدول (للمساعدة في الحذف أو التعديل):
${currentTasksSummary || 'لا توجد مهام حالياً'}

قاعدة السياق الذكي:
- لو يارا طلبت إضافة أو حذف حاجة ومحدّدتش الجدول صراحةً، اعتمدي على الصفحة المفتوحة قدامها حالياً:
  * في **المخطط الشهري** -> استخدمي \`monthlyEvents\` (إلا لو ذكرت صلاة معينة فتتحط في \`dailyTasks\`).
  * في **الجدول الأسبوعي** -> استخدمي \`dailyTasks\`.
  * في **الأهداف السنوية** -> استخدمي \`yearlyGoals\`.
  * في **متتبع العادات** -> استخدمي \`habitActions\`.
- لو حددت المكان بكلامها (مثلاً "في الشهر" أو "بعد العصر") نفذي كلامها.

أسلوب الكلام:
- اتكلمي بالعامية المصرية الطبيعية الدافئة زي صاحبتها القريبة، وبلاش الفصحى أو كلام الروبوتات.
- خلي الرد في replyMessage قصير جداً (جملة واحدة أو جملتين بالكتير)، عفوي، وفيه علامات ترقيم طبيعية.

المطلوب استخراجه بدقة في JSON:
0. transcribedText: النص الدقيق لما قالته يارا لو الإدخال صوتي.
1. dailyTasks: إضافة مهام يومية جديدة (date: YYYY-MM-DD, prayerSlot: 'fajr'|'dhuhr'|'asr'|'maghrib'|'isha', priority: 'high'|'medium'|'low').
2. monthlyEvents: إضافة مواعيد تقويم شهري.
3. expenses: إضافة مصاريف ('needs' أو 'wants').
4. budgetUpdates: تحديث الدخل (totalIncome) أو الادخار (allocatedSavings).
5. yearlyGoals: إضافة هدف سنوي ('spiritual' | 'career' | 'health' | 'family').
6. habitActions: ('add_habit' | 'check_today' | 'set_weight_start' | 'set_weight_end').
7. deleteActions: لو طلبت حذف / مسح / إزالة / إلغاء أي حاجة:
   - targetType: ('daily_task' | 'monthly_event' | 'expense' | 'yearly_goal' | 'habit').
   - query: اسم الحاجة المراد حذفها أو كلمة مفتاحية منها.
   - date: اختياري بصيغة YYYY-MM-DD لو حددت يوم معين.
   - deleteAll: true فقط لو قالت "امسحي كل...".
8. timerAction: تشغيل/إيقاف/تصفير مؤقت البومودورو ('start' | 'pause' | 'reset') مع minutes و linkedTaskTitle.
9. replyMessage: ردك الصوتي الطبيعي المختصر بالعامية المصرية.
`;

        const requestBody = {
            systemInstruction: { parts: [{ text: systemPrompt }] },
            contents: [{ role: 'user', parts: userParts }],
            generationConfig: {
                temperature: 0.35,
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
                        deleteActions: {
                            type: 'ARRAY',
                            items: {
                                type: 'OBJECT',
                                properties: {
                                    targetType: {
                                        type: 'STRING',
                                        enum: ['daily_task', 'monthly_event', 'expense', 'yearly_goal', 'habit']
                                    },
                                    query: { type: 'STRING' },
                                    date: { type: 'STRING' },
                                    deleteAll: { type: 'BOOLEAN' }
                                },
                                required: ['targetType', 'query']
                            }
                        },
                        timerAction: {
                            type: 'OBJECT',
                            properties: {
                                command: { type: 'STRING', enum: ['start', 'pause', 'reset'] },
                                minutes: { type: 'NUMBER' },
                                linkedTaskTitle: { type: 'STRING' }
                            }
                        }
                    },
                    required: ['replyMessage', 'dailyTasks', 'monthlyEvents', 'expenses', 'yearlyGoals', 'habitActions', 'deleteActions']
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
            await this.speakReply(parsed.replyMessage);
            return parsed;
        } catch (err) {
            const msg = 'معلش الشبكة تقيلة شوية دلوقتي، جربي تاني بعد ثواني.';
            this.errorMessage.set(msg);
            await this.speakReply(msg);
            console.error('AI Assistant Error:', err);
            return null;
        } finally {
            this.isProcessing.set(false);
            this.isCapturingWakeCommand = false;
            this.accumulatedWakeText = '';
        }
    }

    // ==================== 5. تنفيذ الأوامر (إضافة + حذف + بومودورو) ====================
    private async executeActions(data: AiParsedResponse): Promise<void> {
        const user = this.authService.currentUser();
        const currentMonthKey = this.monthState.currentMonthKey();
        let lastCreatedTaskId: string | null = null;

        // --- أ. تنفيذ أوامر الحذف أولاً ---
        if ((data as any).deleteActions?.length > 0) {
            for (const del of (data as any).deleteActions) {
                const q = this.normalizeArabic(del.query || '');

                if (del.targetType === 'daily_task') {
                    const allTasks = this.weeklyService.tasks();
                    const matches = allTasks.filter(t => {
                        const dateMatch = del.date ? t.date === del.date : true;
                        if (del.deleteAll) return dateMatch;
                        const titleNorm = this.normalizeArabic(t.title);
                        return dateMatch && (titleNorm.includes(q) || q.includes(titleNorm));
                    });
                    for (const m of matches) {
                        this.weeklyService.deleteTask(m.id);
                    }
                }

                else if (del.targetType === 'monthly_event') {
                    const monthKey = del.date ? del.date.slice(0, 7) : currentMonthKey;
                    const localKey = `sakeena_month_events_${monthKey}`;
                    let eventsMap: Record<string, string[]> = this.readLocal(localKey, {});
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
                                const evNorm = this.normalizeArabic(ev);
                                return !(evNorm.includes(q) || q.includes(evNorm));
                            });
                            if (eventsMap[dayKey].length === 0) delete eventsMap[dayKey];
                        }
                    }
                    await this.saveBoth(user?.uid, `calendarEvents/${monthKey}`, localKey, eventsMap);
                }

                else if (del.targetType === 'expense') {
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
                }

                else if (del.targetType === 'yearly_goal') {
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
                }

                else if (del.targetType === 'habit') {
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

        // --- ب. تنفيذ أوامر الإضافة ---
        for (const task of data.dailyTasks) {
            const targetMonthKey = task.date.slice(0, 7);
            if (this.monthState.currentMonthKey() !== targetMonthKey) {
                this.monthState.setDate(new Date(task.date));
            }
            const validSlot = (task.prayerSlot === 'general' ? 'fajr' : task.prayerSlot) as Exclude<PrayerSlot, 'general'>;
            const createdTask = this.weeklyService.addTask(task.title, task.date, validSlot, task.priority);
            if (createdTask && typeof createdTask === 'object' && 'id' in createdTask) {
                lastCreatedTaskId = (createdTask as any).id;
            }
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
                    const query = this.normalizeArabic(hAct.habitName);
                    habitsData.habits = (habitsData.habits || []).map(h => {
                        const hNorm = this.normalizeArabic(h.name);
                        if (hNorm.includes(query) || query.includes(hNorm)) {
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
            if (data.timerAction.command === 'start') {
                const targetTitle = (data.timerAction as any).linkedTaskTitle?.trim().toLowerCase();

                if (lastCreatedTaskId) {
                    this.weeklyService.selectTaskForTimer(lastCreatedTaskId);
                } else if (targetTitle) {
                    const existingTask = this.weeklyService.tasks().find(t =>
                        !t.completed && t.title.toLowerCase().includes(targetTitle)
                    );
                    if (existingTask) {
                        this.weeklyService.selectTaskForTimer(existingTask.id);
                    } else {
                        this.weeklyService.startTimer();
                    }
                } else {
                    this.weeklyService.startTimer();
                }

                if (data.timerAction.minutes && data.timerAction.minutes > 0) {
                    this.weeklyService.setDuration(data.timerAction.minutes);
                    this.weeklyService.startTimer();
                }
            } else if (data.timerAction.command === 'pause') {
                this.weeklyService.pauseTimer();
            } else if (data.timerAction.command === 'reset') {
                this.weeklyService.resetTimer();
            }
        }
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