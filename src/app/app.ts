import { Component, inject, signal } from '@angular/core';
import { Navbar } from './Components/navbar/navbar';
import { RouterOutlet } from '@angular/router';
import { Sidebar } from './Components/sidebar/sidebar';
import { SmartAssistant } from './Components/smart-assistant/smart-assistant';
import { ReminderService } from './Services/reminder.service';
import { ReminderBanner } from './Components/reminder-banner/reminder-banner';

@Component({
  selector: 'app-root',
  imports: [Navbar, RouterOutlet, Sidebar, SmartAssistant, ReminderBanner],
  templateUrl: './app.html',
  styleUrl: './app.css'
})
export class App {
  protected readonly title = signal('habit-tracker');
  private readonly reminders = inject(ReminderService);

}
