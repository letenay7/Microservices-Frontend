import { Service } from '@angular/core';
import { JwtService } from './jwt-service';

@Service()
export class UserService {
  isAuthenticated(): boolean {
    throw new Error('Method not implemented.');
  }
}
