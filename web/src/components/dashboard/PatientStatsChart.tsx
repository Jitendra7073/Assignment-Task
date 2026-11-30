'use client';

import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import type { PatientStatsResponse } from '../../types/dashboard.types';
import { formatShortDate } from '../../utils/formatters';
import { WidgetCard } from '../common/WidgetCard';
import { WidgetState } from '../common/WidgetState';

interface PatientStatsChartProps {
  data?: PatientStatsResponse;
  isLoading: boolean;
  isError: boolean;
  onRetry: () => void;
}

export function PatientStatsChart({
  data,
  isLoading,
  isError,
  onRetry,
}: PatientStatsChartProps) {
  const chartData =
    data?.series.map((point) => ({
      ...point,
      label: formatShortDate(point.date),
    })) ?? [];

  const isEmpty = !isLoading && !isError && chartData.length === 0;

  return (
    <WidgetCard
      title="Patients Statistics"
      subtitle={
        data
          ? `Total No of Patients : ${data.totalPatients.toLocaleString()}`
          : undefined
      }
      action={
        <div className="flex items-center gap-4 text-xs font-medium text-slate-600">
          <span className="flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full bg-[#1d4ed8]" />
            New Patients
          </span>
          <span className="flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full bg-[#bfdbfe]" />
            Old Patients
          </span>
        </div>
      }
    >
      <WidgetState
        isLoading={isLoading}
        isError={isError}
        isEmpty={isEmpty}
        onRetry={onRetry}
        skeletonHeight="h-64"
      >
        <div className="h-full min-h-[270px] w-full flex-1">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={chartData}
              margin={{ top: 8, right: 8, left: -16, bottom: 0 }}
            >
              <CartesianGrid
                strokeDasharray="3 3"
                vertical={false}
                stroke="#e2e8f0"
              />
              <XAxis
                dataKey="label"
                tick={{ fontSize: 11, fill: '#64748b' }}
                axisLine={false}
                tickLine={false}
              />
              <YAxis
                allowDecimals={false}
                tick={{ fontSize: 11, fill: '#64748b' }}
                axisLine={false}
                tickLine={false}
              />
              <Tooltip
                contentStyle={{
                  borderRadius: '12px',
                  border: '1px solid #e2e8f0',
                  fontSize: '12px',
                }}
              />
              <Bar
                dataKey="newPatients"
                name="New Patients"
                stackId="patients"
                fill="#1d4ed8"
                radius={[0, 0, 4, 4]}
              />
              <Bar
                dataKey="oldPatients"
                name="Old Patients"
                stackId="patients"
                fill="#bfdbfe"
                radius={[4, 4, 0, 0]}
              />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </WidgetState>
    </WidgetCard>
  );
}
