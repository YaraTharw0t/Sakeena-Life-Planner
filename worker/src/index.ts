/**
 * سكينة AI Worker
 * - بيشيل مفاتيح Gemini / Groq / ElevenLabs (secrets في Cloudflare، مش في التطبيق).
 * - بيتأكد إن اللي بتطلب مسجّلة دخول في Firebase (ID token).
 * - بيعدّ الأوامر: حد يومي لكل مستخدمة (الحسابات المستثناة من غير حد).
 *
 * المسارات:
 *   POST /ai     أمر نصي أو صوتي  (Gemini بتدوير المفاتيح، ثم Groq كاحتياطي)
 *   POST /tts    صوت الرد (ElevenLabs)
 *   GET  /live   WebSocket لصوت Gemini Live الاحتياطي
 *   GET  /usage  كام أمر استخدمتي النهارده
 *   GET  /health فحص سريع
 */

export interface Env {
    USAGE: KVNamespace;
    FIREBASE_PROJECT_ID: string;
    ALLOWED_ORIGINS: string;          // مفصولة بفاصلة
    DAILY_LIMIT?: string;             // أوامر الـ AI في اليوم (افتراضي 10)
    TTS_DAILY_LIMIT?: string;         // ردود صوتية في اليوم (افتراضي 60)
    GEMINI_MODELS?: string;           // مفصولة بفاصلة (اختياري)
    GROQ_MODELS?: string;             // مفصولة بفاصلة (اختياري)
    // secrets
    GEMINI_API_KEYS?: string;         // مفتاح أو أكتر مفصولين بفاصلة
    GROQ_API_KEYS?: string;
    ELEVENLABS_API_KEY?: string;
    UNLIMITED_EMAILS?: string;        // إيميلات من غير حد يومي
    FIREBASE_SERVICE_ACCOUNT?: string; // JSON حساب الخدمة (للـ push عن طريق FCM)
}

const JWKS_URL = 'https://www.googleapis.com/service_accounts/v1/jwk/securetoken@system.gserviceaccount.com';
const GEMINI_LIVE_WS =
    'https://generativelanguage.googleapis.com/ws/google.ai.generativelanguage.v1beta.GenerativeService.BidiGenerateContent';

const DEFAULT_GEMINI_MODELS = ['gemini-3.5-flash-lite', 'gemini-3.8-flash', 'gemini-3.1-flash-lite'];
const DEFAULT_GROQ_MODELS = [
    'openai/gpt-oss-120b',
    'openai/gpt-oss-20b',
    'llama-3.3-70b-versatile',
    'meta-llama/llama-4-scout-17b-16e-instruct'
];

const MAX_SYSTEM_PROMPT = 30_000;
const MAX_USER_TEXT = 4_000;
const MAX_AUDIO_BASE64 = 2_500_000;
const MAX_TTS_TEXT = 600;
const LIVE_MAX_MS = 15_000;

export interface AuthUser {
    uid: string;
    email: string | null;
    emailVerified: boolean;
}

// ==================== أدوات عامة ====================
function list(value: string | undefined): string[] {
    return (value ?? '').split(/[,\n]/).map(s => s.trim()).filter(Boolean);
}

function rotate<T>(items: T[]): T[] {
    if (items.length <= 1) return items;
    const start = Math.floor(Math.random() * items.length);
    return [...items.slice(start), ...items.slice(0, start)];
}

function json(data: unknown, status: number, cors: Record<string, string>): Response {
    return new Response(JSON.stringify(data), {
        status,
        headers: { 'Content-Type': 'application/json; charset=utf-8', ...cors }
    });
}

// null = origin مش مسموح
function corsFor(origin: string | null, env: Env): Record<string, string> | null {
    if (!origin) return {};
    if (!list(env.ALLOWED_ORIGINS).includes(origin)) return null;
    return {
        'Access-Control-Allow-Origin': origin,
        'Access-Control-Allow-Headers': 'Authorization, Content-Type',
        'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
        'Access-Control-Max-Age': '86400',
        'Vary': 'Origin'
    };
}

function b64urlToBytes(input: string): Uint8Array {
    const b64 = input.replace(/-/g, '+').replace(/_/g, '/');
    const bin = atob(b64 + '='.repeat((4 - (b64.length % 4)) % 4));
    const bytes = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
    return bytes;
}

