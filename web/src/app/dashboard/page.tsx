'use client';

import { useState } from 'react';
import { DateRangePicker } from '../../components/common/DateRangePicker';
import { ProtectedRoute } from '../../components/common/ProtectedRoute';
import { AppointmentRequestCard } from '../../components/dashboard/AppointmentRequestCard';
import { DoctorsListCard } from '../../components/dashboard/DoctorsListCard';
import { GenderDonutCard } from '../../components/dashboard/GenderDonutCard';
import { KpiCards } from '../../components/dashboard/KpiCards';
import { LatestAppointmentsTable } from '../../components/dashboard/LatestAppointmentsTable';
import { PatientRecordCard } from '../../components/dashboard/PatientRecordCard';
import { PatientReportsCard } from '../../components/dashboard/PatientReportsCard';
import { PatientStatsChart } from '../../components/dashboard/PatientStatsChart';
import { TopDepartmentsCard } from '../../components/dashboard/TopDepartmentsCard';
import { DashboardLayout } from '../../components/layout/DashboardLayout';
import { useAuth } from '../../context/AuthContext';
import {
  useAppointmentsQuery,
  useDoctorsQuery,
  useGenderSplitQuery,
  usePatientStatsQuery,
  useSummaryQuery,
  useTopDepartmentsQuery,
} from '../../hooks/useDashboardQueries';
import type { AppointmentStatus } from '../../types/dashboard.types';
import { getLastNDaysRange, type DateRange } from '../../utils/datePresets';

function DashboardContent() {
  const { user } = useAuth();
  const isAdmin = user?.role === 'ADMIN';
  const [dateRange, setDateRange] = useState<DateRange>(() =>
    getLastNDaysRange(7),
  );
  const [page, setPage] = useState(1);
  const [statusFilter, setStatusFilter] = useState<AppointmentStatus | ''>('');

  const handleDateChange = (next: DateRange) => {
    setDateRange(next);
    setPage(1);
  };

  const summary = useSummaryQuery(dateRange.from, dateRange.to, isAdmin);
  const patientStats = usePatientStatsQuery(dateRange.from, dateRange.to);
  const genderSplit = useGenderSplitQuery(dateRange.from, dateRange.to);
  const topDepartments = useTopDepartmentsQuery(
    dateRange.from,
    dateRange.to,
    isAdmin,
  );
  const doctors = useDoctorsQuery(dateRange.from, dateRange.to);
  const pendingRequests = useAppointmentsQuery({
    from: dateRange.from,
    to: dateRange.to,
    page: 1,
    limit: 5,
    status: 'PENDING',
  });
  const appointments = useAppointmentsQuery({
    from: dateRange.from,
    to: dateRange.to,
    page,
    limit: 6,
    status: statusFilter,
  });

  return (
    <DashboardLayout>
      <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="text-xl font-bold text-slate-900">
              Welcome, {user?.name ?? 'Admin'}
            </h1>
            <span className="rounded-md bg-slate-200/70 px-2 py-0.5 text-[11px] font-semibold text-slate-700">
              {user?.role}
            </span>
          </div>
          <p className="text-xs text-slate-500">
            {isAdmin
              ? summary.data
                ? `You have ${summary.data.appointments.total.toLocaleString()} appointments in the selected period.`
                : 'Loading hospital overview...'
              : 'Receptionist view: Appointments, doctors, and patient visits (financial metrics restricted).'}
          </p>
        </div>

        <DateRangePicker value={dateRange} onChange={handleDateChange} />
      </div>

      <div className="space-y-5">
        {/* Row 1: KPI Cards (Admin only) */}
        {isAdmin ? (
          <KpiCards
            data={summary.data}
            isLoading={summary.isLoading}
            isError={summary.isError}
            onRetry={() => summary.refetch()}
          />
        ) : null}

        {/* Row 2: Appointment Request (5 cols) + Patients Statistics (7 cols) */}
        <div className="grid grid-cols-1 gap-5 xl:grid-cols-12">
          <div className="xl:col-span-5">
            <AppointmentRequestCard
              data={pendingRequests.data}
              isLoading={pendingRequests.isLoading}
              isError={pendingRequests.isError}
              onRetry={() => pendingRequests.refetch()}
            />
          </div>
          <div className="xl:col-span-7">
            <PatientStatsChart
              data={patientStats.data}
              isLoading={patientStats.isLoading}
              isError={patientStats.isError}
              onRetry={() => patientStats.refetch()}
            />
          </div>
        </div>

        {/* Row 3: Patient Reports (4 cols) + Patient Visits Gender Donut (4 cols) + Doctors (4 cols) */}
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-12">
          <div className="xl:col-span-4">
            <PatientReportsCard />
          </div>
          <div className="xl:col-span-4">
            <GenderDonutCard
              data={genderSplit.data}
              isLoading={genderSplit.isLoading}
              isError={genderSplit.isError}
              onRetry={() => genderSplit.refetch()}
            />
          </div>
          <div className="md:col-span-2 xl:col-span-4">
            <DoctorsListCard
              data={doctors.data}
              isLoading={doctors.isLoading}
              isError={doctors.isError}
              onRetry={() => doctors.refetch()}
            />
          </div>
        </div>

        {/* Row 4: Top Departments (5 cols, Admin only) + Patient Record (7 cols) */}
        <div className="grid grid-cols-1 gap-5 xl:grid-cols-12">
          {isAdmin ? (
            <div className="xl:col-span-5">
              <TopDepartmentsCard
                data={topDepartments.data}
                isLoading={topDepartments.isLoading}
                isError={topDepartments.isError}
                onRetry={() => topDepartments.refetch()}
              />
            </div>
          ) : null}
          <div className={isAdmin ? 'xl:col-span-7' : 'xl:col-span-12'}>
            <PatientRecordCard />
          </div>
        </div>

        {/* Row 5: Latest Appointments (Full width) */}
        <LatestAppointmentsTable
          data={appointments.data}
          isLoading={appointments.isLoading}
          isError={appointments.isError}
          onRetry={() => appointments.refetch()}
          status={statusFilter}
          onStatusChange={setStatusFilter}
          page={page}
          onPageChange={setPage}
        />
      </div>
    </DashboardLayout>
  );
}

export default function DashboardPage() {
  return (
    <ProtectedRoute>
      <DashboardContent />
    </ProtectedRoute>
  );
}
