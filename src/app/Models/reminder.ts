import { ConfirmChallengeType } from './alarm-challenge';

export interface ReminderAlert {
    taskId: string;
    title: string;
    time: string;          // الوقت اللي رن فيه المنبه فعلاً
    originalTime: string;  // الميعاد اللي كنتي حاطاه للمهمة
    persistent: boolean;
    challenge?: boolean;   // المنبه ده مش بيقف إلا بالتحدي
    challengeType?: ConfirmChallengeType; // نوع التحدي الحالي (مسح كود / مسألة / كتابة)
    step?: number;         // 0 = التحدي الأول، 1.. = رقم التأكيد
    totalSteps?: number;   // عدد التأكيدات المطلوبة بعد التحدي الأول
}

export interface SnoozedAlert {
    taskId: string;
    title: string;
    until: number;   // وقت رجوع التنبيه (ms)
}

export interface FireState {
    nextAt: number;   // أقرب وقت للتنبيه (ms)
    done: boolean;    // خلاص ما نكررش
    step?: number;    // رقم التحدي الحالي (0 = الأول، 1.. = التأكيدات)
}