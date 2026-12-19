import { Injectable, inject } from '@angular/core';
import { environment } from '../../environments/environment';
import { AiProxyError, AiProxyRequest, AiProxyResponse } from '../Models/ai-proxy';
import { AuthService } from './auth.service';

/**
 * بيكلّم الـ Worker (سكينة AI) اللي شايل مفاتيح Gemini / Groq / ElevenLabs.
 * كل طلب بيتبعت معاه Firebase ID token، فالـ Worker يعرف مين اللي بتطلب ويعدّ أوامرها اليومية.
 */
@Injectable({
    providedIn: 'root'
})
export class AiProxyService {
    private auth = inject(AuthService);

    private get baseUrl(): string {
        return String((environment as any).aiProxyUrl ?? '').replace(/\/+$/, '');
    }

    // true لو الـ Worker متظبط في environment والمستخدمة مسجّلة دخول
    async isAvailable(): Promise<boolean> {
        return !!this.baseUrl && !!(await this.auth.getIdToken());
    }

    // أمر نصي أو صوتي: بيرمي AiProxyError لو فشل
    async runCommand(request: AiProxyRequest): Promise<AiProxyResponse> {
        const token = await this.requireToken();
        const res = await this.post('/ai', token, request);

        if (!res.ok) throw await this.toError(res);
        return (await res.json()) as AiProxyResponse;
    }

    // صوت الرد (ElevenLabs): null لو مش متاح أو وصلتي للحد
    async textToSpeech(text: string, voiceId: string): Promise<Blob | null> {
        const token = await this.auth.getIdToken();
        if (!this.baseUrl || !token) return null;

        try {
            const res = await this.post('/tts', token, { text, voiceId });
            return res.ok ? await res.blob() : null;
        } catch {
            return null;
        }
    }

    // رابط WebSocket لصوت Gemini Live عن طريق الـ Worker (null لو مش متاح)
    async liveUrl(): Promise<string | null> {
        const token = await this.auth.getIdToken();
        if (!this.baseUrl || !token) return null;
        return `${this.baseUrl.replace(/^http/i, 'ws')}/live?token=${encodeURIComponent(token)}`;
    }

    // ==================== داخلي ====================
    private async requireToken(): Promise<string> {
        const token = await this.auth.getIdToken();
        if (!this.baseUrl || !token) {
            const err: AiProxyError = { code: 'UNAUTHENTICATED', status: 401 };
            throw err;
        }
        return token;
    }

    private async post(path: string, token: string, body: unknown): Promise<Response> {
        try {
            return await fetch(`${this.baseUrl}${path}`, {
                method: 'POST',
                headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
                body: JSON.stringify(body)
            });
        } catch {
            const err: AiProxyError = { code: 'NETWORK', status: 0 };
            throw err;
        }
    }

    private async toError(res: Response): Promise<AiProxyError> {
        let data: any = null;
        try {
            data = await res.json();
        } catch { /* مش JSON */ }

        if (data?.error === 'DAILY_LIMIT') {
            return { code: 'DAILY_LIMIT', status: 429, limit: typeof data.limit === 'number' ? data.limit : undefined };
        }
        if (data?.error === 'UNAUTHENTICATED' || res.status === 401) {
            return { code: 'UNAUTHENTICATED', status: 401 };
        }
        if (data?.error === 'ALL_PROVIDERS_FAILED') {
            // نستخدم حالة المزود الأخير عشان رسالة الخطأ تبقى مظبوطة
            return { code: 'ALL_PROVIDERS_FAILED', status: Number(data.upstreamStatus) || 503 };
        }
        if (res.status === 400) return { code: 'BAD_REQUEST', status: 400 };
        return { code: 'UNKNOWN', status: res.status };
    }
}