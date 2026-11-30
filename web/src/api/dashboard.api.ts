import type {
  AppointmentStatus,
  DashboardSummaryResponse,
  DoctorsResponse,
  GenderSplitResponse,
  PaginatedAppointmentsResponse,
  PatientStatsResponse,
  TopDepartmentsResponse,
} from '../types/dashboard.types';
import { apiClient } from './client';

export async function fetchSummary(
  from: string,
  to: string,
): Promise<DashboardSummaryResponse> {
  const { data } = await apiClient.get<DashboardSummaryResponse>(
    '/dashboard/summary',
    { params: { from, to } },
  );
  return data;
}

export async function fetchPatientStats(
  from: string,
  to: string,
): Promise<PatientStatsResponse> {
  const { data } = await apiClient.get<PatientStatsResponse>(
    '/dashboard/patient-stats',
    { params: { from, to } },
  );
  return data;
}

export async function fetchGenderSplit(
  from: string,
  to: string,
): Promise<GenderSplitResponse> {
  const { data } = await apiClient.get<GenderSplitResponse>(
    '/dashboard/gender-split',
    { params: { from, to } },
  );
  return data;
}

export async function fetchTopDepartments(
  from: string,
  to: string,
): Promise<TopDepartmentsResponse> {
  const { data } = await apiClient.get<TopDepartmentsResponse>(
    '/dashboard/top-departments',
    { params: { from, to } },
  );
  return data;
}

export async function fetchDoctors(
  from: string,
  to: string,
): Promise<DoctorsResponse> {
  const { data } = await apiClient.get<DoctorsResponse>('/doctors', {
    params: { from, to },
  });
  return data;
}

export async function fetchAppointments(params: {
  from: string;
  to: string;
  page: number;
  limit: number;
  status?: AppointmentStatus | '';
}): Promise<PaginatedAppointmentsResponse> {
  const { data } = await apiClient.get<PaginatedAppointmentsResponse>(
    '/appointments',
    {
      params: {
        from: params.from,
        to: params.to,
        page: params.page,
        limit: params.limit,
        ...(params.status ? { status: params.status } : {}),
      },
    },
  );
  return data;
}
