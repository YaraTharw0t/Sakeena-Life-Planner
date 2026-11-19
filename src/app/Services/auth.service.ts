import { Injectable, inject, signal, computed } from '@angular/core';
import {
    Auth,
    GoogleAuthProvider,
    OAuthProvider,
    signInWithPopup,
    signOut,
    user,
    User
} from '@angular/fire/auth';
import { Firestore, doc, setDoc, getDoc } from '@angular/fire/firestore';
import { toSignal } from '@angular/core/rxjs-interop';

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
            const provider = new GoogleAuthProvider();
            const credential = await signInWithPopup(this.auth, provider);
            await this.syncUserProfile(credential.user);
        } finally {
            this.isLoading.set(false);
        }
    }

    async loginWithApple(): Promise<void> {
        this.isLoading.set(true);
        try {
            const provider = new OAuthProvider('apple.com');
            provider.addScope('email');
            provider.addScope('name');
            const credential = await signInWithPopup(this.auth, provider);
            await this.syncUserProfile(credential.user);
        } finally {
            this.isLoading.set(false);
        }
    }

    async logout(): Promise<void> {
        await signOut(this.auth);
    }

    // إنشاء أو تحديث بروفايل المستخدمة في Firestore تحت users/{uid}
    private async syncUserProfile(fbUser: User): Promise<void> {
        const userRef = doc(this.firestore, `users/${fbUser.uid}`);
        const snapshot = await getDoc(userRef);

        const userData: PlannerUser = {
            uid: fbUser.uid,
            displayName: fbUser.displayName || 'مستخدمة سكينة',
            email: fbUser.email || '',
            photoURL: fbUser.photoURL,
            ...(snapshot.exists() ? {} : { createdAt: new Date().toISOString() })
        };

        await setDoc(userRef, userData, { merge: true });
    }
}