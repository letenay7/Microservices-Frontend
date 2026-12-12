import { ComponentFixture, TestBed } from '@angular/core/testing';
import { NavToolbar } from './nav-toolbar';

describe('NavToolbar', () => {
  let component: NavToolbar;
  let fixture: ComponentFixture<NavToolbar>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [NavToolbar],
    }).compileComponents();

    fixture = TestBed.createComponent(NavToolbar);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
