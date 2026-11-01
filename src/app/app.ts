import { Component, signal } from '@angular/core';
import { Navbar } from './Components/navbar/navbar';
import { RouterOutlet } from '@angular/router';
import { Sidebar } from './Components/sidebar/sidebar';

@Component({
  selector: 'app-root',
  imports: [Navbar, RouterOutlet, Sidebar],
  templateUrl: './app.html',
  styleUrl: './app.css'
})
export class App {
  protected readonly title = signal('habit-tracker');
}
