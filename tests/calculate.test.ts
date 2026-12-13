import { describe, expect, it } from 'vitest';
import { calculate } from '../src/calculate.ts';

const officeCommuter = {
  fareType: 'full' as const,
  turning18: false,
  zone: '1+2' as const,
  weekdayDaysPerWeek: 5,
  weekendDaysPerWeek: 0.5,
  leaveWeeksPerYear: 4,
  includeSecondYear: true,
  asOf: new Date('2026-12-13T12:00:00+11:00'),
};

describe('calculate', () => {
  it('recommends buying for a typical full-fare office commute', () => {
    const result = calculate(officeCommuter);
    expect(result.verdict).toBe('buy');
    expect(result.year1.halfPass).toBe(1111.5);
    expect(result.year1.fullPass).toBe(2223);
    expect(result.year1.vsFullMoneySaving).toBeGreaterThan(0);
    expect(result.year2).not.toBeNull();
  });

  it('recommends Youth myki for under-18s', () => {
    const result = calculate({
      ...officeCommuter,
      fareType: 'youth',
      turning18: false,
    });
    expect(result.verdict).toBe('youth');
    expect(result.youthCardCost).toBe(5);
  });

  it('treats turning-18 Youth as full fare', () => {
    const result = calculate({
      ...officeCommuter,
      fareType: 'youth',
      turning18: true,
    });
    expect(result.verdict).toBe('buy');
    expect(result.year1.halfPass).toBe(1111.5);
  });

  it('skips the Pass for rare travellers', () => {
    const result = calculate({
      ...officeCommuter,
      weekdayDaysPerWeek: 1,
      weekendDaysPerWeek: 0,
      leaveWeeksPerYear: 0,
    });
    expect(result.verdict).toBe('skip');
  });

  it('flips to expired mode after the deadline', () => {
    const result = calculate({
      ...officeCommuter,
      asOf: new Date('2027-01-02T12:00:00+11:00'),
    });
    expect(result.verdict).toBe('expired');
    expect(result.dealAvailable).toBe(false);
  });
});
