import { ComponentFixture, TestBed } from '@angular/core/testing';

import { WakeScanner } from './wake-scanner';

describe('WakeScanner', () => {
  let component: WakeScanner;
  let fixture: ComponentFixture<WakeScanner>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [WakeScanner]
    })
    .compileComponents();

    fixture = TestBed.createComponent(WakeScanner);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
