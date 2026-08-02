import { ComponentFixture, TestBed } from '@angular/core/testing';

import { IpmsinboxComponent } from './ipmsinbox.component';

describe('IpmsinboxComponent', () => {
  let component: IpmsinboxComponent;
  let fixture: ComponentFixture<IpmsinboxComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [IpmsinboxComponent]
    });
    fixture = TestBed.createComponent(IpmsinboxComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
