import { Injectable, computed, effect, inject, signal } from '@angular/core';
import { Firestore, doc, getDoc, setDoc } from '@angular/fire/firestore';
import { AuthService } from './auth.service';
import { PlannerUser } from './planner-user.service';
import { Gender } from '../Models/user-profile';

@Injectable({ providedIn: 'root' })
export class UserProfileService {
    private auth = inject(AuthService);
    private plannerUser = inject(PlannerUser);
    private firestore = inject(Firestore);

    private readonly GENDER_KEY = 'sakeena_gender';
    private readonly BIRTH_KEY = 'sakeena_birthdate';
    private readonly DONE_KEY = 'sakeena_profile_done';

    // الجنس وتاريخ الميلاد: نسخة سريعة في المتصفح + النسخة الأصلية في Firestore
    gender = signal<Gender>(this.loadGender());
    birthDate = signal<string | null>(this.readLocal(this.BIRTH_KEY));
    profileCompleted = signal<boolean>(this.readLocal(this.DONE_KEY) === '1');

    // بيبقى true بعد ما نقرا بيانات الحساب من Firestore (عشان ما نظهرش شاشة الإعداد بالغلط)
    profileLoaded = signal<boolean>(false);

    isMale = computed(() => this.gender() === 'male');

    // شاشة أول دخول: مسجلة دخول + قرينا بياناتها + لسه ما كملتش الإعداد
    // فتح الشاشة يدويًا لتعديل الجنس وتاريخ الميلاد
    editing = signal<boolean>(false);
    openEditor(): void { this.editing.set(true); }
    closeEditor(): void { this.editing.set(false); }

    needsSetup = computed(() => this.auth.isLoggedIn() && this.profileLoaded() && !this.profileCompleted());

    // اسم المساعد: سكينة للبنات وسكين للرجالة (وهو نفسه نداء التفعيل)
    assistantName = computed(() => (this.isMale() ? 'سكين' : 'سكينة'));

    // الاسم الأول: اللي اتكتب في صفحة الغلاف أولًا، وبعده اسم حساب Google
    firstName = computed(() => {
        const candidates = [this.plannerUser.userName(), this.auth.currentUser()?.displayName];
        const full = candidates.map(n => n?.trim()).find(n => !!n && n !== 'مستخدمة سكينة');
        return full ? full.split(/\s+/)[0] : null;
    });

    // الاسم المستخدم في الكلام: "يارا" أو لقب لطيف لو مفيش اسم
    name = computed(() => this.firstName() ?? (this.isMale() ? 'غالي' : 'حبيبتي'));
    vocative = computed(() => `يا ${this.name()}`);

    // الأصوات حسب الجنس
    elevenVoiceId = computed(() => (this.isMale() ? 'pNInz6obpgDQGcFmaJgB' : 'EXAVITQu4vr4xnSDxMaL'));
    geminiVoiceName = computed(() => (this.isMale() ? 'Puck' : 'Aoede'));
    browserPitch = computed(() => (this.isMale() ? 0.65 : 1));

    constructor() {
        // أول ما المستخدم يسجل دخول نجيب جنسه وتاريخ ميلاده من حسابه
        effect(() => {
            const user = this.auth.currentUser();
            if (user) {
                void this.loadFromCloud(user.uid);
            } else {
                this.profileLoaded.set(false);
            }
        });
    }

    // يختار صيغة المؤنث أو المذكر
    g(female: string, male: string): string {
        return this.isMale() ? male : female;
    }

    // تغيير الجنس من زرار 👩/👨 (بيتحفظ في الحساب كمان)
    setGender(value: Gender): void {
        this.applyGender(value);
        void this.saveCloud({ gender: value });
    }

    // حفظ بيانات شاشة أول دخول
    async saveProfile(gender: Gender, birthDate: string | null): Promise<void> {
        this.applyGender(gender);
        this.birthDate.set(birthDate);
        this.profileCompleted.set(true);
        this.writeLocal(this.BIRTH_KEY, birthDate);
        this.writeLocal(this.DONE_KEY, '1');
        // نقفل الشاشة فورًا، والحفظ في السحابة بيكمل في الخلفية (مش بنستناه عشان ما يعلقش)
        this.editing.set(false);
        void this.saveCloud({ gender, birthDate, profileCompleted: true });
    }

    private applyGender(value: Gender): void {
        this.gender.set(value);
        this.writeLocal(this.GENDER_KEY, value);
    }

    private async loadFromCloud(uid: string): Promise<void> {
        try {
            const snapshot = await getDoc(doc(this.firestore, `users/${uid}`));
            const data = snapshot.exists() ? snapshot.data() : {};

            const cloudGender = data['gender'];
            if (cloudGender === 'male' || cloudGender === 'female') this.applyGender(cloudGender);

            const cloudBirth = typeof data['birthDate'] === 'string' && data['birthDate'] ? data['birthDate'] : null;
            this.birthDate.set(cloudBirth);
            this.writeLocal(this.BIRTH_KEY, cloudBirth);

            const done = data['profileCompleted'] === true;
            this.profileCompleted.set(done);
            this.writeLocal(this.DONE_KEY, done ? '1' : null);

            this.profileLoaded.set(true);
        } catch (error) {
            console.error('خطأ أثناء جلب الملف الشخصي من Firestore:', error);
        }
    }

    private async saveCloud(fields: Record<string, unknown>): Promise<void> {
        const user = this.auth.currentUser();
        if (!user) return;
        try {
            await setDoc(
                doc(this.firestore, `users/${user.uid}`),
                { ...fields, updatedAt: new Date().toISOString() },
                { merge: true }
            );
        } catch (error) {
            console.error('خطأ أثناء حفظ الملف الشخصي في Firestore:', error);
        }
    }

    private loadGender(): Gender {
        return this.readLocal(this.GENDER_KEY) === 'male' ? 'male' : 'female';
    }

    private readLocal(key: string): string | null {
        try {
            return localStorage.getItem(key);
        } catch {
            return null;
        }
    }

    private writeLocal(key: string, value: string | null): void {
        try {
            if (value === null) localStorage.removeItem(key);
            else localStorage.setItem(key, value);
        } catch { /* مش مشكلة */ }
    }
}