function base64ToBytes(b64: string): Uint8Array {
    const bin = atob(b64);
    const bytes = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
    return bytes;
}

// ==================== التحقق من Firebase ID token ====================
interface Jwks {
    keys: Array<JsonWebKey & { kid?: string }>;
}

export async function verifyFirebaseJwt(
    token: string,
    jwks: Jwks,
    projectId: string,
    nowSec: number
): Promise<AuthUser | null> {
    const parts = token.split('.');
    if (parts.length !== 3) return null;
    const [h, p, s] = parts;

    let header: any;
    let payload: any;
    try {
        const dec = new TextDecoder();
        header = JSON.parse(dec.decode(b64urlToBytes(h)));
        payload = JSON.parse(dec.decode(b64urlToBytes(p)));
    } catch {
        return null;
    }

    if (header?.alg !== 'RS256' || !header?.kid) return null;
    const jwk = jwks.keys.find(k => k.kid === header.kid);
    if (!jwk) return null;

    try {
        const key = await crypto.subtle.importKey(
            'jwk',
            jwk,
            { name: 'RSASSA-PKCS1-v1_5', hash: 'SHA-256' },
            false,
            ['verify']
        );
        const ok = await crypto.subtle.verify(
            'RSASSA-PKCS1-v1_5',
            key,
            b64urlToBytes(s),
            new TextEncoder().encode(`${h}.${p}`)
        );
        if (!ok) return null;
    } catch {
        return null;
    }

    if (payload.aud !== projectId) return null;
    if (payload.iss !== `https://securetoken.google.com/${projectId}`) return null;
    if (typeof payload.exp !== 'number' || payload.exp <= nowSec) return null;
    if (typeof payload.iat !== 'number' || payload.iat > nowSec + 300) return null;
    if (typeof payload.sub !== 'string' || !payload.sub) return null;

    return {
        uid: payload.sub,
        email: typeof payload.email === 'string' ? payload.email : null,
        emailVerified: payload.email_verified === true
    };
}

let jwksCache: { at: number; value: Jwks } | null = null;

async function loadJwks(): Promise<Jwks | null> {
    if (jwksCache && Date.now() - jwksCache.at < 3_600_000) return jwksCache.value;
    try {
        const res = await fetch(JWKS_URL, { cf: { cacheTtl: 3600, cacheEverything: true } } as RequestInit);
        if (!res.ok) return null;
        const value = (await res.json()) as Jwks;
        if (!Array.isArray(value?.keys)) return null;
        jwksCache = { at: Date.now(), value };
        return value;
    } catch {
        return jwksCache?.value ?? null;
    }
}

async function authenticate(token: string | null, env: Env): Promise<AuthUser | null> {
    if (!token) return null;
    const jwks = await loadJwks();
    if (!jwks) return null;
    return verifyFirebaseJwt(token, jwks, env.FIREBASE_PROJECT_ID, Math.floor(Date.now() / 1000));
}

// ==================== العدّاد اليومي ====================
type UsageKind = 'ai' | 'tts';

function cairoDay(): string {
    return new Intl.DateTimeFormat('en-CA', { timeZone: 'Africa/Cairo' }).format(new Date());
}

function limitFor(kind: UsageKind, env: Env): number {
    const raw = kind === 'ai' ? env.DAILY_LIMIT : env.TTS_DAILY_LIMIT;
    const n = Number(raw);
    if (Number.isFinite(n) && n > 0) return n;
    return kind === 'ai' ? 10 : 60;
}

function isUnlimited(user: AuthUser, env: Env): boolean {
    if (!user.email || !user.emailVerified) return false;
    return list(env.UNLIMITED_EMAILS).map(e => e.toLowerCase()).includes(user.email.toLowerCase());
}

function usageKey(kind: UsageKind, uid: string): string {
    return `${kind}:${uid}:${cairoDay()}`;
}

async function readUsage(env: Env, kind: UsageKind, uid: string): Promise<number> {
    const n = parseInt((await env.USAGE.get(usageKey(kind, uid))) ?? '0', 10);
    return Number.isFinite(n) ? n : 0;
}

