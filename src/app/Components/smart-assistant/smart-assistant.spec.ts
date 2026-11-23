import { ComponentFixture, TestBed } from '@angular/core/testing';

import { SmartAssistant } from './smart-assistant';

describe('SmartAssistant', () => {
  let component: SmartAssistant;
  let fixture: ComponentFixture<SmartAssistant>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [SmartAssistant]
    })
    .compileComponents();

    fixture = TestBed.createComponent(SmartAssistant);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
