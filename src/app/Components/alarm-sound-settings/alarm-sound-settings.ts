import { Component, inject, signal } from '@angular/core';
import { AlarmSoundService } from '../../Services/alarm-sound.service';

@Component({
  selector: 'app-alarm-sound-settings',
  standalone: true,
  templateUrl: './alarm-sound-settings.html',
  styleUrl: './alarm-sound-settings.css',
})
export class AlarmSoundSettings {
  readonly sound = inject(AlarmSoundService);
  readonly isOpen = signal<boolean>(false);

  toggle(): void {
    this.isOpen.update(v => !v);
    if (!this.isOpen()) this.sound.stopPreview();
  }

  close(): void {
    this.isOpen.set(false);
    this.sound.stopPreview();
  }

  async onFileChosen(event: Event): Promise<void> {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];
    if (file) await this.sound.uploadCustom(file);
    input.value = '';
  }
}