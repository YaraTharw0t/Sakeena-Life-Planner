import { ComponentFixture, TestBed } from '@angular/core/testing';

import { MonthPlan } from './month-plan';

describe('MonthPlan', () => {
  let component: MonthPlan;
  let fixture: ComponentFixture<MonthPlan>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [MonthPlan]
    })
    .compileComponents();

    fixture = TestBed.createComponent(MonthPlan);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
