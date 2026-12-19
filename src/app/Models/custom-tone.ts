// واجهة الـ plugin النيتف (CustomTonePlugin.java) اللي بيحفظ نغمة المنبه المرفوعة
export interface CustomTonePlugin {
    save(options: { base64: string; name: string; mime: string }): Promise<{ channelId: string }>;
    remove(): Promise<void>;
    // النغمة المختارة وهل في كود صحيان، عشان منبهات الـ push تتجدول بنفس الإعدادات
    setPushConfig(options: { tone: string; hasWakeCode: boolean }): Promise<void>;
}