import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideNativeDateAdapter } from '@angular/material/core';
import { provideRouter } from '@angular/router';
import { DateTime } from 'luxon';
import { RegistrationComponent } from './registration-component';

describe('RegistrationComponent', () => {
  let component: RegistrationComponent;
  let fixture: ComponentFixture<RegistrationComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [RegistrationComponent],
      providers: [provideNativeDateAdapter(), provideRouter([])],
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
      dateOfBirth: new Date(2000, 0, 1),
    });
    fixture.detectChanges();

    expect(button.disabled).toBe(false);
  });

  it('creates a register request with the date of birth as a calendar date', () => {
    component.registrationForm.setValue({
      email: 'user@example.com',
      username: 'valid-user',
      password: 'password123',
      dateOfBirth: new Date(2000, 0, 2, 23, 59),
    });

    expect(component.createRegisterRequest()).toEqual({
      email: 'user@example.com',
      username: 'valid-user',
      password: 'password123',
      dateOfBirth: '2000-01-02',
    });

    component.registrationForm.controls.dateOfBirth.setValue(DateTime.fromObject({ year: 2000, month: 1, day: 2 }));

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

    dateOfBirth.setValue(oneDayTooYoung);
    dateOfBirth.markAsDirty();
    fixture.detectChanges();

    expect(dateOfBirth.hasError('underage')).toBe(true);
    expect(fixture.nativeElement.textContent).toContain('You must be at least 18 years old');

    dateOfBirth.setValue(eighteenthBirthday);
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
