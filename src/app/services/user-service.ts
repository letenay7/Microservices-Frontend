import { inject, Service } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { ConfigService } from '../config.service';
import { RegisterRequest } from '../interfaces/backend/register-request';
import { map, Observable } from 'rxjs';
import { AuthResponse } from '../interfaces/backend/auth-response';

@Service()
export class UserService {
  private http = inject(HttpClient);
  private configService = inject(ConfigService);
  private apiUrl = this.configService.authApiUrl;


  isAuthenticated(): boolean {
    throw new Error('Method not implemented.');
  }

  register(request: RegisterRequest | null): Observable<AuthResponse> {
  const registerUrl = `${this.apiUrl}/register`;
  return this.http.post<AuthResponse>(registerUrl, request);
  }
}
