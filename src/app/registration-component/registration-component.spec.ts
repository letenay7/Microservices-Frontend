import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideLuxonDateAdapter } from '@angular/material-luxon-adapter';
import { provideRouter } from '@angular/router';
import { HttpErrorResponse } from '@angular/common/http';
import { DateTime } from 'luxon';
import { Subject } from 'rxjs';
import { vi } from 'vitest';
import { AuthResponse } from '../interfaces/backend/auth-response';
import { UserService } from '../services/user-service';
import { RegistrationComponent } from './registration-component';

describe('RegistrationComponent', () => {
  let component: RegistrationComponent;
  let fixture: ComponentFixture<RegistrationComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [RegistrationComponent],
      providers: [
        provideLuxonDateAdapter(),
        provideRouter([]),
        { provide: UserService, useValue: { register: vi.fn() } },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(RegistrationComponent);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('disables the register button until the form is valid', () => {
    fixture.detectChanges();
    const button: HTMLButtonElement = fixture.nativeElement.querySelector('button[type="submit"]');

    expect(button.disabled).toBe(true);

    component.registrationForm.setValue({
      email: 'user@example.com',
      username: 'valid-user',
      password: 'password123',
      confirmPassword: 'password123',
      dateOfBirth: DateTime.fromObject({ year: 2000, month: 1, day: 1 }),
    });
    fixture.detectChanges();

    expect(button.disabled).toBe(false);
  });

  it.each([
    ['email', 'Email is already registered'],
    ['username', 'Username is already taken'],
  ])('shows an existing %s error in an alert after registration completes', async (_field, errorMessage) => {
    const userService = TestBed.inject(UserService);
    const registrationResponse = new Subject<AuthResponse>();
    vi.spyOn(userService, 'register').mockReturnValue(registrationResponse.asObservable());
    component.registrationForm.setValue({
      email: 'user@example.com',
      username: 'valid-user',
      password: 'password123',
      confirmPassword: 'password123',
      dateOfBirth: DateTime.fromObject({ year: 2000, month: 1, day: 1 }),
    });

    fixture.detectChanges();
    component.submitForm();
    registrationResponse.error(new HttpErrorResponse({
      error: { message: errorMessage },
      status: 409,
    }));
    await fixture.whenStable();

    const alert: HTMLElement | null = fixture.nativeElement.querySelector('.alert');
    expect(alert).not.toBeNull();
    expect(alert?.textContent).toContain(errorMessage);
  });

  it('creates a register request with the date of birth as a calendar date', () => {
    component.registrationForm.setValue({
      email: 'user@example.com',
      username: 'valid-user',
      password: 'password123',
      confirmPassword: 'password123',
      dateOfBirth: DateTime.fromObject({ year: 2000, month: 1, day: 2, hour: 23, minute: 59 }),
    });

    expect(component.createRegisterRequest()).toEqual({
      email: 'user@example.com',
      username: 'valid-user',
      password: 'password123',
      dateOfBirth: '2000-01-02',
    });

    component.registrationForm.controls.dateOfBirth.setValue(DateTime.fromObject({ year: 2000, month: 1, day: 2 }));

    expect(component.registrationForm.controls.dateOfBirth.errors).toBeNull();
    expect(component.registrationForm.valid).toBe(true);
    expect(component.createRegisterRequest()).toEqual({
      email: 'user@example.com',
      username: 'valid-user',
      password: 'password123',
      dateOfBirth: '2000-01-02',
    });
  });

  it('does not create a register request when the form is invalid', () => {
    expect(component.createRegisterRequest()).toBeNull();
  });

  it('validates password matches on the confirmation control', () => {
    const password = component.registrationForm.controls.password;
    const confirmPassword = component.registrationForm.controls.confirmPassword;

    password.setValue('password123');
    confirmPassword.setValue('different123');
    confirmPassword.markAsDirty();
    fixture.detectChanges();

    expect(confirmPassword.hasError('passwordNotMatched')).toBe(true);
    expect(component.registrationForm.hasError('passwordNotMatched')).toBe(false);
    expect(fixture.nativeElement.textContent).toContain('Password must match');

    confirmPassword.setValue('password123');
    expect(confirmPassword.hasError('passwordNotMatched')).toBe(false);

    password.setValue('changedPassword123');
    expect(confirmPassword.hasError('passwordNotMatched')).toBe(true);
  });

  it('shows username validation messages for each validator', () => {
    const username = component.registrationForm.controls.username;

    fixture.detectChanges();
    expect(fixture.nativeElement.textContent).not.toContain('Username is required');

    username.markAsDirty();
    fixture.detectChanges();
    expect(fixture.nativeElement.textContent).toContain('Username is required');

    username.setValue('ab');
    username.markAsDirty();
    fixture.detectChanges();
    expect(fixture.nativeElement.textContent).toContain('Username must be at least 3 characters');

    username.setValue('u'.repeat(51));
    fixture.detectChanges();
    expect(fixture.nativeElement.textContent).toContain('Username cannot exceed 50 characters');
  });

  it('shows password validation messages for each validator', () => {
    const password = component.registrationForm.controls.password;

    fixture.detectChanges();
    expect(fixture.nativeElement.textContent).not.toContain('Password is required');

    password.markAsDirty();
    fixture.detectChanges();
    expect(fixture.nativeElement.textContent).toContain('Password is required');

    password.setValue('1234567');
    password.markAsDirty();
    fixture.detectChanges();
    expect(fixture.nativeElement.textContent).toContain('Password must be at least 8 characters');

    password.setValue('p'.repeat(73));
    fixture.detectChanges();
    expect(fixture.nativeElement.textContent).toContain('Password cannot exceed 72 characters');
  });

  it('shows a required validation message for date of birth', () => {
    fixture.detectChanges();
    expect(fixture.nativeElement.textContent).not.toContain('Date of birth is required');

    component.registrationForm.controls.dateOfBirth.markAsDirty();
    fixture.detectChanges();
    expect(fixture.nativeElement.textContent).toContain('Date of birth is required');
  });

  it('requires the date of birth to be at least 18 years ago', () => {
    const dateOfBirth = component.registrationForm.controls.dateOfBirth;
    const today = new Date();
    const eighteenthBirthday = new Date(today.getFullYear() - 18, today.getMonth(), today.getDate());
    const oneDayTooYoung = new Date(eighteenthBirthday);
    oneDayTooYoung.setDate(oneDayTooYoung.getDate() + 1);

    dateOfBirth.setValue(DateTime.fromJSDate(oneDayTooYoung));
    dateOfBirth.markAsDirty();
    fixture.detectChanges();

    expect(dateOfBirth.hasError('underage')).toBe(true);
    expect(fixture.nativeElement.textContent).toContain('You must be at least 18 years old');

    dateOfBirth.setValue(DateTime.fromJSDate(eighteenthBirthday));
    fixture.detectChanges();

    expect(dateOfBirth.hasError('underage')).toBe(false);
    expect(dateOfBirth.valid).toBe(true);
    expect(fixture.nativeElement.textContent).not.toContain('You must be at least 18 years old');
  });

  it('shows the email validation message only after the control is dirty', () => {
    const email = component.registrationForm.controls.email;

    fixture.detectChanges();
    expect(fixture.nativeElement.textContent).not.toContain('Email is invalid');

    email.markAsDirty();
    fixture.detectChanges();
    expect(fixture.nativeElement.textContent).toContain('Email is invalid');
  });
});
