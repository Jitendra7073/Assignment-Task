import { describe, expect, it } from 'vitest';
import { calculatePercentageChange } from './percentage.util.js';

describe('calculatePercentageChange', () => {
  it('computes positive percentage change accurately', () => {
    expect(calculatePercentageChange(150, 100)).toBe(50);
  });

  it('computes negative percentage change accurately', () => {
    expect(calculatePercentageChange(85, 100)).toBe(-15);
  });

  it('rounds to 2 decimal places', () => {
    expect(calculatePercentageChange(10, 3)).toBe(233.33);
  });

  it('returns 0 when both current and previous are 0', () => {
    expect(calculatePercentageChange(0, 0)).toBe(0);
  });

  it('returns 100 when previous is 0 and current is positive', () => {
    expect(calculatePercentageChange(25, 0)).toBe(100);
  });
});
