// طلب أمر نصي أو صوتي للـ Worker (واحد بس منهم: userText أو audio)
export interface AiProxyRequest {
    systemPrompt: string;
    userText?: string;
    audio?: { base64: string; mimeType: string };
}

// رد الـ Worker على الأمر
export interface AiProxyResponse {
    raw: string;                 // JSON اللي رجّعه الموديل (نص)
    via: 'gemini' | 'groq';
    transcript?: string;         // تفريغ الصوت لو الأمر صوتي وعدّى على Groq
}

// خطأ من الـ Worker أو من الاتصال بيه
export interface AiProxyError {
    code: 'UNAUTHENTICATED' | 'DAILY_LIMIT' | 'ALL_PROVIDERS_FAILED' | 'NETWORK' | 'BAD_REQUEST' | 'UNKNOWN';
    status: number;              // نفس معنى status في HttpClient (0 = مفيش اتصال)
    limit?: number;              // الحد اليومي لما code = DAILY_LIMIT
}