async function writeUsage(env: Env, kind: UsageKind, uid: string, value: number): Promise<void> {
    await env.USAGE.put(usageKey(kind, uid), String(Math.max(0, value)), { expirationTtl: 172_800 });
}

async function consume(env: Env, kind: UsageKind, user: AuthUser): Promise<{ ok: boolean; used: number; limit: number }> {
    const limit = limitFor(kind, env);
    if (isUnlimited(user, env)) return { ok: true, used: 0, limit };
    const used = await readUsage(env, kind, user.uid);
    if (used >= limit) return { ok: false, used, limit };
    await writeUsage(env, kind, user.uid, used + 1);
    return { ok: true, used: used + 1, limit };
}

// لو كل المزودين فشلوا مش من حقها تخسر محاولة
async function refund(env: Env, kind: UsageKind, user: AuthUser): Promise<void> {
    if (isUnlimited(user, env)) return;
    try {
        const used = await readUsage(env, kind, user.uid);
        await writeUsage(env, kind, user.uid, used - 1);
    } catch { /* مش مهم */ }
}

// ==================== /ai ====================
interface AiRequest {
    systemPrompt: string;
    userText?: string;
    audio?: { base64: string; mimeType: string };
}

function parseAiRequest(body: any): AiRequest | null {
    if (!body || typeof body.systemPrompt !== 'string' || body.systemPrompt.length > MAX_SYSTEM_PROMPT) return null;
    const hasText = typeof body.userText === 'string' && body.userText.trim().length > 0;
    const hasAudio =
        body.audio &&
        typeof body.audio.base64 === 'string' &&
        typeof body.audio.mimeType === 'string' &&
        /^audio\/[a-z0-9.+-]+$/i.test(body.audio.mimeType) &&
        body.audio.base64.length > 0 &&
        body.audio.base64.length <= MAX_AUDIO_BASE64;
    if (hasText === !!hasAudio) return null; // لازم واحد بالظبط
    if (hasText && body.userText.length > MAX_USER_TEXT) return null;
    return hasAudio
        ? { systemPrompt: body.systemPrompt, audio: { base64: body.audio.base64, mimeType: body.audio.mimeType } }
        : { systemPrompt: body.systemPrompt, userText: body.userText };
}

function isValidJsonText(raw: string): boolean {
    try {
        const cleaned = raw
            .replace(/^```json\s*/i, '')
            .replace(/^```\s*/i, '')
            .replace(/```\s*$/i, '')
            .trim();
        JSON.parse(cleaned);
        return true;
    } catch {
        return false;
    }
}

interface AiResult {
    raw: string;
    via: 'gemini' | 'groq';
    transcript?: string;
}

async function runGemini(req: AiRequest, env: Env, track: { status: number }): Promise<AiResult | null> {
    const keys = rotate(list(env.GEMINI_API_KEYS));
    const models = list(env.GEMINI_MODELS).length ? list(env.GEMINI_MODELS) : DEFAULT_GEMINI_MODELS;
    if (keys.length === 0) return null;

    const userParts = req.audio
        ? [
            { text: 'اسمعي التسجيل الصوتي بالعامية المصرية بدقة، واكتب النص في transcribedText، ونفذي المطلوب فوراً.' },
            { inlineData: { mimeType: req.audio.mimeType, data: req.audio.base64 } }
        ]
        : [{ text: req.userText! }];

    const requestBody = {
        systemInstruction: { parts: [{ text: req.systemPrompt }] },
        contents: [{ role: 'user', parts: userParts }],
        generationConfig: { temperature: 0.35, responseMimeType: 'application/json' }
    };

    for (const key of keys) {
        for (const model of models) {
            try {
                const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${key}`;
                const res = await fetch(url, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(requestBody)
                });
                if (res.ok) {
                    const data: any = await res.json();
                    const raw = data?.candidates?.[0]?.content?.parts?.[0]?.text;
                    if (typeof raw === 'string' && isValidJsonText(raw)) return { raw, via: 'gemini' };
                    continue;
                }
                track.status = res.status;
                // مفتاح غلط أو ممنوع: نجرّب المفتاح اللي بعده
                if (res.status === 400 || res.status === 403) break;
            } catch {
                track.status = 0;
            }
        }
    }
    return null;
}

