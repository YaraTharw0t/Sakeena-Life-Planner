import { Injectable, inject, signal, effect, Signal, WritableSignal } from '@angular/core';
import {
    Firestore,
    doc,
    setDoc,
    getDoc,
    onSnapshot,
    Unsubscribe
} from '@angular/fire/firestore';
import { AuthService } from './auth.service';

export interface SyncedStateOptions<T> {
    /** المسار النسبي تحت users/{uid} (مثلاً: 'planner/yearlyGoals' أو 'habits/2026-11') */
    cloudPath: Signal<string>;
    /** مفتاح الـ localStorage المقابل (مثلاً: 'sakina_goals' أو 'monthly_planner_2026-11') */
    localStorageKey: Signal<string>;
    /** القيمة الافتراضية في حال عدم وجود بيانات */
    defaultValue: () => T;
    /** دالة اختيارية لتحويل/نقل البيانات القديمة من localStorage قبل رفعها للسحابة */
    legacyMigrator?: () => T | null;
}

@Injectable({
    providedIn: 'root',
})
export class PlannerCloudService {
    private firestore = inject(Firestore);
    private authService = inject(AuthService);

    /**
     * تنشئ Signal متزامنة لحظياً بين LocalStorage و Cloud Firestore
     * مع دعم Offline-first والـ Auto-Migration التلقائي عند أول تسجيل دخول
     */
    createSyncedState<T>(options: SyncedStateOptions<T>): {
        data: WritableSignal<T>;
        save: (newValue?: T) => Promise<void>;
    } {
        const initialLocal = this.readLocal<T>(options.localStorageKey(), options.defaultValue);
        const dataSignal = signal<T>(initialLocal);

        let unsubscribe: Unsubscribe | null = null;
        let isSyncingFromCloud = false;

        const writeCloud = async (uid: string, path: string, value: T) => {
            try {
                const ref = doc(this.firestore, `users/${uid}/${path}`);
                await setDoc(
                    ref,
                    {
                        payload: value,
                        updatedAt: new Date().toISOString(),
                    },
                    { merge: true }
                );
            } catch (err) {
                console.error(`خطأ أثناء الحفظ السحابي في ${path}:`, err);
            }
        };

        // مراقبة تغير المسار (مثل تغير الشهر) أو حالة تسجيل الدخول
        effect(() => {
            const path = options.cloudPath();
            const localKey = options.localStorageKey();
            const user = this.authService.currentUser();

            if (unsubscribe) {
                unsubscribe();
                unsubscribe = null;
            }

            // 1. قراءة فورية من LocalStorage (أو من الـ legacyMigrator لو أول مرة)
            let localData = this.readLocal<T>(localKey, options.defaultValue);
            const hasLocalKey = localStorage.getItem(localKey) !== null;

            if (!hasLocalKey && options.legacyMigrator) {
                const migrated = options.legacyMigrator();
                if (migrated !== null) {
                    localData = migrated;
                    localStorage.setItem(localKey, JSON.stringify(localData));
                }
            }

            dataSignal.set(localData);

            // 2. إذا لم تكن مسجلة دخول، نكتفي بالـ LocalStorage
            if (!user || !path) return;

            const docRef = doc(this.firestore, `users/${user.uid}/${path}`);

            // 3. الاستماع اللحظي + Auto-Migration للسحابة إذا كانت فارغة
            unsubscribe = onSnapshot(
                docRef,
                async (snapshot) => {
                    isSyncingFromCloud = true;
                    try {
                        if (snapshot.exists() && snapshot.data()?.['payload'] !== undefined) {
                            const cloudPayload = snapshot.data()['payload'] as T;
                            dataSignal.set(cloudPayload);
                            localStorage.setItem(localKey, JSON.stringify(cloudPayload));
                        } else {
                            // السحابة فاضية لهذا المسار -> ارفع البيانات المحلية الحالية تلقائياً (Auto-Migration)
                            const currentLocal = dataSignal();
                            await writeCloud(user.uid, path, currentLocal);
                        }
                    } finally {
                        setTimeout(() => {
                            isSyncingFromCloud = false;
                        }, 0);
                    }
                },
                (error) => {
                    console.error(`خطأ في المزامنة اللحظية (${path}):`, error);
                }
            );
        }, { allowSignalWrites: true });

        // دالة الحفظ اليدوية أو التلقائية عند أي تعديل من المستخدمة
        const save = async (newValue?: T): Promise<void> => {
            const valueToSave = newValue !== undefined ? newValue : dataSignal();
            if (newValue !== undefined) {
                dataSignal.set(newValue);
            }

            const localKey = options.localStorageKey();
            localStorage.setItem(localKey, JSON.stringify(valueToSave));

            if (isSyncingFromCloud) return;

            const user = this.authService.currentUser();
            const path = options.cloudPath();
            if (user && path) {
                await writeCloud(user.uid, path, valueToSave);
            }
        };

        return { data: dataSignal, save };
    }

    private readLocal<T>(key: string, fallback: () => T): T {
        if (!key) return fallback();
        const raw = localStorage.getItem(key);
        if (!raw) return fallback();
        try {
            return JSON.parse(raw) as T;
        } catch {
            return fallback();
        }
    }
}