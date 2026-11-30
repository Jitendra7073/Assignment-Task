export interface HospitalInfo {
  id: string;
  name: string;
  code: string;
}

export interface AuthUser {
  id: string;
  name: string;
  email: string;
  role: 'ADMIN' | 'RECEPTIONIST';
  hospital: HospitalInfo;
}

export interface LoginResponse {
  accessToken: string;
  user: AuthUser;
}
