import { EnvironmentInjector, Injectable, effect, inject, runInInjectionContext } from '@angular/core';
import { Firestore, doc, setDoc } from '@angular/fire/firestore';
import { Capacitor } from '@capacitor/core';
import { PushNotifications } from '@capacitor/push-notifications';
import { AuthService } from './auth.service';
import { DevicePlatform, DeviceToken } from '../Models/device-token';

/**
 * يسجّل توكن الـ FCM الخاص بالجهاز (Android/iOS) في Firestore
 * عشان الـ Worker يقدر يبعت push للجهاز حتى لو التطبيق مقفول.
 * لا يعمل على الويب (اللاب توب).
 */
@Injectable({ providedIn: 'root' })
export class PushTokenService {
    private firestore = inject(Firestore);
    private auth = inject(AuthService);
    private injector = inject(EnvironmentInjector);

    private currentToken: string | null = null;
    private listenersReady = false;
    private lastSavedKey = '';

    constructor() {
        if (!Capacitor.isNativePlatform()) return;

        effect(() => {
            const user = this.auth.currentUser();
            if (!user) return;
            void this.init(user.uid);
        });
    }

    private async init(uid: string): Promise<void> {
        try {
            if (!this.listenersReady) {
                this.listenersReady = true;

                await PushNotifications.addListener('registration', (t) => {
                    this.currentToken = t.value;
                    const u = this.auth.currentUser();
                    if (u) void this.save(u.uid, t.value);
                });

                await PushNotifications.addListener('registrationError', (e) => {
                    console.error('فشل تسجيل الـ push token:', e);
                });
            }

            const perm = await PushNotifications.requestPermissions();
            if (perm.receive !== 'granted') {
                console.warn('إذن الإشعارات غير ممنوح، لن يتم تسجيل الـ push token');
                return;
            }

            // لو التوكن عندنا بالفعل نحفظه للحساب الحالي، وإلا نطلبه
            if (this.currentToken) {
                await this.save(uid, this.currentToken);
            } else {
                await PushNotifications.register();
            }
        } catch (err) {
            console.error('خطأ في تهيئة الـ push:', err);
        }
    }

    private async save(uid: string, token: string): Promise<void> {
        const key = `${uid}:${token}`;
        if (key === this.lastSavedKey) return;

        const platform = Capacitor.getPlatform() as DevicePlatform;
        const payload: DeviceToken = {
            token,
            platform,
            updatedAt: new Date().toISOString(),
        };

        try {
            await runInInjectionContext(this.injector, () =>
                setDoc(doc(this.firestore, `users/${uid}/devices/${token}`), payload, { merge: true })
            );
            this.lastSavedKey = key;
        } catch (err) {
            console.error('خطأ حفظ الـ push token في Firestore:', err);
        }
    }
}