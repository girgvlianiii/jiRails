export interface UserDetailsResponse {
  phoneNumber: string;
  address: string;
  dob: string;
  pictureUrl: string;
}

export interface UserProfileResponse {
  id: number;
  email: string;
  lastName: string;
  firstName: string;
  details: UserDetailsResponse | null;
}

export interface UserResponse {
  data: UserProfileResponse;
  meta: {
    name: string;
    description: string;
    website: string;
    location: string;
    email: string;
  };
}

export interface EditProfileRequest {
  firstName: string;
  lastName: string;
  email: string;
  phoneNumber: string;
  address: string;
  pictureUrl: string;
  dateOfBirth: string;
}

export interface EditProfileResponse {
  data: number;
  meta: {
    name: string;
    description: string;
    website: string;
    location: string;
    email: string;
  };
}

export interface ChangePasswordRequest {
  currentPassword: string;
  newPassword: string;
}
