/**
 * Calculates percentage change from a previous period value to the current period value.
 * Guards against division by zero:
 * - previous === 0 && current === 0 => 0
 * - previous === 0 && current > 0  => 100
 * - previous === 0 && current < 0  => -100
 */
export function calculatePercentageChange(
  current: number,
  previous: number,
): number {
  if (previous === 0) {
    if (current === 0) return 0;
    return current > 0 ? 100 : -100;
  }

  return Number((((current - previous) / previous) * 100).toFixed(2));
}
