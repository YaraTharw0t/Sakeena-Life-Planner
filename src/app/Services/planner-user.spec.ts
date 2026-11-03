import { TestBed } from '@angular/core/testing';

import { PlannerUser } from './planner-user';

describe('PlannerUser', () => {
  let service: PlannerUser;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(PlannerUser);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
