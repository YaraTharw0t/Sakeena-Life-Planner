import { Component, inject, signal, effect, NgZone } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { NavigationEnd, Router } from '@angular/router';
import { toSignal } from '@angular/core/rxjs-interop';
import { filter, map } from 'rxjs';
import { AiAssistantService } from '../../Services/ai-assistant.service';
import { AiParsedResponse } from '../../Models/ai-assistant';

@Component({
  selector: 'app-smart-assistant',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './smart-assistant.html',
  styleUrl: './smart-assistant.css',
})
export class SmartAssistant {
  aiService = inject(AiAssistantService);
  private router = inject(Router);
  private ngZone = inject(NgZone);

  isOpen = signal<boolean>(false);
  userInput = signal<string>('');
  lastResponse = signal<AiParsedResponse | null>(null);
  successMessage = signal<string | null>(null);

  isCoverPage = toSignal(
    this.router.events.pipe(
      filter(event => event instanceof NavigationEnd),
      map((event: any) => event.urlAfterRedirects === '/' || event.urlAfterRedirects === '/cover')
    ),
    { initialValue: this.router.url === '/' || this.router.url === '/cover' }
  );

  constructor() {
    effect(() => {
      const voiceText = this.aiService.transcript();
      if (voiceText) {
        this.userInput.set(voiceText);
      }
    });

    // استقبال الصوت المسجل عالي الدقة وإرساله مباشرة لـ Gemini
    this.aiService.onAudioRecordedCallback = (base64Audio: string, mimeType: string) => {
      this.ngZone.run(async () => {
        this.successMessage.set(null);
        const result = await this.aiService.processUserAudio(base64Audio, mimeType);
        if (result) {
          this.lastResponse.set(result);
          this.successMessage.set('تم تنفيذ طلبك الصوتي وحفظه في البلانر بنجاح ✓');
          this.userInput.set('');
          this.aiService.transcript.set('');
        }
      });
    };

    // استقبال أمر وضع النداء "يا سكينة"
    this.aiService.onWakeWordDetectedCallback = () => {
      this.ngZone.run(() => {
        this.isOpen.set(true);
      });
    };

    this.aiService.onAutoSendCallback = (spokenText: string) => {
      this.ngZone.run(() => {
        this.userInput.set(spokenText);
        this.sendMessage();
      });
    };
  }

  toggleChat(): void {
    this.isOpen.update(open => !open);
  }

  useQuickPrompt(text: string): void {
    this.userInput.set(text);
    this.sendMessage();
  }

  async sendMessage(): Promise<void> {
    const text = this.userInput().trim();
    if (!text || this.aiService.isProcessing()) return;

    this.successMessage.set(null);
    const result = await this.aiService.processUserCommand(text);

    if (result) {
      this.lastResponse.set(result);
      this.successMessage.set('تم تنفيذ طلبك وحفظه في البلانر بنجاح ✓');
      this.userInput.set('');
      this.aiService.transcript.set('');
    }
  }
}