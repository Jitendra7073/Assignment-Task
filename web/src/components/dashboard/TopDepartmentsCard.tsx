'use client';

import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from 'recharts';
import type { TopDepartmentsResponse } from '../../types/dashboard.types';
import { formatCurrency } from '../../utils/formatters';
import { WidgetCard } from '../common/WidgetCard';
import { WidgetState } from '../common/WidgetState';

interface TopDepartmentsCardProps {
  data?: TopDepartmentsResponse;
  isLoading: boolean;
  isError: boolean;
  onRetry: () => void;
}

export function TopDepartmentsCard({
  data,
  isLoading,
  isError,
  onRetry,
}: TopDepartmentsCardProps) {
  const departments = data?.departments ?? [];
  const isEmpty =
    !isLoading &&
    !isError &&
    (departments.length === 0 || data?.totalAppointments === 0);

  return (
    <WidgetCard title="Top Departments" subtitle="Appointments & revenue">
      <WidgetState
        isLoading={isLoading}
        isError={isError}
        isEmpty={isEmpty}
        onRetry={onRetry}
        skeletonHeight="h-64"
      >
        <div className="flex flex-1 flex-col justify-between">
          <div className="grid grid-cols-1 items-center gap-4 sm:grid-cols-2">
          <div className="relative h-44 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={departments}
                  dataKey="appointmentCount"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  innerRadius={48}
                  outerRadius={68}
                  paddingAngle={3}
                >
                  {departments.map((dept) => (
                    <Cell key={dept.departmentId} fill={dept.color} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
            <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
              <span className="text-[11px] text-slate-400">Appointments</span>
              <span className="text-lg font-bold text-slate-900">
                {data?.totalAppointments.toLocaleString() ?? 0}
              </span>
            </div>
          </div>

          <ul className="space-y-2">
            {departments.slice(0, 6).map((dept) => (
              <li
                key={dept.departmentId}
                className="flex items-center justify-between text-xs"
              >
                <span className="flex items-center gap-2 font-medium text-slate-700">
                  <span
                    className="h-2.5 w-2.5 rounded-full"
                    style={{ backgroundColor: dept.color }}
                  />
                  {dept.name}
                </span>
                <span className="text-slate-500">
                  {dept.appointmentCount} · {formatCurrency(dept.revenue)}
                </span>
              </li>
            ))}
          </ul>
        </div>

        <div className="mt-4 grid grid-cols-2 gap-3 border-t border-slate-100 pt-3">
          <div>
            <p className="text-base font-bold text-slate-900">
              {formatCurrency(data?.totalRevenue ?? 0)}
            </p>
            <p className="text-[11px] text-slate-500">Revenue Generated</p>
          </div>
          <div>
            <p className="text-base font-bold text-slate-900">
              {data?.totalAppointments.toLocaleString() ?? 0}
            </p>
            <p className="text-[11px] text-slate-500">Total Appointments</p>
          </div>
        </div>
        </div>
      </WidgetState>
    </WidgetCard>
  );
}
