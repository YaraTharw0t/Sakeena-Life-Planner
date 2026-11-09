import { Injectable, signal } from '@angular/core';

@Injectable({
  providedIn: 'root',
})
export class PlannerUser {
  private initialName = localStorage.getItem('sakeena_user_name') || '';
  private initialIntention = localStorage.getItem('sakeena_user_intention') || '';


  // Signals لتحديث البيانات لحظياً في كل الـ components
  userName = signal<string>(this.initialName);
  userIntention = signal<string>(this.initialIntention);
  saveUserData(name: string, intention: string) {
    const trimmedName = name.trim();
    // tirm  حذف  المسافات من البداية والنهايه
    const trimmedIntention = intention.trim();

    this.userName.set(trimmedName);
    this.userIntention.set(trimmedIntention);

    localStorage.setItem('sakeena_user_name', trimmedName);
    localStorage.setItem('sakeena_user_intention', trimmedIntention);
  }
}
