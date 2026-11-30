'use client';

import { Check, XCircle } from 'lucide-react';
import { useState } from 'react';
import type { PaginatedAppointmentsResponse } from '../../types/dashboard.types';
import { formatAppointmentDateTime, getInitials } from '../../utils/formatters';
import { WidgetCard } from '../common/WidgetCard';
import { WidgetState } from '../common/WidgetState';

interface AppointmentRequestCardProps {
  data?: PaginatedAppointmentsResponse;
  isLoading: boolean;
  isError: boolean;
  onRetry: () => void;
}

export function AppointmentRequestCard({
  data,
  isLoading,
  isError,
  onRetry,
}: AppointmentRequestCardProps) {
  const [notice, setNotice] = useState<string | null>(null);
  const items = data?.items.slice(0, 5) ?? [];
  const isEmpty = !isLoading && !isError && items.length === 0;

  return (
    <WidgetCard
      title="Appointment Request"
      subtitle="Pending requests (read-only)"
      action={
        <span className="rounded-md bg-slate-100 px-2 py-1 text-[10px] font-semibold text-slate-500">
          Pending Queue
        </span>
      }
    >
      <WidgetState
        isLoading={isLoading}
        isError={isError}
        isEmpty={isEmpty}
        emptyMessage="No pending appointment requests in this range."
        onRetry={onRetry}
        skeletonHeight="h-64"
      >
        {notice ? (
          <div className="mb-2 rounded-lg border border-blue-100 bg-blue-50 px-3 py-1.5 text-[11px] text-[#0f294d]">
            {notice}
          </div>
        ) : null}
        <ul className="divide-y divide-slate-100">
          {items.map((item) => (
            <li
              key={item.id}
              className="flex flex-wrap items-center justify-between gap-2 py-2.5 first:pt-0 last:pb-0"
            >
              <div className="flex min-w-0 items-center gap-2.5">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-blue-50 text-xs font-bold text-[#0f294d]">
                  {getInitials(item.patientName)}
                </div>
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold text-slate-900">
                    {item.patientName}
                  </p>
                  <p className="truncate text-[11px] text-slate-500">
                    {formatAppointmentDateTime(item.scheduledAt)}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-1.5">
                <span className="rounded-md bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-700">
                  {item.departmentName}
                </span>
                <button
                  type="button"
                  title="Read-only in assignment scope"
                  onClick={() =>
                    setNotice(
                      'Approve/Reject mutations are not part of the 6 assignment APIs (read-only preview).',
                    )
                  }
                  className="rounded-lg border border-slate-200 p-1 text-slate-400 hover:bg-rose-50 hover:text-rose-600"
                >
                  <XCircle className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  title="Read-only in assignment scope"
                  onClick={() =>
                    setNotice(
                      'Approve/Reject mutations are not part of the 6 assignment APIs (read-only preview).',
                    )
                  }
                  className="rounded-lg border border-slate-200 p-1 text-slate-400 hover:bg-emerald-50 hover:text-emerald-600"
                >
                  <Check className="h-3.5 w-3.5" />
                </button>
              </div>
            </li>
          ))}
        </ul>
      </WidgetState>
    </WidgetCard>
  );
}
