import { Component, inject, OnInit, signal } from '@angular/core';
import { PlannerUser } from '../../Services/planner-user.service';
import { AuthService } from '../../Services/auth.service'; // تأكدي من اسم ومسار ملف AuthService عندك
import { filter, map } from 'rxjs';
import { NavigationEnd, Router } from '@angular/router';
import { toSignal } from '@angular/core/rxjs-interop';
import { AlarmSoundSettings } from '../alarm-sound-settings/alarm-sound-settings';

@Component({
  selector: 'app-navbar',
  imports: [AlarmSoundSettings],
  templateUrl: './navbar.html',
  styleUrl: './navbar.css',
})
export class Navbar implements OnInit {
  currentDateText: string = '';

  // حالة فتح/إغلاق قائمة الموبايل المنسدلة
  isMobileMenuOpen = signal<boolean>(false);

  private userService = inject(PlannerUser);
  private route = inject(Router);
  authService = inject(AuthService);

  // قراءة الاسم من السيرفس كـ Signal
  userName = this.userService.userName;

  isCoverPage = toSignal(
    this.route.events.pipe(
      filter(event => event instanceof NavigationEnd),
      map((event: any) => event.urlAfterRedirects === '/' || event.urlAfterRedirects === '/cover')
    ),
    { initialValue: this.route.url === '/' || this.route.url === '/cover' }
  );

  ngOnInit(): void {
    this.formatCurrentDate();

    // إغلاق قائمة الموبايل تلقائياً بمجرد التنقل لأي مسار آخر
    this.route.events.pipe(
      filter(event => event instanceof NavigationEnd)
    ).subscribe(() => {
      this.isMobileMenuOpen.set(false);
    });
  }

  toggleMobileMenu(): void {
    this.isMobileMenuOpen.update(open => !open);
  }

  closeMobileMenu(): void {
    this.isMobileMenuOpen.set(false);
  }

  async handleLogout(): Promise<void> {
    await this.authService.logout();
    this.closeMobileMenu();
    this.route.navigate(['/']);
  }

  formatCurrentDate(): void {
    const today = new Date();

    const hijriFormatter = new Intl.DateTimeFormat('ar-SA-u-ca-islamic-umalqura', {
      day: 'numeric',
      month: 'long',
      year: 'numeric'
    });
    const hijriDate = hijriFormatter.format(today);

    const gregorianYearFormatter = new Intl.DateTimeFormat('ar-EG', {
      day: 'numeric',
      month: 'long',
      year: 'numeric'
    });
    const gregorianYear = gregorianYearFormatter.format(today);

    this.currentDateText = `${hijriDate}  | ${gregorianYear} م`;
  }
}