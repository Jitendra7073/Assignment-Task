import { AlertCircle, Inbox, RefreshCw } from 'lucide-react';
import type { ReactNode } from 'react';

interface WidgetStateProps {
  isLoading: boolean;
  isError: boolean;
  isEmpty?: boolean;
  emptyMessage?: string;
  onRetry?: () => void;
  skeletonHeight?: string;
  children: ReactNode;
}

export function WidgetState({
  isLoading,
  isError,
  isEmpty = false,
  emptyMessage = 'No data available for the selected date range.',
  onRetry,
  skeletonHeight = 'h-56',
  children,
}: WidgetStateProps) {
  if (isLoading) {
    return (
      <div
        className={`${skeletonHeight} w-full animate-pulse rounded-xl bg-slate-100`}
        aria-label="Loading"
      />
    );
  }

  if (isError) {
    return (
      <div
        className={`${skeletonHeight} flex flex-col items-center justify-center gap-3 rounded-xl border border-rose-100 bg-rose-50/60 p-4 text-center`}
      >
        <AlertCircle className="h-7 w-7 text-rose-500" />
        <p className="text-sm font-medium text-rose-700">
          Failed to load data. Please try again.
        </p>
        {onRetry ? (
          <button
            type="button"
            onClick={onRetry}
            className="inline-flex items-center gap-1.5 rounded-lg bg-white px-3 py-1.5 text-xs font-medium text-rose-700 shadow-xs ring-1 ring-rose-200 hover:bg-rose-50"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            Retry
          </button>
        ) : null}
      </div>
    );
  }

  if (isEmpty) {
    return (
      <div
        className={`${skeletonHeight} flex flex-col items-center justify-center gap-2 rounded-xl border border-dashed border-slate-200 bg-slate-50/50 p-4 text-center`}
      >
        <Inbox className="h-7 w-7 text-slate-400" />
        <p className="text-sm text-slate-500">{emptyMessage}</p>
      </div>
    );
  }

  return <>{children}</>;
}
