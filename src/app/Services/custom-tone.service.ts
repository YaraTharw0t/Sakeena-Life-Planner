import { Injectable, signal } from '@angular/core';
import { Capacitor, registerPlugin } from '@capacitor/core';
import { CustomTonePlugin } from '../Models/custom-tone';

const CHANNEL_KEY = 'sakeena_custom_tone_channel';

/**
 * على الفون بس: بيبعت النغمة المرفوعة للـ plugin النيتف عشان المنبه الملح يرن بيها
 * والتطبيق مقفول. على الموقع مفيش أي تأثير.
 */
@Injectable({
    providedIn: 'root'
})
export class CustomToneService {
    readonly isNative = Capacitor.isNativePlatform() && Capacitor.getPlatform() === 'android';

    private readonly plugin = this.isNative ? registerPlugin<CustomTonePlugin>('CustomTone') : null;

    // قناة الإشعارات الخاصة بالنغمة المرفوعة ('' = مفيش)
    readonly channelId = signal<string>(localStorage.getItem(CHANNEL_KEY) ?? '');

    // true لو النغمة اتسجلت في النظام
    async save(file: File): Promise<boolean> {
        if (!this.plugin) return false;
        try {
            const base64 = await this.toBase64(file);
            const result = await this.plugin.save({ base64, name: file.name, mime: file.type || 'audio/mpeg' });
            this.setChannel(result.channelId);
            return true;
        } catch (err) {
            console.warn('تعذر تسجيل النغمة في النظام:', err);
            // عشان ما نسيبش قناة قديمة بنغمة مختلفة
            await this.remove();
            return false;
        }
    }

    async remove(): Promise<void> {
        if (!this.plugin) return;
        try {
            await this.plugin.remove();
        } catch (err) {
            console.warn('تعذر مسح النغمة من النظام:', err);
        }
        this.setChannel('');
    }

    // بيبعت للنيتف النغمة المختارة وهل في كود صحيان (للمنبهات اللي بتجيلها push)
    async setPushConfig(tone: string, hasWakeCode: boolean): Promise<void> {
        if (!this.plugin) return;
        try {
            await this.plugin.setPushConfig({ tone, hasWakeCode });
        } catch (err) {
            console.warn('تعذر حفظ إعدادات الـ push:', err);
        }
    }

    private setChannel(id: string): void {
        try {
            if (id) localStorage.setItem(CHANNEL_KEY, id);
            else localStorage.removeItem(CHANNEL_KEY);
        } catch { /* مش مهم */ }
        this.channelId.set(id);
    }

    private toBase64(file: File): Promise<string> {
        return new Promise((resolve, reject) => {
            const reader = new FileReader();
            reader.onload = () => {
                const text = String(reader.result ?? '');
                resolve(text.slice(text.indexOf(',') + 1));
            };
            reader.onerror = () => reject(reader.error);
            reader.readAsDataURL(file);
        });
    }
}