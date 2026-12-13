import { describe, expect, it } from 'vitest';
import { annualTravelDays } from '../src/travel.ts';

describe('annualTravelDays', () => {
  it('applies leave to weekdays only and uses yearly weekend days', () => {
    const days = annualTravelDays({
      weekdayDaysPerWeek: 5,
      weekendDaysPerYear: 26,
      leaveWeeksPerYear: 4,
    });
    expect(days.weekdays).toBe(5 * 48);
    expect(days.weekends).toBe(26);
    expect(days.total).toBe(240 + 26);
  });
});
