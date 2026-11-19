import { Component, inject, effect } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { PlannerUser } from '../../Services/planner-user.service';
import { AuthService } from '../../Services/auth.service'; // تأكدي من مسار الملف عندك
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-cover-page',
  imports: [FormsModule],
  templateUrl: './cover-page.html',
  styleUrl: './cover-page.css',
})
export class CoverPage {
  private userService = inject(PlannerUser);
  private route = inject(Router);
  authService = inject(AuthService);

  currentDateText: string = '';
  username: string = '';
  intention: string = '';

  constructor() {
    // يملأ الاسم تلقائياً بمجرد تسجيل الدخول بـ Google أو Apple
    effect(() => {
      const user = this.authService.currentUser();
      if (user && !this.username) {
        this.username = user.displayName;
      }
    });
  }

  ngOnInit(): void {
    this.formatCurrentDate();
  }

  formatCurrentDate(): void {
    const today = new Date();
    const hijriDate = new Intl.DateTimeFormat('ar-SA-u-ca-islamic-umalqura', {
      year: 'numeric'
    }).format(today);

    const gregorianYear = new Intl.DateTimeFormat('ar-EG', {
      year: 'numeric'
    }).format(today);

    this.currentDateText = `${hijriDate}  | ${gregorianYear} م`;
  }

  async signInWithGoogle() {
    await this.authService.loginWithGoogle();
  }

  async signInWithApple() {
    await this.authService.loginWithApple();
  }

  openPlanner() {
    if (!this.username.trim()) return;

    this.userService.saveUserData(this.username, this.intention);
    localStorage.removeItem('sakeena_welcome_shown');
    this.route.navigate(['/goals']);
  }
}