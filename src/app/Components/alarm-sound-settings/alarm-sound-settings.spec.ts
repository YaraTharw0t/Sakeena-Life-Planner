import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AlarmSoundSettings } from './alarm-sound-settings';

describe('AlarmSoundSettings', () => {
  let component: AlarmSoundSettings;
  let fixture: ComponentFixture<AlarmSoundSettings>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AlarmSoundSettings]
    })
    .compileComponents();

    fixture = TestBed.createComponent(AlarmSoundSettings);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
