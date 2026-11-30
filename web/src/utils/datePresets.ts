export interface DateRange {
  from: string;
  to: string;
}

function toIsoDate(d: Date): string {
  return d.toISOString().slice(0, 10);
}

export function getLastNDaysRange(days: number): DateRange {
  const to = new Date();
  const from = new Date();
  from.setUTCDate(to.getUTCDate() - (days - 1));
  return {
    from: toIsoDate(from),
    to: toIsoDate(to),
  };
}
