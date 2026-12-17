import { TestBed } from '@angular/core/testing';
import { HttpClient } from '@angular/common/http';
import { of } from 'rxjs';
import { AuthResponse } from '../interfaces/backend/auth-response';
import { ConfigService } from '../config.service';
import { UserService } from './user-service';

const registerResponse: AuthResponse = {
  accessToken: 'access-token',
  refreshToken: 'refresh-token',
};

describe('UserService', () => {
  let service: UserService;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        { provide: HttpClient, useValue: { post: () => of(registerResponse) } },
        { provide: ConfigService, useValue: { authApiUrl: '/auth' } },
      ],
    });
    service = TestBed.inject(UserService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('should return the register response', () => {
    let result: AuthResponse | undefined;

    service.register(null).subscribe(value => result = value);

    expect(result).toEqual(registerResponse);
  });
});