async function groqTranscribe(audio: { base64: string; mimeType: string }, key: string): Promise<string> {
    const ext = audio.mimeType.includes('mp4') ? 'mp4' : 'webm';
    const form = new FormData();
    form.append('file', new Blob([base64ToBytes(audio.base64)], { type: audio.mimeType }), `voice.${ext}`);
    form.append('model', 'whisper-large-v3-turbo');
    form.append('language', 'ar');

    const res = await fetch('https://api.groq.com/openai/v1/audio/transcriptions', {
        method: 'POST',
        headers: { Authorization: `Bearer ${key}` },
        body: form
    });
    if (!res.ok) throw new Error(`whisper ${res.status}`);
    const data: any = await res.json();
    return typeof data?.text === 'string' ? data.text : '';
}

async function runGroq(req: AiRequest, env: Env, track: { status: number }): Promise<AiResult | null> {
    const keys = rotate(list(env.GROQ_API_KEYS));
    const models = list(env.GROQ_MODELS).length ? list(env.GROQ_MODELS) : DEFAULT_GROQ_MODELS;

    for (const key of keys) {
        let text = req.userText ?? '';
        try {
            if (req.audio) text = await groqTranscribe(req.audio, key);
        } catch {
            track.status = 0;
            continue;
        }
        if (!text.trim()) continue;

        for (const model of models) {
            try {
                const res = await fetch('https://api.groq.com/openai/v1/chat/completions', {
                    method: 'POST',
                    headers: { Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                        model,
                        temperature: 0.3,
                        response_format: { type: 'json_object' },
                        messages: [
                            { role: 'system', content: req.systemPrompt },
                            { role: 'user', content: text }
                        ]
                    })
                });
                if (res.ok) {
                    const data: any = await res.json();
                    const content = data?.choices?.[0]?.message?.content;
                    if (typeof content === 'string' && isValidJsonText(content)) {
                        return { raw: content, via: 'groq', transcript: req.audio ? text : undefined };
                    }
                    continue;
                }
                track.status = res.status;
            } catch {
                track.status = 0;
            }
        }
    }
    return null;
}

async function handleAi(request: Request, env: Env, user: AuthUser, cors: Record<string, string>): Promise<Response> {
    let body: any;
    try {
        body = await request.json();
    } catch {
        return json({ error: 'BAD_REQUEST' }, 400, cors);
    }
    const req = parseAiRequest(body);
    if (!req) return json({ error: 'BAD_REQUEST' }, 400, cors);

    const gate = await consume(env, 'ai', user);
    if (!gate.ok) return json({ error: 'DAILY_LIMIT', used: gate.used, limit: gate.limit }, 429, cors);

    const track = { status: 0 };
    const result = (await runGemini(req, env, track)) ?? (await runGroq(req, env, track));

    if (!result) {
        await refund(env, 'ai', user);
        return json({ error: 'ALL_PROVIDERS_FAILED', upstreamStatus: track.status }, 502, cors);
    }
    return json(result, 200, cors);
}

// ==================== /tts (ElevenLabs) ====================
async function handleTts(request: Request, env: Env, user: AuthUser, cors: Record<string, string>): Promise<Response> {
    let body: any;
    try {
        body = await request.json();
    } catch {
        return json({ error: 'BAD_REQUEST' }, 400, cors);
    }
    const text = typeof body?.text === 'string' ? body.text.trim() : '';
    const voiceId = typeof body?.voiceId === 'string' ? body.voiceId : '';
    if (!text || text.length > MAX_TTS_TEXT || !/^[A-Za-z0-9]{10,40}$/.test(voiceId)) {
        return json({ error: 'BAD_REQUEST' }, 400, cors);
    }
    if (!env.ELEVENLABS_API_KEY) return json({ error: 'TTS_NOT_CONFIGURED' }, 503, cors);

    const gate = await consume(env, 'tts', user);
    if (!gate.ok) return json({ error: 'DAILY_LIMIT', used: gate.used, limit: gate.limit }, 429, cors);

    try {
        const res = await fetch(
            `https://api.elevenlabs.io/v1/text-to-speech/${voiceId}?output_format=mp3_44100_128`,
            {
                method: 'POST',
                headers: { 'Content-Type': 'application/json', 'xi-api-key': env.ELEVENLABS_API_KEY },
                body: JSON.stringify({
                    text,
                    model_id: 'eleven_flash_v2_5',
                    voice_settings: { stability: 0.45, similarity_boost: 0.8, style: 0.35 }
                })
            }
        );
        if (!res.ok) {
            await refund(env, 'tts', user);
            return json({ error: 'TTS_FAILED', upstreamStatus: res.status }, 502, cors);
        }
        return new Response(res.body, { status: 200, headers: { 'Content-Type': 'audio/mpeg', ...cors } });
    } catch {
        await refund(env, 'tts', user);
        return json({ error: 'TTS_FAILED', upstreamStatus: 0 }, 502, cors);
    }
}

