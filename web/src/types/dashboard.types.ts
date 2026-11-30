export interface MetricSummary {
  total: number;
  previousTotal: number;
  percentageChange: number;
}

export interface DashboardSummaryResponse {
  period: {
    from: string;
    to: string;
    previousFrom: string;
    previousTo: string;
  };
  patients: MetricSummary;
  appointments: MetricSummary;
  doctors: MetricSummary;
  transactions: MetricSummary;
}

export interface PatientStatPoint {
  date: string;
  newPatients: number;
  oldPatients: number;
}

export interface PatientStatsResponse {
  totalPatients: number;
  series: PatientStatPoint[];
}

export interface GenderSplitResponse {
  total: number;
  maleCount: number;
  femaleCount: number;
  malePercentage: number;
  femalePercentage: number;
}

export interface DepartmentStat {
  departmentId: string;
  name: string;
  color: string;
  appointmentCount: number;
  revenue: number;
}

export interface TopDepartmentsResponse {
  totalAppointments: number;
  totalRevenue: number;
  departments: DepartmentStat[];
}

export type AppointmentStatus =
  | 'PENDING'
  | 'IN_PROGRESS'
  | 'COMPLETED'
  | 'CANCELLED';

export interface AppointmentItem {
  id: string;
  patientCode: string;
  patientName: string;
  sessionType: 'VISIT' | 'CONSULTATION';
  doctorName: string;
  departmentName: string;
  departmentColor: string;
  status: AppointmentStatus;
  scheduledAt: string;
}

export interface PaginatedAppointmentsResponse {
  items: AppointmentItem[];
  meta: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  };
}

export interface DoctorItem {
  id: string;
  name: string;
  isAvailable: boolean;
  avatarUrl: string | null;
  department: string;
  departmentColor: string;
  appointmentCount: number;
}

export interface DoctorsResponse {
  items: DoctorItem[];
}
