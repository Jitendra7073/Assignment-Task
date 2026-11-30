'use client';

import { Download, FileText } from 'lucide-react';
import { WidgetCard } from '../common/WidgetCard';

const MOCK_REPORTS = [
  { patient: 'David Marshall', test: 'Hemoglobin' },
  { patient: 'Thomas McLean', test: 'X Ray' },
  { patient: 'Greta Kinney', test: 'MRI Scan' },
  { patient: 'Larry Wilburn', test: 'Blood Test' },
  { patient: 'CT Scan', test: 'CT Scan' },
];

export function PatientReportsCard() {
  return (
    <WidgetCard
      title="Patient Reports"
      subtitle="Design mockup preview"
      action={
        <span
          title="Table exists in DB schema; no dedicated endpoint in the 6 assignment APIs"
          className="rounded-md bg-amber-50 px-2 py-0.5 text-[10px] font-semibold text-amber-700 ring-1 ring-amber-200"
        >
          Mockup · No API
        </span>
      }
    >
      <ul className="divide-y divide-slate-100">
        {MOCK_REPORTS.map((r) => (
          <li
            key={r.patient}
            className="flex items-center justify-between gap-3 py-2.5 first:pt-0 last:pb-0"
          >
            <div className="flex items-center gap-3">
              <div className="flex h-8 w-8 items-center justify-center rounded-full bg-blue-50 text-[#0f294d]">
                <FileText className="h-4 w-4" />
              </div>
              <div>
                <p className="text-sm font-semibold text-slate-900">
                  {r.patient}
                </p>
                <p className="text-xs text-slate-500">{r.test}</p>
              </div>
            </div>
            <button
              type="button"
              disabled
              title="Report download is outside assignment API scope"
              className="rounded-lg border border-slate-200 p-1.5 text-slate-400 opacity-60"
            >
              <Download className="h-3.5 w-3.5" />
            </button>
          </li>
        ))}
      </ul>
    </WidgetCard>
  );
}
