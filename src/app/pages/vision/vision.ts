import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { VisionItem } from '../../Models/vision-interface';
import { PlannerCloudService } from '../../Services/planner-cloud.service';

@Component({
  selector: 'app-vision',
  standalone: true,
  imports: [FormsModule],
  templateUrl: './vision.html',
  styleUrl: './vision.css',
})
export class Vision {
  private cloudService = inject(PlannerCloudService);

  categories: string[] = [
    'جانب الروح والعبادة',
    'التعلم والمهارات',
    'الصحة واللياقة',
    'البيت والعائلة',
    'أهداف شخصية ومالية'
  ];

  // ربط لوحة الرؤية لحظياً بين LocalStorage و Cloud Firestore
  private visionSync = this.cloudService.createSyncedState<VisionItem[]>({
    cloudPath: signal('planner/visionBoard'),
    localStorageKey: signal('sakeena_vision_board'),
    defaultValue: () => []
  });

  // Getter يعيد قراءة الـ Signal عشان vision.html يشتغل بدون أي تعديل
  get visionItems(): VisionItem[] {
    return this.visionSync.data();
  }

  tempImage: string | null = null;
  selectedCategory: string = this.categories[0];
  targetNote: string = '';
  isModalOpen: boolean = false;

  // ضغط وتصغير الصورة تلقائياً لتقليل حجم الـ Base64 وحماية الـ LocalStorage و Firestore
  onFileSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    if (input.files && input.files[0]) {
      const file = input.files[0];
      const reader = new FileReader();

      reader.onload = (e: any) => {
        const img = new Image();
        img.onload = () => {
          const canvas = document.createElement('canvas');
          const maxDim = 600;
          let width = img.width;
          let height = img.height;

          if (width > height && width > maxDim) {
            height = (height * maxDim) / width;
            width = maxDim;
          } else if (height > maxDim) {
            width = (width * maxDim) / height;
            height = maxDim;
          }

          canvas.width = width;
          canvas.height = height;
          const ctx = canvas.getContext('2d');
          ctx?.drawImage(img, 0, 0, width, height);

          this.tempImage = canvas.toDataURL('image/jpeg', 0.6);
          this.isModalOpen = true;
          input.value = '';
        };
        img.src = e.target.result;
      };

      reader.readAsDataURL(file);
    }
  }

  saveVisionItem(): void {
    if (!this.tempImage) return;

    const newItem: VisionItem = {
      id: Date.now(),
      imageUrl: this.tempImage,
      category: this.selectedCategory,
      note: this.targetNote.trim()
    };

    // 1. إضافة العنصر وتحديث السحابة و LocalStorage لحظياً
    this.visionSync.data.update(items => [newItem, ...items]);
    this.visionSync.save();

    // 2. إغلاق المودال وتصفير الحقول فوراً
    this.closeModal();
  }

  deleteItem(id: number): void {
    this.visionSync.data.update(items => items.filter(item => item.id !== id));
    this.visionSync.save();
  }

  closeModal(): void {
    this.isModalOpen = false;
    this.tempImage = null;
    this.targetNote = '';
    this.selectedCategory = this.categories[0];
  }
}