import type { AppointmentStatus } from '../../types/dashboard.types';

const STATUS_STYLES: Record<AppointmentStatus, string> = {
  COMPLETED: 'bg-emerald-50 text-emerald-700 ring-emerald-200',
  IN_PROGRESS: 'bg-violet-50 text-violet-700 ring-violet-200',
  PENDING: 'bg-amber-50 text-amber-700 ring-amber-200',
  CANCELLED: 'bg-rose-50 text-rose-700 ring-rose-200',
};

const STATUS_LABELS: Record<AppointmentStatus, string> = {
  COMPLETED: 'Completed',
  IN_PROGRESS: 'Inprogress',
  PENDING: 'Pending',
  CANCELLED: 'Cancelled',
};

export function AppointmentStatusBadge({
  status,
}: {
  status: AppointmentStatus;
}) {
  return (
    <span
      className={`inline-flex items-center rounded-md px-2.5 py-0.5 text-xs font-medium ring-1 ring-inset ${STATUS_STYLES[status]}`}
    >
      {STATUS_LABELS[status]}
    </span>
  );
}

export function AvailabilityBadge({ isAvailable }: { isAvailable: boolean }) {
  return (
    <span
      className={`inline-flex items-center rounded-md px-2.5 py-0.5 text-xs font-medium ring-1 ring-inset ${
        isAvailable
          ? 'bg-emerald-50 text-emerald-700 ring-emerald-200'
          : 'bg-rose-50 text-rose-700 ring-rose-200'
      }`}
    >
      {isAvailable ? 'Available' : 'Unavailable'}
    </span>
  );
}
