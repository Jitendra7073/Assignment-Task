import { keepPreviousData, useQuery } from '@tanstack/react-query';
import {
  fetchAppointments,
  fetchDoctors,
  fetchGenderSplit,
  fetchPatientStats,
  fetchSummary,
  fetchTopDepartments,
} from '../api/dashboard.api';
import type { AppointmentStatus } from '../types/dashboard.types';

export function useSummaryQuery(from: string, to: string, enabled = true) {
  return useQuery({
    queryKey: ['dashboard', 'summary', from, to],
    queryFn: () => fetchSummary(from, to),
    placeholderData: keepPreviousData,
    enabled,
  });
}

export function usePatientStatsQuery(from: string, to: string) {
  return useQuery({
    queryKey: ['dashboard', 'patient-stats', from, to],
    queryFn: () => fetchPatientStats(from, to),
    placeholderData: keepPreviousData,
  });
}

export function useGenderSplitQuery(from: string, to: string) {
  return useQuery({
    queryKey: ['dashboard', 'gender-split', from, to],
    queryFn: () => fetchGenderSplit(from, to),
    placeholderData: keepPreviousData,
  });
}

export function useTopDepartmentsQuery(
  from: string,
  to: string,
  enabled = true,
) {
  return useQuery({
    queryKey: ['dashboard', 'top-departments', from, to],
    queryFn: () => fetchTopDepartments(from, to),
    placeholderData: keepPreviousData,
    enabled,
  });
}

export function useDoctorsQuery(from: string, to: string) {
  return useQuery({
    queryKey: ['doctors', from, to],
    queryFn: () => fetchDoctors(from, to),
    placeholderData: keepPreviousData,
  });
}

export function useAppointmentsQuery(params: {
  from: string;
  to: string;
  page: number;
  limit: number;
  status: AppointmentStatus | '';
}) {
  return useQuery({
    queryKey: ['appointments', params],
    queryFn: () => fetchAppointments(params),
    placeholderData: keepPreviousData,
  });
}
