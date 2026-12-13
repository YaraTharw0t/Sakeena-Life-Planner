import { Component, computed, effect, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { UserProfileService } from '../../Services/user-profile.service';
import { Gender } from '../../Models/user-profile';

@Component({
  selector: 'app-profile-setup',
  standalone: true,
  imports: [FormsModule],
  templateUrl: './profile-setup.html',
  styleUrl: './profile-setup.css',
})
export class ProfileSetup {
  profile = inject(UserProfileService);

  gender = signal<Gender | null>(null);
  birthDate = signal<string>('');
  saving = signal<boolean>(false);

  // وضع التعديل (من زرار ✏️) بدل شاشة أول دخول
  visible = computed(() => this.profile.needsSetup() || this.profile.editing());
  isEdit = computed(() => this.profile.editing() && !this.profile.needsSetup());

  constructor() {
    // أول ما شاشة التعديل تفتح نملا الخانات بالقيم الحالية
    effect(() => {
      if (this.profile.editing()) {
        this.gender.set(this.profile.gender());
        this.birthDate.set(this.profile.birthDate() ?? '');
      }
    });
  }

  cancel(): void {
    this.profile.closeEditor();
  }

  readonly minDate = '1920-01-01';
  readonly maxDate = this.todayIso();

  // تاريخ الميلاد اختياري، لكن لو اتكتب لازم يكون منطقي
  dateInvalid = computed(() => {
    const value = this.birthDate();
    return !!value && (value < this.minDate || value > this.maxDate);
  });

  canSave = computed(() => this.gender() !== null && !this.dateInvalid() && !this.saving());

  async save(): Promise<void> {
    const gender = this.gender();
    if (!gender || !this.canSave()) return;

    this.saving.set(true);
    try {
      await this.profile.saveProfile(gender, this.birthDate() || null);
    } finally {
      this.saving.set(false);
    }
  }

  private todayIso(): string {
    const d = new Date();
    const month = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${d.getFullYear()}-${month}-${day}`;
  }
}