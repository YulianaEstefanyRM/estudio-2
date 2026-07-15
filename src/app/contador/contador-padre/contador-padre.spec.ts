import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ContadorPadre } from './contador-padre';

describe('ContadorPadre', () => {
  let component: ContadorPadre;
  let fixture: ComponentFixture<ContadorPadre>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ContadorPadre],
    }).compileComponents();

    fixture = TestBed.createComponent(ContadorPadre);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
