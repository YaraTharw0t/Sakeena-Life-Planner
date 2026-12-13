import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ReminderBanner } from './reminder-banner';

describe('ReminderBanner', () => {
  let component: ReminderBanner;
  let fixture: ComponentFixture<ReminderBanner>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ReminderBanner]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ReminderBanner);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
