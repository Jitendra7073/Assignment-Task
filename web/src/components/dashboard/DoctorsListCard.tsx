'use client';

import type { DoctorsResponse } from '../../types/dashboard.types';
import { getInitials } from '../../utils/formatters';
import { AvailabilityBadge } from '../common/StatusBadge';
import { WidgetCard } from '../common/WidgetCard';
import { WidgetState } from '../common/WidgetState';

interface DoctorsListCardProps {
  data?: DoctorsResponse;
  isLoading: boolean;
  isError: boolean;
  onRetry: () => void;
}

export function DoctorsListCard({
  data,
  isLoading,
  isError,
  onRetry,
}: DoctorsListCardProps) {
  const doctors = data?.items ?? [];
  const isEmpty = !isLoading && !isError && doctors.length === 0;

  return (
    <WidgetCard title="Doctors" subtitle={`${doctors.length} specialists`}>
      <WidgetState
        isLoading={isLoading}
        isError={isError}
        isEmpty={isEmpty}
        onRetry={onRetry}
        skeletonHeight="h-64"
      >
        <ul className="max-h-[290px] divide-y divide-slate-100 overflow-y-auto pr-1">
          {doctors.map((doc) => (
            <li
              key={doc.id}
              className="flex items-center justify-between gap-3 py-2.5 first:pt-0 last:pb-0"
            >
              <div className="flex min-w-0 items-center gap-3">
                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-slate-100 text-xs font-bold text-slate-700">
                  {getInitials(doc.name)}
                </div>
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold text-slate-900">
                    {doc.name}
                  </p>
                  <p className="truncate text-xs text-slate-500">
                    {doc.department} · {doc.appointmentCount} visits
                  </p>
                </div>
              </div>
              <AvailabilityBadge isAvailable={doc.isAvailable} />
            </li>
          ))}
        </ul>
      </WidgetState>
    </WidgetCard>
  );
}
