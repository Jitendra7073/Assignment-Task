'use client';

import { CalendarCheck, DollarSign, Stethoscope, Users } from 'lucide-react';
import { Area, AreaChart, ResponsiveContainer } from 'recharts';
import type { DashboardSummaryResponse } from '../../types/dashboard.types';
import { formatCurrency } from '../../utils/formatters';
import { WidgetState } from '../common/WidgetState';

interface KpiCardsProps {
  data?: DashboardSummaryResponse;
  isLoading: boolean;
  isError: boolean;
  onRetry: () => void;
}

const SPARK_UP = [
  { v: 18 },
  { v: 26 },
  { v: 21 },
  { v: 35 },
  { v: 30 },
  { v: 44 },
  { v: 48 },
];

const SPARK_DOWN = [
  { v: 42 },
  { v: 38 },
  { v: 41 },
  { v: 29 },
  { v: 33 },
  { v: 24 },
  { v: 20 },
];

export function KpiCards({
  data,
  isLoading,
  isError,
  onRetry,
}: KpiCardsProps) {
  if (isLoading || isError || !data) {
    return (
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {[0, 1, 2, 3].map((idx) => (
          <div
            key={idx}
            className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-xs"
          >
            <WidgetState
              isLoading={isLoading}
              isError={isError}
              onRetry={onRetry}
              skeletonHeight="h-24"
            >
              <div />
            </WidgetState>
          </div>
        ))}
      </div>
    );
  }

  const cards = [
    {
      label: 'All Patients',
      value: data.patients.total.toLocaleString(),
      change: data.patients.percentageChange,
      icon: Users,
      iconBg: 'bg-blue-50 text-blue-600',
      stroke: '#3B82F6',
      fill: '#DBEAFE',
    },
    {
      label: 'Appointments',
      value: data.appointments.total.toLocaleString(),
      change: data.appointments.percentageChange,
      icon: CalendarCheck,
      iconBg: 'bg-orange-50 text-orange-600',
      stroke: '#F97316',
      fill: '#FFEDD5',
    },
    {
      label: 'Total Doctors',
      value: data.doctors.total.toLocaleString(),
      change: data.doctors.percentageChange,
      icon: Stethoscope,
      iconBg: 'bg-violet-50 text-violet-600',
      stroke: '#8B5CF6',
      fill: '#EDE9FE',
    },
    {
      label: 'Transactions',
      value: formatCurrency(data.transactions.total),
      change: data.transactions.percentageChange,
      icon: DollarSign,
      iconBg: 'bg-pink-50 text-pink-600',
      stroke: '#EC4899',
      fill: '#FCE7F3',
    },
  ];

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {cards.map((card) => {
        const Icon = card.icon;
        const isPositive = card.change >= 0;
        const sparkData = isPositive ? SPARK_UP : SPARK_DOWN;

        return (
          <div
            key={card.label}
            className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-xs transition-shadow hover:shadow-sm"
          >
            <div className="flex items-start justify-between">
              <div className="flex items-center gap-3">
                <div
                  className={`flex h-10 w-10 items-center justify-center rounded-full ${card.iconBg}`}
                >
                  <Icon className="h-5 w-5" />
                </div>
                <div>
                  <p className="text-xs font-medium text-slate-500">
                    {card.label}
                  </p>
                  <p className="text-xl font-bold text-slate-900">
                    {card.value}
                  </p>
                </div>
              </div>
              <span
                className={`rounded-full px-2 py-0.5 text-xs font-semibold ${
                  isPositive
                    ? 'bg-emerald-50 text-emerald-700'
                    : 'bg-rose-50 text-rose-700'
                }`}
              >
                {isPositive ? '+' : ''}
                {card.change}%
              </span>
            </div>

            <div className="mt-3 h-10 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={sparkData}>
                  <Area
                    type="monotone"
                    dataKey="v"
                    stroke={card.stroke}
                    strokeWidth={2}
                    fill={card.fill}
                    isAnimationActive={false}
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>
        );
      })}
    </div>
  );
}
