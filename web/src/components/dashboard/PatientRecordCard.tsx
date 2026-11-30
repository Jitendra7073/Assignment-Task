'use client';

import { WidgetCard } from '../common/WidgetCard';

const MOCK_RECORDS = [
  { name: 'James Carter', gender: 'Male', dept: 'Cardiology', lastVisit: '17 Jun 2025' },
  { name: 'Emily Davis', gender: 'Female', dept: 'Urology', lastVisit: '10 Jun 2025' },
  { name: 'Michael John', gender: 'Male', dept: 'Radiology', lastVisit: '22 May 2025' },
  { name: 'Olivia Miller', gender: 'Female', dept: 'ENT Surgery', lastVisit: '15 May 2025' },
  { name: 'David Smith', gender: 'Male', dept: 'Dermatology', lastVisit: '30 Apr 2025' },
];

export function PatientRecordCard() {
  return (
    <WidgetCard
      title="Patient Record"
      subtitle="Design mockup preview"
      action={
        <span
          title="No dedicated /patient-records endpoint in the 6 assignment APIs"
          className="rounded-md bg-amber-50 px-2 py-0.5 text-[10px] font-semibold text-amber-700 ring-1 ring-amber-200"
        >
          Mockup · No API
        </span>
      }
    >
      <div className="overflow-x-auto">
        <table className="w-full min-w-[440px] text-left text-xs">
          <thead>
            <tr className="border-b border-slate-100 font-semibold text-slate-500">
              <th className="pb-2.5 pr-3">Patient Name</th>
              <th className="pb-2.5 pr-3">Gender</th>
              <th className="pb-2.5 pr-3">Department</th>
              <th className="pb-2.5">Last Visit</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {MOCK_RECORDS.map((row) => (
              <tr key={row.name}>
                <td className="py-2.5 pr-3 font-medium text-slate-900">
                  {row.name}
                </td>
                <td className="py-2.5 pr-3 text-slate-600">{row.gender}</td>
                <td className="py-2.5 pr-3">
                  <span className="rounded-md bg-blue-50 px-2 py-0.5 text-[11px] font-medium text-blue-700">
                    {row.dept}
                  </span>
                </td>
                <td className="py-2.5 text-slate-500">{row.lastVisit}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </WidgetCard>
  );
}
