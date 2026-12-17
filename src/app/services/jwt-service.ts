import { Injectable } from '@angular/core';
import { jwtDecode } from 'jwt-decode';
import { AccessToken } from '../interfaces/backend/access-token';

@Injectable({ providedIn: 'root' })
export class JwtService {
    decodeAccessToken(token: string): AccessToken {
        const claims = jwtDecode<{ sub: string; roles: string }>(token);
        return {
            username: claims.sub,
            roles: [claims.roles],
        };
    }
}
