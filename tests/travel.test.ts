import { describe, expect, it } from 'vitest';
import { annualTravelDays } from '../src/travel.ts';

describe('annualTravelDays', () => {
  it('applies leave to weekdays only', () => {
    const days = annualTravelDays({
      weekdayDaysPerWeek: 5,
      weekendDaysPerWeek: 1,
      leaveWeeksPerYear: 4,
    });
    expect(days.weekdays).toBe(5 * 48);
    expect(days.weekends).toBe(52);
    expect(days.total).toBe(240 + 52);
  });
});
