// رسالة من رسائل تذكير الحركة (بتتبدّل كل مرة)
export interface MovementMessage {
    id: string;
    icon: string;
    title: string;    // العنوان القصير
    text: string;     // الجملة اللي بتظهر في التنبيه
}

// التنبيه الظاهر حالياً على الشاشة
export interface MovementAlert {
    message: MovementMessage;
    minutes: number;   // بقالك قد إيه شغالة من غير استراحة
    at: number;        // وقت ظهور التنبيه (ms)
}

// إشعار الفون المجدول (بيرن والشاشة مقفولة طول ما التايمر شغال)
export interface MovementNativeAlarm {
    at: number;
    message: MovementMessage;
}

export const MOVEMENT_WORK_MINUTES = 45;     // كل كام دقيقة شغل متواصل نذكّرها
export const MOVEMENT_SNOOZE_MINUTES = 10;   // مدة "بعد 10 دقايق"

// ممكن نضيف رسائل جديدة هنا بسهولة
export const MOVEMENT_MESSAGES: MovementMessage[] = [
    { id: 'water', icon: '💧', title: 'اشربي مية', text: 'اشربي كوباية مية، جسمك محتاجها' },
    { id: 'move', icon: '🚶‍♀️', title: 'قومي اتحركي', text: 'قومي اتحركي وفرّدي جسمك شوية' },
    { id: 'quran', icon: '📖', title: 'ورد القرآن', text: 'خدي استراحة واقري وردك من القرآن' },
    { id: 'tasbih', icon: '📿', title: 'تسبيح', text: 'اقعدي سبّحي شوية وريّحي دماغك' },
    { id: 'salawat', icon: '🤍', title: 'صلاة على النبي', text: 'صلّي على النبي ﷺ' }
];