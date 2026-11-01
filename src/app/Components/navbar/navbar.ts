import { Component, OnInit } from '@angular/core';

@Component({
  selector: 'app-navbar',
  imports: [],
  templateUrl: './navbar.html',
  styleUrl: './navbar.css',
})
export class Navbar implements OnInit {
  currentDateText: string = '';
  ngOnInit(): void {
    this.formatCurrentDate()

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
