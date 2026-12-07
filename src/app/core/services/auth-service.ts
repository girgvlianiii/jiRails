import { HttpClient, HttpHeaders } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { environment } from '../../../environments/environment.development';
import {
  ForgotPasswordResponse,
  LoginRequest,
  LoginResponse,
  RegisterRequest,
  RegisterResponse,
  ResendEmailResponse,
  ResetPasswordRequest,
  ResetPasswordResponse,
  VerifyEmailRequest,
  VerifyEmailResponse,
} from './models/auth-models';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class AuthService {
  private http = inject(HttpClient);
  private readonly baseUrl = environment.apiUrl;
  private readonly httpOptions = {
    headers: new HttpHeaders({
      accept: '*/*',
      'Content-Type': 'application/json',
    }),
  };

  registerUser(userData: RegisterRequest): Observable<RegisterResponse> {
    return this.http.post<RegisterResponse>(`${this.baseUrl}/auth/register`, userData, {
      headers: this.httpOptions.headers,
    });
  }

  verifyUser(userData: VerifyEmailRequest): Observable<VerifyEmailResponse> {
    return this.http.put<VerifyEmailResponse>(`${this.baseUrl}/auth/verify-email`, userData, {
      headers: this.httpOptions.headers,
    });
  }

  loginUser(userData: LoginRequest): Observable<LoginResponse> {
    return this.http.post<LoginResponse>(`${this.baseUrl}/auth/login`, userData, {
      headers: this.httpOptions.headers,
    });
  }

  forgotPassword(email: string): Observable<ForgotPasswordResponse> {
    return this.http.post<ForgotPasswordResponse>(
      `${this.baseUrl}/auth/forget-password/${encodeURIComponent(email)}`,
      null,
      {
        headers: {
          accept: '*/*',
        },
      },
    );
  }

  resendEmail(email: string): Observable<ResendEmailResponse> {
    return this.http.post<ResendEmailResponse>(
      `${this.baseUrl}/auth/resend-email-verification/${encodeURIComponent(email)}`,
      null,
      {
        headers: {
          accept: '*/*',
        },
      },
    );
  }

  resetPassword(data: ResetPasswordRequest): Observable<ResetPasswordResponse> {
    return this.http.put<ResetPasswordResponse>(`${this.baseUrl}/auth/reset-password`, data, {
      headers: this.httpOptions.headers,
    });
  }
}
