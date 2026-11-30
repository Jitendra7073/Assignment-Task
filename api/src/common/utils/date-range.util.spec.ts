import { describe, expect, it } from 'vitest';
import { resolveDateRange } from './date-range.util.js';

describe('resolveDateRange', () => {
  it('resolves a 7-day range and an equal-length previous 7-day period', () => {
    const { fromDate, toDate, prevFromDate, prevToDate, dayLabels } =
      resolveDateRange('2026-05-25', '2026-05-31');

    expect(fromDate.toISOString()).toBe('2026-05-25T00:00:00.000Z');
    expect(toDate.toISOString()).toBe('2026-05-31T23:59:59.999Z');
    expect(prevFromDate.toISOString()).toBe('2026-05-18T00:00:00.000Z');
    expect(prevToDate.toISOString()).toBe('2026-05-24T23:59:59.999Z');
    expect(dayLabels).toEqual([
      '2026-05-25',
      '2026-05-26',
      '2026-05-27',
      '2026-05-28',
      '2026-05-29',
      '2026-05-30',
      '2026-05-31',
    ]);
  });
});
