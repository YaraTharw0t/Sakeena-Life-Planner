export interface ReminderAlert {
    taskId: string;
    title: string;
    time: string;          // الوقت اللي رن فيه المنبه فعلاً
    originalTime: string;  // الميعاد اللي كنتي حاطاه للمهمة
    persistent: boolean;
}

export interface SnoozedAlert {
    taskId: string;
    title: string;
    until: number;   // وقت رجوع التنبيه (ms)
}

export interface FireState {
    nextAt: number;   // أقرب وقت للتنبيه (ms)
    done: boolean;    // خلاص ما نكررش
}