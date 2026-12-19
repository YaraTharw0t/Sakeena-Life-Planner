// تحدي إيقاف المنبه الملح:
// none = زرار تمام عادي، scan = التحدي شغال (الاسم قديم، والتحديات الفعلية في alarm.challenges)
export type AlarmChallenge = 'none' | 'scan';

// نوع التحدي الواحد: مسح كود / مسألة حساب / كتابة عبارة / لعبة التتابع
export type ConfirmChallengeType = 'scan' | 'math' | 'typing' | 'sequence';

export const CONFIRM_CHALLENGE_LABELS: Record<ConfirmChallengeType, string> = {
    scan: '🔑 امسحي كود',
    math: '🧮 حلي مسألة حساب',
    typing: '⌨️ اكتبي عبارة',
    sequence: '🧩 لعبة التتابع'
};

export const CONFIRM_CHALLENGE_TYPES = Object.keys(CONFIRM_CHALLENGE_LABELS) as ConfirmChallengeType[];

// أقصى عدد تحديات للمنبه الواحد (كل تحدي بعد 10 دقايق من اللي قبله)
export const MAX_CHALLENGES = 10;

// الفاصل بين التحدي والتحدي اللي بعده
export const CONFIRM_AFTER_MS = 10 * 60_000;

// بينضف قايمة التحديات اللي جاية من التخزين (أنواع غلط أو أكتر من الحد بتتشال)
export function normalizeChallenges(raw: unknown): ConfirmChallengeType[] {
    if (!Array.isArray(raw)) return [];
    return raw
        .filter((t): t is ConfirmChallengeType => (CONFIRM_CHALLENGE_TYPES as string[]).includes(t as string))
        .slice(0, MAX_CHALLENGES);
}

// قايمة تحديات المنبه بالترتيب. بتدعم المنبهات القديمة:
// challenge = 'scan' من غير challenges معناها تحدي واحد (مسح كود)، + التأكيدات القديمة لو موجودة
export function challengesOf(alarm: {
    challenge?: AlarmChallenge;
    challenges?: unknown;
    confirmations?: unknown;
} | null | undefined): ConfirmChallengeType[] {
    if (!alarm) return [];
    const list = normalizeChallenges(alarm.challenges);
    if (list.length > 0) return list;
    if (alarm.challenge === 'scan') return normalizeChallenges(['scan', ...normalizeChallenges(alarm.confirmations)]);
    return [];
}