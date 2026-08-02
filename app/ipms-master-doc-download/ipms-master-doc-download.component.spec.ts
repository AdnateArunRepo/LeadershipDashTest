import { ComponentFixture, TestBed } from '@angular/core/testing';

import { IpmsMasterDocDownloadComponent } from './ipms-master-doc-download.component';

describe('IpmsMasterDocDownloadComponent', () => {
  let component: IpmsMasterDocDownloadComponent;
  let fixture: ComponentFixture<IpmsMasterDocDownloadComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [IpmsMasterDocDownloadComponent]
    });
    fixture = TestBed.createComponent(IpmsMasterDocDownloadComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
