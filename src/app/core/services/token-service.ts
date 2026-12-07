import { Injectable } from '@angular/core';
import { AuthTokens } from './models/tokens';
import { signal } from '@angular/core';

@Injectable({
  providedIn: 'root',
})
export class TokenService {
  setTokens(tokens: AuthTokens): void {
    localStorage.setItem('accessToken', tokens.accessToken);
    localStorage.setItem('refreshToken', tokens.refreshToken);
    this.isAuthenticated.set(true);
  }

  clearTokens(): void {
    localStorage.removeItem('accessToken');
    localStorage.removeItem('refreshToken');
    this.isAuthenticated.set(false);
  }

  getAccessToken(): string | null {
    return localStorage.getItem('accessToken');
  }
  getRefreshToken(): string | null {
    return localStorage.getItem('refreshToken');
  }

  isAuthenticated = signal<boolean>(!!localStorage.getItem('accessToken'));
}
