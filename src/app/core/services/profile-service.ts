import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { environment } from '../../../environments/environment.development';
import { Observable } from 'rxjs';
import {
  ChangePasswordRequest,
  EditProfileRequest,
  EditProfileResponse,
  UserResponse,
} from './models/profile-models';
import { TokenService } from './token-service';

@Injectable({
  providedIn: 'root',
})
export class ProfileService {
  private http = inject(HttpClient);
  private readonly baseUrl = environment.apiUrl;
  private tokenService = inject(TokenService);

  getUser(): Observable<UserResponse> {
    return this.http.get<UserResponse>(`${this.baseUrl}/users/me`, {
      headers: {
        accept: 'text/plain',
        Authorization: `Bearer ${this.tokenService.getAccessToken()}`,
      },
    });
  }

  editUser(data: EditProfileRequest): Observable<EditProfileResponse> {
    return this.http.put<EditProfileResponse>(`${this.baseUrl}/users`, data, {
      headers: {
        accept: '*/*',
        Authorization: `Bearer ${this.tokenService.getAccessToken()}`,
        'Content-Type': 'application/json',
      },
    });
  }

  changePassword(data: ChangePasswordRequest): Observable<EditProfileResponse> {
    return this.http.put<EditProfileResponse>(`${this.baseUrl}/users/change-password`, data, {
      headers: {
        accept: '*/*',
        Authorization: `Bearer ${this.tokenService.getAccessToken()}`,
        'Content-Type': 'application/json',
      },
    });
  }

  deleteUser(): Observable<EditProfileResponse> {
    return this.http.delete<EditProfileResponse>(`${this.baseUrl}/users/delete-profile`, {
      headers: {
        accept: '*/*',
        Authorization: `Bearer ${this.tokenService.getAccessToken()}`,
      },
    });
  }
}
