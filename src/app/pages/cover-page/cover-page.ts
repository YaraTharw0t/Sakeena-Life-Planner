import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-cover-page',
  imports: [RouterLink],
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


}
