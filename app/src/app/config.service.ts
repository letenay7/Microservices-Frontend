import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { firstValueFrom } from 'rxjs';

export interface AppConfig {
  productApiUrl: string;
  authApiUrl: string;
  orderApiUrl: string;
}

@Injectable({ providedIn: 'root' })
export class ConfigService {
  private http = inject(HttpClient);
  private config!: AppConfig;

  async loadConfig(): Promise<void> {
    this.config = await firstValueFrom(
      this.http.get<AppConfig>('/config.json')
    );
  }

  get productApiUrl(): string {
    return this.config.productApiUrl;
  }

  get authApiUrl(): string {
    return this.config.authApiUrl;
  }

  get orderApiUrl(): string {
    return this.config.orderApiUrl;
  }
}
