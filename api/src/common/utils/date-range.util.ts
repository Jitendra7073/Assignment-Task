export interface ResolvedDateRange {
  fromDate: Date;
  toDate: Date;
  prevFromDate: Date;
  prevToDate: Date;
  dayLabels: string[];
}

function toStartOfUtcDay(date: Date): Date {
  const d = new Date(date);
  d.setUTCHours(0, 0, 0, 0);
  return d;
}

function toEndOfUtcDay(date: Date): Date {
  const d = new Date(date);
  d.setUTCHours(23, 59, 59, 999);
  return d;
}

export function formatUtcDateKey(date: Date): string {
  return date.toISOString().slice(0, 10);
}

/**
 * Resolves [from, to] into UTC day boundaries, computes the immediately preceding
 * period of identical day-length, and enumerates YYYY-MM-DD day labels for [from, to].
 * Defaults to the last 7 days (inclusive of today) when from/to are omitted.
 */
export function resolveDateRange(from?: string, to?: string): ResolvedDateRange {
  const now = new Date();
  const rawTo = to ? new Date(to) : now;
  const rawFrom = from
    ? new Date(from)
    : new Date(rawTo.getTime() - 6 * 24 * 60 * 60 * 1000);

  const fromDate = toStartOfUtcDay(rawFrom);
  const toDate = toEndOfUtcDay(rawTo);

  const durationMs = toDate.getTime() - fromDate.getTime() + 1;
  const prevToDate = new Date(fromDate.getTime() - 1);
  const prevFromDate = new Date(prevToDate.getTime() - durationMs + 1);

  const dayLabels: string[] = [];
  const cursor = new Date(fromDate);
  while (cursor <= toDate) {
    dayLabels.push(formatUtcDateKey(cursor));
    cursor.setUTCDate(cursor.getUTCDate() + 1);
  }

  return {
    fromDate,
    toDate,
    prevFromDate,
    prevToDate,
    dayLabels,
  };
}
