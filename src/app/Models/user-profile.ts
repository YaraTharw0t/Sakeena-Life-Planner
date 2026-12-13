// نوع المستخدم: بيحدد الشخصية والصوت وصيغة الكلام
export type Gender = 'female' | 'male';

// بيانات الملف الشخصي المحفوظة في Firestore تحت users/{uid}
export interface UserProfileCloud {
    gender: Gender;
    birthDate: string | null; // بصيغة YYYY-MM-DD
    profileCompleted: boolean;
}