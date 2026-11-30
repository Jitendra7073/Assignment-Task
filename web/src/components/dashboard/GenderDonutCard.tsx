'use client';

import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from 'recharts';
import type { GenderSplitResponse } from '../../types/dashboard.types';
import { WidgetCard } from '../common/WidgetCard';
import { WidgetState } from '../common/WidgetState';

interface GenderDonutCardProps {
  data?: GenderSplitResponse;
  isLoading: boolean;
  isError: boolean;
  onRetry: () => void;
}

export function GenderDonutCard({
  data,
  isLoading,
  isError,
  onRetry,
}: GenderDonutCardProps) {
  const isEmpty = !isLoading && !isError && (!data || data.total === 0);

  const chartData = data
    ? [
        { name: 'Male', value: data.maleCount, color: '#2563eb' },
        { name: 'Female', value: data.femaleCount, color: '#7c3aed' },
      ]
    : [];

  return (
    <WidgetCard title="Patient Visits" subtitle="Gender split">
      <WidgetState
        isLoading={isLoading}
        isError={isError}
        isEmpty={isEmpty}
        onRetry={onRetry}
        skeletonHeight="h-64"
      >
        <div className="flex flex-1 flex-col items-center justify-between">
          <div className="relative h-48 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={chartData}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  innerRadius={52}
                  outerRadius={72}
                  paddingAngle={4}
                >
                  {chartData.map((entry) => (
                    <Cell key={entry.name} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
            <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
              <span className="text-[11px] text-slate-400">All Patients</span>
              <span className="text-xl font-bold text-slate-900">
                {data?.total ?? 0}
              </span>
            </div>
          </div>

          <div className="mt-2 w-full space-y-2.5 border-t border-slate-100 pt-3">
            <div className="flex items-center justify-between text-sm">
              <span className="flex items-center gap-2 font-medium text-slate-700">
                <span className="h-3 w-3 rounded-full bg-[#2563eb]" />
                Male ({data?.maleCount ?? 0})
              </span>
              <span className="font-bold text-slate-900">
                {data?.malePercentage ?? 0}%
              </span>
            </div>
            <div className="flex items-center justify-between text-sm">
              <span className="flex items-center gap-2 font-medium text-slate-700">
                <span className="h-3 w-3 rounded-full bg-[#7c3aed]" />
                Female ({data?.femaleCount ?? 0})
              </span>
              <span className="font-bold text-slate-900">
                {data?.femalePercentage ?? 0}%
              </span>
            </div>
          </div>
        </div>
      </WidgetState>
    </WidgetCard>
  );
}
