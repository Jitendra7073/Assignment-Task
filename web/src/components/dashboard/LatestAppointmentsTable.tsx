'use client';

import { ChevronLeft, ChevronRight, Filter } from 'lucide-react';
import type {
  AppointmentStatus,
  PaginatedAppointmentsResponse,
} from '../../types/dashboard.types';
import {
  formatAppointmentDateTime,
  getInitials,
} from '../../utils/formatters';
import { CustomSelect } from '../common/CustomSelect';
import { AppointmentStatusBadge } from '../common/StatusBadge';
import { WidgetCard } from '../common/WidgetCard';
import { WidgetState } from '../common/WidgetState';

interface LatestAppointmentsTableProps {
  data?: PaginatedAppointmentsResponse;
  isLoading: boolean;
  isError: boolean;
  onRetry: () => void;
  status: AppointmentStatus | '';
  onStatusChange: (status: AppointmentStatus | '') => void;
  page: number;
  onPageChange: (page: number) => void;
}

const STATUS_OPTIONS: { label: string; value: AppointmentStatus | '' }[] = [
  { label: 'All Statuses', value: '' },
  { label: 'Pending', value: 'PENDING' },
  { label: 'Inprogress', value: 'IN_PROGRESS' },
  { label: 'Completed', value: 'COMPLETED' },
  { label: 'Cancelled', value: 'CANCELLED' },
];

export function LatestAppointmentsTable({
  data,
  isLoading,
  isError,
  onRetry,
  status,
  onStatusChange,
  page,
  onPageChange,
}: LatestAppointmentsTableProps) {
  const items = data?.items ?? [];
  const meta = data?.meta;
  const isEmpty = !isLoading && !isError && items.length === 0;

  return (
    <WidgetCard
      title="Latest Appointments"
      subtitle={
        meta ? `Showing ${items.length} of ${meta.total} appointments` : undefined
      }
      action={
        <CustomSelect<AppointmentStatus | ''>
          ariaLabel="Filter appointments by status"
          value={status}
          options={STATUS_OPTIONS}
          icon={<Filter className="h-3.5 w-3.5" />}
          className="w-40"
          onChange={(nextStatus) => {
            onStatusChange(nextStatus);
            onPageChange(1);
          }}
        />
      }
    >
      <WidgetState
        isLoading={isLoading}
        isError={isError}
        isEmpty={isEmpty}
        emptyMessage="No appointments match this date range or status filter."
        onRetry={onRetry}
        skeletonHeight="h-64"
      >
        <div className="overflow-x-auto">
          <table className="w-full min-w-[700px] text-left text-sm">
            <thead>
              <tr className="border-b border-slate-100 text-xs font-semibold text-slate-500">
                <th className="pb-3 pr-4">Patient ID</th>
                <th className="pb-3 pr-4">Patient Name</th>
                <th className="pb-3 pr-4">Session Type</th>
                <th className="pb-3 pr-4">Doctor Name</th>
                <th className="pb-3 pr-4">Status</th>
                <th className="pb-3">Date &amp; Time</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {items.map((appt) => (
                <tr key={appt.id} className="hover:bg-slate-50/70">
                  <td className="py-3 pr-4 font-mono text-xs font-semibold text-slate-600">
                    {appt.patientCode}
                  </td>
                  <td className="py-3 pr-4">
                    <div className="flex items-center gap-2.5">
                      <div className="flex h-7 w-7 items-center justify-center rounded-full bg-blue-50 text-[11px] font-bold text-blue-700">
                        {getInitials(appt.patientName)}
                      </div>
                      <span className="font-medium text-slate-900">
                        {appt.patientName}
                      </span>
                    </div>
                  </td>
                  <td className="py-3 pr-4 text-xs capitalize text-slate-600">
                    {appt.sessionType.toLowerCase()}
                  </td>
                  <td className="py-3 pr-4 font-medium text-slate-700">
                    {appt.doctorName}
                  </td>
                  <td className="py-3 pr-4">
                    <AppointmentStatusBadge status={appt.status} />
                  </td>
                  <td className="py-3 text-xs text-slate-500">
                    {formatAppointmentDateTime(appt.scheduledAt)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {meta && meta.totalPages > 1 ? (
          <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3 text-xs text-slate-600">
            <span>
              Page {meta.page} of {meta.totalPages}
            </span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={page <= 1}
                onClick={() => onPageChange(page - 1)}
                className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1 font-medium hover:bg-slate-50 disabled:opacity-40"
              >
                <ChevronLeft className="h-3.5 w-3.5" />
                Prev
              </button>
              <button
                type="button"
                disabled={page >= meta.totalPages}
                onClick={() => onPageChange(page + 1)}
                className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1 font-medium hover:bg-slate-50 disabled:opacity-40"
              >
                Next
                <ChevronRight className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        ) : null}
      </WidgetState>
    </WidgetCard>
  );
}
