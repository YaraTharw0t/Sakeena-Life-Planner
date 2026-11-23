import { Component, signal } from '@angular/core';
import { Navbar } from './Components/navbar/navbar';
import { RouterOutlet } from '@angular/router';
import { Sidebar } from './Components/sidebar/sidebar';
import { SmartAssistant } from './Components/smart-assistant/smart-assistant';

@Component({
  selector: 'app-root',
  imports: [Navbar, RouterOutlet, Sidebar, SmartAssistant],
  templateUrl: './app.html',
  styleUrl: './app.css'
})
export class App {
  protected readonly title = signal('habit-tracker');
}