// ==================== /live (Gemini Live عبر WebSocket) ====================
async function handleLive(request: Request, env: Env, user: AuthUser, cors: Record<string, string>): Promise<Response> {
    if (request.headers.get('Upgrade')?.toLowerCase() !== 'websocket') {
        return json({ error: 'EXPECTED_WEBSOCKET' }, 426, cors);
    }

    // مفاتيح AQ. مش بتشتغل مع Live، زي ما كان في التطبيق
    const keys = rotate(list(env.GEMINI_API_KEYS).filter(k => !k.startsWith('AQ.')));
    if (keys.length === 0) return json({ error: 'LIVE_NOT_CONFIGURED' }, 503, cors);

    const gate = await consume(env, 'tts', user);
    if (!gate.ok) return json({ error: 'DAILY_LIMIT', used: gate.used, limit: gate.limit }, 429, cors);

    let upstream: WebSocket | null = null;
    for (const key of keys) {
        try {
            const res = await fetch(`${GEMINI_LIVE_WS}?key=${key}`, { headers: { Upgrade: 'websocket' } });
            if (res.webSocket) {
                upstream = res.webSocket;
                break;
            }
        } catch { /* نجرّب اللي بعده */ }
    }
    if (!upstream) {
        await refund(env, 'tts', user);
        return json({ error: 'LIVE_FAILED' }, 502, cors);
    }

    const pair = new WebSocketPair();
    const client = pair[0];
    const server = pair[1];
    server.accept();
    upstream.accept();

    const closeBoth = () => {
        try { server.close(1000, 'done'); } catch { /* مقفول */ }
        try { upstream!.close(1000, 'done'); } catch { /* مقفول */ }
    };
    const timer = setTimeout(closeBoth, LIVE_MAX_MS);

    server.addEventListener('message', (e: MessageEvent) => {
        try { upstream!.send(e.data as string); } catch { closeBoth(); }
    });
    upstream.addEventListener('message', (e: MessageEvent) => {
        try { server.send(e.data as string); } catch { closeBoth(); }
    });
    server.addEventListener('close', () => { clearTimeout(timer); closeBoth(); });
    upstream.addEventListener('close', () => { clearTimeout(timer); closeBoth(); });
    server.addEventListener('error', closeBoth);
    upstream.addEventListener('error', closeBoth);

    return new Response(null, { status: 101, webSocket: client });
}

// ==================== Push (FCM) ====================
interface ServiceAccount { client_email: string; private_key: string; project_id?: string }

const MAX_PUSH_DEVICES = 10;
let cachedGoogleToken: { value: string; exp: number } | null = null;

