import type { AuthUser, LoginResponse } from '../types/auth.types';
import { apiClient } from './client';

export async function loginRequest(
  email: string,
  password: string,
): Promise<LoginResponse> {
  const { data } = await apiClient.post<LoginResponse>('/auth/login', {
    email,
    password,
  });
  return data;
}

export async function fetchProfileRequest(): Promise<AuthUser> {
  const { data } = await apiClient.get<AuthUser>('/auth/me');
  return data;
}

export async function fetchDemoAccountsRequest(): Promise<AuthUser[]> {
  const { data } = await apiClient.get<AuthUser[]>('/auth/demo-accounts');
  return data;
}
