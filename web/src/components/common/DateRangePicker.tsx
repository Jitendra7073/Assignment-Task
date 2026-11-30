'use client';

import { Calendar, ChevronDown, ChevronLeft, ChevronRight } from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import { getLastNDaysRange, type DateRange } from '../../utils/datePresets';

interface DateRangePickerProps {
  value: DateRange;
  onChange: (next: DateRange) => void;
}

const PRESETS = [
  { label: 'Last 7 Days', days: 7 },
  { label: 'Last 14 Days', days: 14 },
  { label: 'Last 30 Days', days: 30 },
  { label: 'Last 60 Days', days: 60 },
];

const WEEKDAYS = ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'];

function formatDisplayDate(iso: string): string {
  const date = new Date(`${iso}T00:00:00Z`);
  return new Intl.DateTimeFormat('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    timeZone: 'UTC',
  }).format(date);
}

function toIsoDate(year: number, monthIndex: number, day: number): string {
  const m = String(monthIndex + 1).padStart(2, '0');
  const d = String(day).padStart(2, '0');
  return `${year}-${m}-${d}`;
}

export function DateRangePicker({ value, onChange }: DateRangePickerProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [draftStart, setDraftStart] = useState<string | null>(null);
  const [viewDate, setViewDate] = useState(() => {
    const d = new Date(`${value.to}T00:00:00Z`);
    return { year: d.getUTCFullYear(), month: d.getUTCMonth() };
  });

  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        setIsOpen(false);
        setDraftStart(null);
      }
    };
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setIsOpen(false);
        setDraftStart(null);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, []);

  const monthLabel = useMemo(() => {
    const d = new Date(Date.UTC(viewDate.year, viewDate.month, 1));
    return new Intl.DateTimeFormat('en-US', {
      month: 'long',
      year: 'numeric',
      timeZone: 'UTC',
    }).format(d);
  }, [viewDate]);

  const calendarDays = useMemo(() => {
    const firstDay = new Date(Date.UTC(viewDate.year, viewDate.month, 1));
    const startWeekday = firstDay.getUTCDay();
    const daysInMonth = new Date(
      Date.UTC(viewDate.year, viewDate.month + 1, 0),
    ).getUTCDate();

    const cells: (string | null)[] = [];
    for (let i = 0; i < startWeekday; i++) cells.push(null);
    for (let d = 1; d <= daysInMonth; d++) {
      cells.push(toIsoDate(viewDate.year, viewDate.month, d));
    }
    return cells;
  }, [viewDate]);

  const shiftMonth = (delta: number) => {
    setViewDate((prev) => {
      const next = new Date(Date.UTC(prev.year, prev.month + delta, 1));
      return { year: next.getUTCFullYear(), month: next.getUTCMonth() };
    });
  };

  const handleDayClick = (iso: string) => {
    if (!draftStart) {
      setDraftStart(iso);
      return;
    }

    if (iso < draftStart) {
      onChange({ from: iso, to: draftStart });
    } else {
      onChange({ from: draftStart, to: iso });
    }
    setDraftStart(null);
    setIsOpen(false);
  };

  const activeFrom = draftStart ?? value.from;
  const activeTo = draftStart ?? value.to;

  return (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        aria-expanded={isOpen}
        onClick={() => setIsOpen((prev) => !prev)}
        className={`flex items-center gap-2.5 rounded-xl border bg-white px-3.5 py-2 text-xs font-semibold shadow-xs transition-colors ${
          isOpen
            ? 'border-[#0f294d] text-[#0f294d] ring-2 ring-[#0f294d]/10'
            : 'border-slate-200 text-slate-700 hover:border-slate-300'
        }`}
      >
        <Calendar className="h-4 w-4 text-[#0f294d]" />
        <span>
          {formatDisplayDate(value.from)} – {formatDisplayDate(value.to)}
        </span>
        <ChevronDown
          className={`h-3.5 w-3.5 text-slate-400 transition-transform ${
            isOpen ? 'rotate-180 text-[#0f294d]' : ''
          }`}
        />
      </button>

      {isOpen ? (
        <div className="absolute right-0 z-50 mt-2 w-80 rounded-2xl border border-slate-200 bg-white p-4 shadow-xl sm:w-[340px]">
          <div className="mb-3 flex flex-wrap gap-1.5 border-b border-slate-100 pb-3">
            {PRESETS.map((p) => {
              const presetRange = getLastNDaysRange(p.days);
              const isActive =
                !draftStart &&
                presetRange.from === value.from &&
                presetRange.to === value.to;
              return (
                <button
                  key={p.label}
                  type="button"
                  onClick={() => {
                    setDraftStart(null);
                    onChange(presetRange);
                    setIsOpen(false);
                  }}
                  className={`rounded-lg px-2.5 py-1 text-[11px] font-semibold transition-colors ${
                    isActive
                      ? 'bg-[#0f294d] text-white'
                      : 'bg-slate-100 text-slate-600 hover:bg-slate-200/70'
                  }`}
                >
                  {p.label}
                </button>
              );
            })}
          </div>

          <div className="mb-2 flex items-center justify-between">
            <button
              type="button"
              aria-label="Previous month"
              onClick={() => shiftMonth(-1)}
              className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <span className="text-xs font-bold text-slate-800">
              {monthLabel}
            </span>
            <button
              type="button"
              aria-label="Next month"
              onClick={() => shiftMonth(1)}
              className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>

          <div className="grid grid-cols-7 gap-1 text-center text-[10px] font-semibold uppercase text-slate-400">
            {WEEKDAYS.map((day) => (
              <div key={day} className="py-1">
                {day}
              </div>
            ))}
          </div>

          <div className="grid grid-cols-7 gap-1 text-center">
            {calendarDays.map((iso, idx) => {
              if (!iso) return <div key={`empty-${idx}`} />;
              const isStartOrEnd = iso === activeFrom || iso === activeTo;
              const isInRange = iso > activeFrom && iso < activeTo;
              const dayNum = Number(iso.slice(8, 10));

              return (
                <button
                  key={iso}
                  type="button"
                  onClick={() => handleDayClick(iso)}
                  className={`h-8 rounded-lg text-xs font-medium transition-colors ${
                    isStartOrEnd
                      ? 'bg-[#0f294d] font-bold text-white'
                      : isInRange
                        ? 'bg-blue-50 text-[#0f294d]'
                        : 'text-slate-700 hover:bg-slate-100'
                  }`}
                >
                  {dayNum}
                </button>
              );
            })}
          </div>

          <p className="mt-3 text-center text-[11px] text-slate-400">
            {draftStart
              ? `Start: ${formatDisplayDate(draftStart)} — select end date`
              : 'Click a start date and end date, or pick a preset'}
          </p>
        </div>
      ) : null}
    </div>
  );
}
