import { Injectable, inject, signal, effect, Injector, runInInjectionContext, Signal, WritableSignal } from '@angular/core';
import {
    Firestore,
    doc,
    setDoc,
    onSnapshot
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
    private injector = inject(Injector);

    /**
     * تنشئ Signal متزامنة بين LocalStorage و Cloud Firestore
     * ومبتكتبش في السحابة قبل ما تعرف اللي فيها
     */
    createSyncedState<T>(options: SyncedStateOptions<T>): {
        data: WritableSignal<T>;
        save: (newValue?: T) => Promise<void>;
    } {
        const initialLocal = this.readLocal<T>(options.localStorageKey(), options.defaultValue);
        const dataSignal = signal<T>(initialLocal);

        // المسار اللي بياناته وصلت من السيرفر
        let readyPath: string | null = null;

        const writeCloud = async (fullPath: string, value: T) => {
            try {
                await setDoc(
                    doc(this.firestore, fullPath),
                    // من غير merge: عشان الحاجة اللي بتتمسح تتمسح من السحابة كمان
                    { payload: value, updatedAt: new Date().toISOString() }
                );
            } catch (err) {
                console.error(`خطأ أثناء الحفظ السحابي في ${fullPath}:`, err);
            }
        };

        // مراقبة تغير المسار (مثل تغير الشهر) أو حالة تسجيل الدخول
        effect((onCleanup) => {
            const path = options.cloudPath();
            const localKey = options.localStorageKey();
            const user = this.authService.currentUser();
            readyPath = null;

            // 1. قراءة فورية من LocalStorage (أو من الـ legacyMigrator لو أول مرة)
            let localData = this.readLocal<T>(localKey, options.defaultValue);

            if (localStorage.getItem(localKey) === null && options.legacyMigrator) {
                const migrated = options.legacyMigrator();
                if (migrated !== null) {
                    localData = migrated;
                    localStorage.setItem(localKey, JSON.stringify(localData));
                }
            }

            dataSignal.set(localData);

            // 2. لو مش مسجلة دخول، نكتفي بالـ LocalStorage
            if (!user || !path) return;

            const fullPath = `users/${user.uid}/${path}`;

            // 3. الاستماع اللحظي
            const unsubscribe = runInInjectionContext(this.injector, () => onSnapshot(
                doc(this.firestore, fullPath),
                { includeMetadataChanges: true },
                (snapshot) => {
                    const fromServer = !snapshot.metadata.fromCache;
                    const payload = snapshot.data()?.['payload'] as T | undefined;

                    if (payload !== undefined) {
                        dataSignal.set(payload);
                        localStorage.setItem(localKey, JSON.stringify(payload));
                    } else if (fromServer && readyPath !== fullPath && localStorage.getItem(localKey) !== null) {
                        // السيرفر أكد إن المسار فاضي: نرفع البيانات المحلية
                        writeCloud(fullPath, dataSignal());
                    }

                    if (fromServer) {
                        readyPath = fullPath;
                    }
                },
                (error) => {
                    console.error(`خطأ في المزامنة اللحظية (${path}):`, error);
                }
            ));
            // بيقفل الـ listener لما الشهر يتغير أو تخرجي من الصفحة
            onCleanup(() => unsubscribe());
        });

        const save = async (newValue?: T): Promise<void> => {
            const valueToSave = newValue !== undefined ? newValue : dataSignal();
            const user = this.authService.currentUser();
            const path = options.cloudPath();
            const fullPath = user && path ? `users/${user.uid}/${path}` : null;

            // منكتبش فوق السحابة قبل ما بياناتها توصل
            if (fullPath && readyPath !== fullPath) {
                console.warn('البيانات لسه بتتحمل، التعديل ما اتحفظش:', path);
                return;
            }

            if (newValue !== undefined) {
                dataSignal.set(newValue);
            }
            localStorage.setItem(options.localStorageKey(), JSON.stringify(valueToSave));

            if (fullPath) {
                await writeCloud(fullPath, valueToSave);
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