import { ComponentFixture, TestBed } from '@angular/core/testing';

import { LayoutCss } from './layout-css';

describe('LayoutCss', () => {
  let component: LayoutCss;
  let fixture: ComponentFixture<LayoutCss>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [LayoutCss],
    }).compileComponents();

    fixture = TestBed.createComponent(LayoutCss);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
