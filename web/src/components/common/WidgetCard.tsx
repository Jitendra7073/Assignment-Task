import type { ReactNode } from 'react';

interface WidgetCardProps {
  title: string;
  subtitle?: string;
  action?: ReactNode;
  children: ReactNode;
  className?: string;
}

export function WidgetCard({
  title,
  subtitle,
  action,
  children,
  className = '',
}: WidgetCardProps) {
  return (
    <section
      className={`flex h-full flex-col rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs ${className}`}
    >
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="text-base font-semibold text-slate-900">{title}</h2>
          {subtitle ? (
            <p className="text-xs text-slate-500">{subtitle}</p>
          ) : null}
        </div>
        {action}
      </div>
      <div className="flex flex-1 flex-col">{children}</div>
    </section>
  );
}