function bytesToB64url(bytes: Uint8Array): string {
    let bin = '';
    for (const b of bytes) bin += String.fromCharCode(b);
    return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function parseServiceAccount(env: Env): ServiceAccount | null {
    if (!env.FIREBASE_SERVICE_ACCOUNT) return null;
    try {
        const sa = JSON.parse(env.FIREBASE_SERVICE_ACCOUNT) as ServiceAccount;
        return sa.client_email && sa.private_key ? sa : null;
    } catch {
        return null;
    }
}

// access token لـ Google APIs (Firestore + FCM) من حساب الخدمة — بيتخزن في الذاكرة لحد ما يقرب ينتهي
async function googleAccessToken(env: Env): Promise<string | null> {
    const now = Math.floor(Date.now() / 1000);
    if (cachedGoogleToken && cachedGoogleToken.exp - 60 > now) return cachedGoogleToken.value;

    const sa = parseServiceAccount(env);
    if (!sa) return null;

    try {
        const enc = new TextEncoder();
        const header = bytesToB64url(enc.encode(JSON.stringify({ alg: 'RS256', typ: 'JWT' })));
        const claim = bytesToB64url(enc.encode(JSON.stringify({
            iss: sa.client_email,
            scope: 'https://www.googleapis.com/auth/cloud-platform',
            aud: 'https://oauth2.googleapis.com/token',
            iat: now,
            exp: now + 3600
        })));

        const pem = sa.private_key
            .replace(/-----BEGIN PRIVATE KEY-----/, '')
            .replace(/-----END PRIVATE KEY-----/, '')
            .replace(/\s+/g, '');
        const key = await crypto.subtle.importKey(
            'pkcs8',
            base64ToBytes(pem),
            { name: 'RSASSA-PKCS1-v1_5', hash: 'SHA-256' },
            false,
            ['sign']
        );
        const sig = new Uint8Array(await crypto.subtle.sign('RSASSA-PKCS1-v1_5', key, enc.encode(`${header}.${claim}`)));
        const assertion = `${header}.${claim}.${bytesToB64url(sig)}`;

        const res = await fetch('https://oauth2.googleapis.com/token', {
            method: 'POST',
            headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
            body: new URLSearchParams({
                grant_type: 'urn:ietf:params:oauth:grant-type:jwt-bearer',
                assertion
            })
        });
        if (!res.ok) return null;
        const data = (await res.json()) as { access_token?: string; expires_in?: number };
        if (!data.access_token) return null;
        cachedGoogleToken = { value: data.access_token, exp: now + (data.expires_in ?? 3600) };
        return data.access_token;
    } catch {
        return null;
    }
}

async function listDeviceTokens(env: Env, uid: string, accessToken: string): Promise<string[]> {
    const url = `https://firestore.googleapis.com/v1/projects/${env.FIREBASE_PROJECT_ID}` +
        `/databases/(default)/documents/users/${encodeURIComponent(uid)}/devices?pageSize=${MAX_PUSH_DEVICES}`;
    const res = await fetch(url, { headers: { Authorization: `Bearer ${accessToken}` } });
    if (!res.ok) return [];
    const data = (await res.json()) as { documents?: { fields?: { token?: { stringValue?: string } } }[] };
    return (data.documents ?? [])
        .map((d) => d.fields?.token?.stringValue ?? '')
        .filter((t) => t.length > 0);
}

async function deleteDeviceDoc(env: Env, uid: string, token: string, accessToken: string): Promise<void> {
    const url = `https://firestore.googleapis.com/v1/projects/${env.FIREBASE_PROJECT_ID}` +
        `/databases/(default)/documents/users/${encodeURIComponent(uid)}/devices/${encodeURIComponent(token)}`;
    try {
        await fetch(url, { method: 'DELETE', headers: { Authorization: `Bearer ${accessToken}` } });
    } catch { /* مش مهم */ }
}

type PushAlarmType = 'reminder' | 'persistent_alarm';

interface PushAlarm {
    id: string;
    title: string;
    type: PushAlarmType;
    at: number;          // ms
    challenge?: boolean;
}

type PushRequest =
    | { kind: 'set'; alarms: PushAlarm[]; excludeToken?: string }
    | { kind: 'cancel'; keys: string[]; excludeToken?: string };

const MAX_PUSH_ALARMS = 30;
const MAX_PUSH_KEYS = 60;
const MAX_PUSH_PAYLOAD = 3500;   // حد FCM للـ data هو 4KB

function parsePushRequest(body: any): PushRequest | null {
    if (!body || typeof body !== 'object') return null;
    const excludeToken = typeof body.excludeToken === 'string' ? body.excludeToken : undefined;

    if (body.kind === 'set') {
        if (!Array.isArray(body.alarms) || body.alarms.length === 0 || body.alarms.length > MAX_PUSH_ALARMS) return null;
        const alarms: PushAlarm[] = [];
        for (const a of body.alarms) {
            if (!a || typeof a !== 'object') return null;
            if (typeof a.id !== 'string' || !a.id || a.id.length > 200) return null;
            if (typeof a.title !== 'string' || !a.title) return null;
            if (a.type !== 'reminder' && a.type !== 'persistent_alarm') return null;
            if (typeof a.at !== 'number' || !Number.isFinite(a.at) || a.at <= 0) return null;
            alarms.push({
                id: a.id,
                title: a.title.slice(0, 120),
                type: a.type,
                at: Math.floor(a.at),
                challenge: a.challenge === true
            });
        }
        return { kind: 'set', alarms, excludeToken };
    }

    if (body.kind === 'cancel') {
        if (!Array.isArray(body.keys) || body.keys.length === 0 || body.keys.length > MAX_PUSH_KEYS) return null;
        if (!body.keys.every((k: unknown) => typeof k === 'string' && k.length > 0 && k.length <= 260)) return null;
        return { kind: 'cancel', keys: body.keys as string[], excludeToken };
    }
    return null;
}

async function handlePush(request: Request, env: Env, user: AuthUser, cors: Record<string, string>): Promise<Response> {
    let body: any;
    try { body = await request.json(); } catch { return json({ error: 'BAD_REQUEST' }, 400, cors); }
    const req = parsePushRequest(body);
    if (!req) return json({ error: 'BAD_REQUEST' }, 400, cors);

    // data فقط (من غير notification) عشان الـ Service على الفون هو اللي يجدول المنبهات
    const payload = JSON.stringify(req.kind === 'set' ? req.alarms : req.keys);
    if (new TextEncoder().encode(payload).length > MAX_PUSH_PAYLOAD) return json({ error: 'PAYLOAD_TOO_LARGE' }, 413, cors);
    const data = { type: req.kind === 'set' ? 'sakeena_set' : 'sakeena_cancel', payload };

    const accessToken = await googleAccessToken(env);
    if (!accessToken) return json({ error: 'PUSH_NOT_CONFIGURED' }, 503, cors);

    const tokens = (await listDeviceTokens(env, user.uid, accessToken)).filter((t) => t !== req.excludeToken);
    if (tokens.length === 0) return json({ sent: 0, devices: 0 }, 200, cors);

    let sent = 0;
    await Promise.all(tokens.map(async (token) => {
        const res = await fetch(`https://fcm.googleapis.com/v1/projects/${env.FIREBASE_PROJECT_ID}/messages:send`, {
            method: 'POST',
            headers: { Authorization: `Bearer ${accessToken}`, 'Content-Type': 'application/json' },
            body: JSON.stringify({ message: { token, data, android: { priority: 'HIGH' } } })
        });
        if (res.ok) { sent++; return; }
        // توكن منتهي/غير صالح: نمسحه
        if (res.status === 404 || res.status === 400) await deleteDeviceDoc(env, user.uid, token, accessToken);
    }));

    return json({ sent, devices: tokens.length }, 200, cors);
}

// ==================== الراوتر ====================
export default {
    async fetch(request: Request, env: Env): Promise<Response> {
        const url = new URL(request.url);
        const cors = corsFor(request.headers.get('Origin'), env);
        if (cors === null) return new Response('Forbidden', { status: 403 });

        if (request.method === 'OPTIONS') return new Response(null, { status: 204, headers: cors });
        if (url.pathname === '/health') return json({ ok: true }, 200, cors);

        const bearer = request.headers.get('Authorization')?.match(/^Bearer (.+)$/i)?.[1] ?? null;
        const token = bearer ?? (url.pathname === '/live' ? url.searchParams.get('token') : null);
        const user = await authenticate(token, env);
        if (!user) return json({ error: 'UNAUTHENTICATED' }, 401, cors);

        if (url.pathname === '/usage' && request.method === 'GET') {
            const limit = limitFor('ai', env);
            const unlimited = isUnlimited(user, env);
            const used = unlimited ? 0 : await readUsage(env, 'ai', user.uid);
            return json({ used, limit, unlimited }, 200, cors);
        }
        if (url.pathname === '/ai' && request.method === 'POST') return handleAi(request, env, user, cors);
        if (url.pathname === '/tts' && request.method === 'POST') return handleTts(request, env, user, cors);
        if (url.pathname === '/live' && request.method === 'GET') return handleLive(request, env, user, cors);
        if (url.pathname === '/push' && request.method === 'POST') return handlePush(request, env, user, cors);

        return json({ error: 'NOT_FOUND' }, 404, cors);
    }
};