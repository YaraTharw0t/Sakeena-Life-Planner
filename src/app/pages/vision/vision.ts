import { Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { VisionItem } from '../../Models/vision-interface';

@Component({
  selector: 'app-vision',
  standalone: true,
  imports: [FormsModule],
  templateUrl: './vision.html',
  styleUrl: './vision.css',
})
export class Vision implements OnInit {
  categories: string[] = [
    'جانب الروح والعبادة',
    'التعلم والمهارات',
    'الصحة واللياقة',
    'البيت والعائلة',
    'أهداف شخصية ومالية'
  ];

  visionItems: VisionItem[] = [];
  tempImage: string | null = null;
  selectedCategory: string = this.categories[0];
  targetNote: string = '';
  isModalOpen: boolean = false;

  ngOnInit(): void {
    this.loadVisionItems();
  }

  // ضغط وتصغير الصورة تلقائياً لتقليل حجم الـ Base64 وحماية الـ LocalStorage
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

          // جودة 0.6 تعطي صورة خفيفة جداً بدقة ممتازة للكارت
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

    // 1. إضافة العنصر في الواجهة
    this.visionItems.unshift(newItem);

    // 2. إغلاق المودال وتصفير الحقول فوراً
    this.closeModal();

    // 3. الحفظ في الـ LocalStorage داخل Try/Catch لمنع تعليق التطبيق
    this.saveToLocalStorage();
  }

  deleteItem(id: number): void {
    this.visionItems = this.visionItems.filter(item => item.id !== id);
    this.saveToLocalStorage();
  }

  closeModal(): void {
    this.isModalOpen = false;
    this.tempImage = null;
    this.targetNote = '';
    this.selectedCategory = this.categories[0];
  }

  private saveToLocalStorage(): void {
    try {
      localStorage.setItem('sakeena_vision_board', JSON.stringify(this.visionItems));
    } catch (error) {
      console.warn('تجاوزت سعة التخزين المحلي، تم الإبقاء على الكارت في العرض الحالي فقط:', error);
    }
  }

  private loadVisionItems(): void {
    try {
      const saved = localStorage.getItem('sakeena_vision_board');
      if (saved) {
        this.visionItems = JSON.parse(saved);
      }
    } catch (err) {
      console.error('فشل قراءة بيانات اللوحة من التخزين المحلي:', err);
    }
  }
}