import { AiParsedResponse } from './ai-assistant';

export type AvatarState = 'idle' | 'listening' | 'thinking' | 'talking' | 'happy';

// وضعيات إضافية (صور full بس): رمشة، تحية، زعل، نوم، مفاجأة، تفكير
export type GazePose = 'lookleft' | 'lookright' | 'lookup' | 'lookdown' | 'lookupleft' | 'lookupright';
export type ExtraPose = 'blink' | 'wave' | 'sad' | 'sleep' | 'surprised' | 'think' | GazePose;
export type AvatarPose = AvatarState | ExtraPose;

export interface ChatMessage {
    id: number;
    role: 'user' | 'assistant';
    text: string;            // النص الكامل
    shown: string;           // الجزء الظاهر حالياً (تأثير الكتابة)
    viaVoice?: boolean;      // الرسالة اتقالت بالصوت
    result?: AiParsedResponse;
}