import { Injectable, signal, inject, effect, Injector, runInInjectionContext } from '@angular/core'; import { Firestore, doc, setDoc, getDoc } from '@angular/fire/firestore';
import { AuthService } from './auth.service'; // تأكدي من اسم ومسار ملف AuthService عندك

@Injectable({
  providedIn: 'root',
})
export class PlannerUser {
  private firestore = inject(Firestore);
  private authService = inject(AuthService);
  private injector = inject(Injector);

  private initialName = localStorage.getItem('sakeena_user_name') || '';
  private initialIntention = localStorage.getItem('sakeena_user_intention') || '';

  // Signals لتحديث البيانات لحظياً في كل الـ components
  userName = signal<string>(this.initialName);
  userIntention = signal<string>(this.initialIntention);

  constructor() {
    // مراقبة حالة تسجيل الدخول لجلب البيانات من Firestore تلقائياً
    effect(() => {
      const user = this.authService.currentUser();
      if (user) {
        this.loadUserFromCloud(user.uid, user.displayName);
      }
    });
  }

  private async loadUserFromCloud(uid: string, fallbackName: string): Promise<void> {
    try {
      const snapshot = await runInInjectionContext(this.injector, () =>
        getDoc(doc(this.firestore, `users/${uid}`))
      );
      if (snapshot.exists()) {
        const data = snapshot.data();
        const cloudName = data['plannerName'] || data['displayName'] || fallbackName;
        const cloudIntention = data['plannerIntention'] || '';

        if (cloudName) {
          this.userName.set(cloudName);
          localStorage.setItem('sakeena_user_name', cloudName);
        }
        if (cloudIntention) {
          this.userIntention.set(cloudIntention);
          localStorage.setItem('sakeena_user_intention', cloudIntention);
        }
      }
    } catch (error) {
      console.error('خطأ أثناء جلب بيانات المستخدمة من Firestore:', error);
    }
  }

  async saveUserData(name: string, intention: string): Promise<void> {
    const trimmedName = name.trim();
    const trimmedIntention = intention.trim();

    this.userName.set(trimmedName);
    this.userIntention.set(trimmedIntention);

    localStorage.setItem('sakeena_user_name', trimmedName);
    localStorage.setItem('sakeena_user_intention', trimmedIntention);

    // إذا كانت المستخدمة مسجلة دخول، نحفظ الاسم والنية في Firestore تحت حسابها
    const currentUser = this.authService.currentUser();
    if (currentUser) {
      try {
        const userRef = doc(this.firestore, `users/${currentUser.uid}`);
        await setDoc(
          userRef,
          {
            plannerName: trimmedName,
            plannerIntention: trimmedIntention,
            updatedAt: new Date().toISOString(),
          },
          { merge: true }
        );
      } catch (error) {
        console.error('خطأ أثناء حفظ البيانات في Firestore:', error);
      }
    }
  }
}