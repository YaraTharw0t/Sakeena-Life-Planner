import { Component, inject } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { PlannerUser } from '../../Services/planner-user.service';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-cover-page',
  imports: [RouterLink, FormsModule],
  templateUrl: './cover-page.html',
  styleUrl: './cover-page.css',
})
export class CoverPage {
  currentDateText: string = '';

  ngOnInit(): void {
    this.formatCurrentDate()

  }

  formatCurrentDate(): void {
    const today = new Date();

    const hijriFormatter = new Intl.DateTimeFormat('ar-SA-u-ca-islamic-umalqura', {

      year: 'numeric'
    });
    const hijriDate = hijriFormatter.format(today);
    const gregorianYearFormatter = new Intl.DateTimeFormat('ar-EG', {

      year: 'numeric'
    });
    const gregorianYear = gregorianYearFormatter.format(today);
    this.currentDateText = `${hijriDate}  | ${gregorianYear} م`;
  }


  private userService = inject(PlannerUser)
  private route = inject(Router)
  username: string = '';
  intention: string = '';

  openPlanner() {
    if (!this.username.trim()) return;

    // حفظ البيانات عبر الـ Service
    this.userService.saveUserData(this.username, this.intention);
    localStorage.removeItem('sakeena_welcome_shown');
    // الانتقال للصفحة التالية
    this.route.navigate(['/goals']);
  }

}
