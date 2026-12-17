import { Component, inject, signal } from '@angular/core';
import { HeaderComponent } from '../components/header-component/header-component';
import { AbstractControl, FormControl, FormGroup, ReactiveFormsModule, ValidationErrors, ValidatorFn, Validators } from '@angular/forms';
import { MatInputModule } from '@angular/material/input';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatAnchor } from '@angular/material/button';
import { DateTime } from 'luxon';
import { RegisterRequest } from '../interfaces/backend/register-request';
import { UserService } from '../services/user-service';
import { JwtService } from '../services/jwt-service';
import { HttpErrorResponse } from '@angular/common/http';
import { AuthErrorResponse } from '../interfaces/backend/auth-error-response';




type RegistrationDate = Date | DateTime;

const getCalendarDateParts = (date: RegistrationDate): { year: number; month: number; day: number } | null => {
  if (DateTime.isDateTime(date)) {
    return date.isValid ? { year: date.year, month: date.month, day: date.day } : null;
  }

  if (Number.isNaN(date.getTime())) {
    return null;
  }

  return { year: date.getFullYear(), month: date.getMonth() + 1, day: date.getDate() };
};

const dateOfBirthAgeValidator: ValidatorFn = (control: AbstractControl): ValidationErrors | null => {
  const dateOfBirth = control.value;
  if (!(dateOfBirth instanceof Date) && !DateTime.isDateTime(dateOfBirth)) {
    return null;
  }

  const dateParts = getCalendarDateParts(dateOfBirth);
  if (!dateParts) {
    return null;
  }

  const today = new Date();
  const latestEligibleBirthDate = new Date(today.getFullYear() - 18, today.getMonth(), today.getDate());
  const birthDate = new Date(dateParts.year, dateParts.month - 1, dateParts.day);

  return birthDate <= latestEligibleBirthDate ? null : { underage: true };
};
const confirmPasswordValidator: ValidatorFn = (control: AbstractControl): ValidationErrors | null => {
  const password = control.parent?.get('password')?.value;
  const confirmedPassword = control.value;

  if (!password || !confirmedPassword) {
    return null;
  }
  if (confirmedPassword === password) {
    return null;
  }
  return { passwordNotMatched: true };
};


@Component({
  standalone: true,
  imports: [HeaderComponent,
    ReactiveFormsModule,
    MatFormFieldModule,
    MatInputModule,
    MatDatepickerModule, MatAnchor],
  providers: [],
  selector: 'app-registration-component',
  styleUrl: './registration-component.css',
  templateUrl: './registration-component.html',
})
export class RegistrationComponent {

  private userService = inject(UserService);
  private jwtService = inject(JwtService);

  registrationForm = new FormGroup(
    {
      email: new FormControl('', [Validators.required, Validators.email]),
      username: new FormControl('', [Validators.required, Validators.minLength(3), Validators.maxLength(50)]),
      password: new FormControl('', [Validators.required, Validators.minLength(8), Validators.maxLength(72)]),
      confirmPassword: new FormControl('', [Validators.required, confirmPasswordValidator]),
      dateOfBirth: new FormControl<RegistrationDate | null>(null, [Validators.required, dateOfBirthAgeValidator])
    }
  );

  pageTitle = "Registration";
  registrationErrorMessage = signal<string | null>(null);

  constructor() {
    this.password?.valueChanges.subscribe(() => this.confirmPassword?.updateValueAndValidity());
  }

  createRegisterRequest(): RegisterRequest | null {
    const { email, username, password, dateOfBirth } = this.registrationForm.getRawValue();
    if (!this.registrationForm.valid || !email || !username || !password || !dateOfBirth) {
      return null;
    }

    const dateParts = getCalendarDateParts(dateOfBirth);
    if (!dateParts) {
      return null;
    }

    const formattedMonth = String(dateParts.month).padStart(2, '0');
    const formattedDay = String(dateParts.day).padStart(2, '0');

    return {
      email,
      username,
      password,
      dateOfBirth: `${String(dateParts.year).padStart(4, '0')}-${formattedMonth}-${formattedDay}`,
    };
  }

  get email() {
    return this.registrationForm.get('email');
  }

  get username() {
    return this.registrationForm.get('username');
  }

  get password() {
    return this.registrationForm.get('password');
  }

  get confirmPassword() {
    return this.registrationForm.get('confirmPassword');
  }

  get dateOfBirth() {
    return this.registrationForm.get('dateOfBirth');
  }

  submitForm() {
    const request = this.createRegisterRequest();
    if (!request) {
      return;
    }
    this.registrationErrorMessage.set(null);
    this.userService.register(request).subscribe({
      next: response => {
        try {
          const claims = this.jwtService.decodeAccessToken(response.accessToken);
          // Use the claims only for client-side display or flow decisions.
          console.log(claims);
        } catch (error) {
          console.error('Could not decode the access token', error);
        }
      },
      error: (error: HttpErrorResponse) => {
        const body = error.error as Partial<AuthErrorResponse> | null;
        this.registrationErrorMessage.set(body?.message ?? 'Registration failed');
      },
    });
  }
}
