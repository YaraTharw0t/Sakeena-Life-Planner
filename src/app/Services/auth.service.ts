import { Injectable, Injector, inject, signal, computed, runInInjectionContext } from '@angular/core';
import {
    Auth,
    GoogleAuthProvider,
    OAuthProvider,
    signInWithPopup,
    signInWithCredential,
    signOut,
    user,
    User
} from '@angular/fire/auth';
import { Firestore, doc, setDoc, getDoc } from '@angular/fire/firestore';
import { toSignal } from '@angular/core/rxjs-interop';
import { Capacitor } from '@capacitor/core';
import { FirebaseAuthentication } from '@capacitor-firebase/authentication';

export interface PlannerUser {
    uid: string;
    displayName: string;
    email: string;
    photoURL: string | null;
    createdAt?: string;
}

@Injectable({
    providedIn: 'root'
})
export class AuthService {
    private auth = inject(Auth);
    private firestore = inject(Firestore);
    private injector = inject(Injector);

    // true لما التطبيق شغال كتطبيق موبايل (Capacitor)
    readonly isNative = Capacitor.isNativePlatform();

    // مراقبة حالة المستخدم لحظياً من Firebase وتحويلها لـ Signal
    private firebaseUser = toSignal(user(this.auth), { initialValue: null });

    // Signal مخصصة لبيانات المستخدمة في التطبيق
    currentUser = computed<PlannerUser | null>(() => {
        const fbUser = this.firebaseUser();
        if (!fbUser) return null;
        return {
            uid: fbUser.uid,
            displayName: fbUser.displayName || 'مستخدمة سكينة',
            email: fbUser.email || '',
            photoURL: fbUser.photoURL
        };
    });

    isLoggedIn = computed(() => this.currentUser() !== null);
    isLoading = signal<boolean>(false);

    async loginWithGoogle(): Promise<void> {
        this.isLoading.set(true);
        try {
            let fbUser: User;

            if (this.isNative) {
                // على الموبايل: نافذة جوجل الأصلية، وبعدين ندخل بالـ idToken في Firebase Web SDK
                const result = await FirebaseAuthentication.signInWithGoogle();
                const idToken = result.credential?.idToken;
                if (!idToken) {
                    throw new Error('لم يتم الحصول على بيانات الدخول من جوجل');
                }
                const credential = GoogleAuthProvider.credential(idToken);
                const cred = await runInInjectionContext(this.injector, () =>
                    signInWithCredential(this.auth, credential)
                );
                fbUser = cred.user;
            } else {
                // على الويب: popup زي الأول
                const provider = new GoogleAuthProvider();
                provider.setCustomParameters({ prompt: 'select_account' });
                const cred = await runInInjectionContext(this.injector, () =>
                    signInWithPopup(this.auth, provider)
                );
                fbUser = cred.user;
            }

            await this.syncUserProfile(fbUser);
        } finally {
            this.isLoading.set(false);
        }
    }

    async loginWithApple(): Promise<void> {
        if (this.isNative) {
            throw new Error('تسجيل الدخول بـ Apple غير متاح على التطبيق حالياً');
        }
        this.isLoading.set(true);
        try {
            const provider = new OAuthProvider('apple.com');
            provider.addScope('email');
            provider.addScope('name');
            const credential = await runInInjectionContext(this.injector, () =>
                signInWithPopup(this.auth, provider)
            );
            await this.syncUserProfile(credential.user);
        } finally {
            this.isLoading.set(false);
        }
    }

    // Firebase ID token بتاع المستخدمة الحالية (بيتبعت للـ Worker). null لو مش مسجّلة دخول
    async getIdToken(): Promise<string | null> {
        const fbUser = this.auth.currentUser;
        if (!fbUser) return null;
        try {
            return await fbUser.getIdToken();
        } catch {
            return null;
        }
    }

    async logout(): Promise<void> {
        await runInInjectionContext(this.injector, () => signOut(this.auth));

        if (this.isNative) {
            try { await FirebaseAuthentication.signOut(); } catch { /* مش مشكلة */ }
        }

        // مسح بيانات سكينة من المتصفح
        Object.keys(localStorage)
            .filter(key => /^(sakeena_|sakina_|monthly_planner_|events_)/.test(key))
            .forEach(key => localStorage.removeItem(key));

        // إعادة تحميل الموقع عشان البيانات تتمسح من الشاشة كمان
        window.location.assign('/');
    }

    // إنشاء أو تحديث بروفايل المستخدمة في Firestore تحت users/{uid}
    // كل نداء لـ Firebase جوه runInInjectionContext عشان يختفي تحذير "outside injection context"
    private async syncUserProfile(fbUser: User): Promise<void> {
        const userRef = runInInjectionContext(this.injector, () =>
            doc(this.firestore, `users/${fbUser.uid}`)
        );
        const snapshot = await runInInjectionContext(this.injector, () => getDoc(userRef));

        const userData: PlannerUser = {
            uid: fbUser.uid,
            displayName: fbUser.displayName || 'مستخدمة سكينة',
            email: fbUser.email || '',
            photoURL: fbUser.photoURL,
            ...(snapshot.exists() ? {} : { createdAt: new Date().toISOString() })
        };

        await runInInjectionContext(this.injector, () => setDoc(userRef, userData, { merge: true }));
    }
}