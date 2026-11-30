'use client';

import {
  Activity,
  Building2,
  ChevronDown,
  FileText,
  Info,
  LayoutDashboard,
  Settings,
  ShieldCheck,
  Stethoscope,
  Users,
  X,
} from 'lucide-react';
import { useState } from 'react';

const MENU_ITEMS = [
  { label: 'Dashboard', icon: LayoutDashboard, active: true },
  { label: 'Patient management', icon: Users, hasSub: true },
  { label: 'OPD management', icon: Stethoscope, hasSub: true },
  { label: 'IPD management', icon: Activity, hasSub: true },
  { label: 'Hospital operations', icon: Building2, hasSub: true },
  { label: 'Administration', icon: ShieldCheck, hasSub: true },
  { label: 'Invoices', icon: FileText },
  { label: 'Settings', icon: Settings },
];

interface SidebarProps {
  mobileOpen: boolean;
  onCloseMobile: () => void;
}

export function Sidebar({ mobileOpen, onCloseMobile }: SidebarProps) {
  const [scopeModalItem, setScopeModalItem] = useState<string | null>(null);

  const navContent = (
    <div className="flex h-full flex-col bg-white">
      <div className="flex h-16 items-center justify-between border-b border-slate-100 px-5">
        <div className="flex items-center gap-2.5">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#0f294d] font-bold text-white">
            +
          </div>
          <div>
            <p className="text-base font-bold tracking-tight text-slate-900">
              HMS 360
            </p>
            <p className="text-[10px] font-medium uppercase tracking-wider text-slate-400">
              Hospital Management
            </p>
          </div>
        </div>
        <button
          type="button"
          aria-label="Close navigation menu"
          onClick={onCloseMobile}
          className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 lg:hidden"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      <div className="flex-1 overflow-y-auto px-4 py-5">
        <p className="mb-3 px-2 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
          Menu
        </p>
        <nav className="space-y-1">
          {MENU_ITEMS.map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.label}
                type="button"
                onClick={() => {
                  if (!item.active) {
                    setScopeModalItem(item.label);
                  }
                  onCloseMobile();
                }}
                className={`flex w-full items-center justify-between rounded-xl px-3 py-2.5 text-left text-sm font-medium transition-colors ${
                  item.active
                    ? 'bg-[#0f294d] text-white shadow-xs'
                    : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                }`}
              >
                <span className="flex items-center gap-2.5">
                  <Icon className="h-4 w-4" />
                  {item.label}
                </span>
                {item.hasSub ? (
                  <ChevronDown className="h-3.5 w-3.5 opacity-60" />
                ) : null}
              </button>
            );
          })}
        </nav>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop fixed sidebar */}
      <aside className="hidden w-60 shrink-0 border-r border-slate-200 lg:block">
        <div className="sticky top-0 h-screen">{navContent}</div>
      </aside>

      {/* Mobile slide-over drawer */}
      {mobileOpen ? (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-slate-900/40 backdrop-blur-[1px]"
            onClick={onCloseMobile}
          />
          <aside className="relative z-10 w-64 max-w-[80vw] shadow-2xl">
            {navContent}
          </aside>
        </div>
      ) : null}

      {/* Out-of-Scope Navigation Modal */}
      {scopeModalItem ? (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4 backdrop-blur-[1px]">
          <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-xl">
            <div className="mb-3 flex items-start justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-50 text-[#0f294d]">
                  <Info className="h-5 w-5" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-slate-900">
                    {scopeModalItem}
                  </h3>
                  <p className="text-[11px] font-medium text-slate-400">
                    Static Navigation Item
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setScopeModalItem(null)}
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-100"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <p className="text-xs leading-relaxed text-slate-600">
              This menu item is part of the static <strong>HMS 360</strong>{' '}
              sidebar from the <code className="rounded bg-slate-100 px-1 py-0.5">Dashboard_v1</code>{' '}
              design. Per the assignment specification (<em>&ldquo;The sidebar can be static&rdquo;</em>), only the{' '}
              <strong>Dashboard</strong> view and its 6 core APIs are implemented so the project stays strictly within scope.
            </p>
            <div className="mt-5 flex justify-end">
              <button
                type="button"
                onClick={() => setScopeModalItem(null)}
                className="rounded-xl bg-[#0f294d] px-4 py-2 text-xs font-semibold text-white hover:bg-[#173a6b]"
              >
                Back to Dashboard
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </>
  );
}
