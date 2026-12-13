import { describe, expect, it } from 'vitest';
import {
  inputsFromSearchParams,
  searchParamsFromInputs,
} from '../src/urlState.ts';

describe('urlState', () => {
  it('round-trips inputs through search params', () => {
    const inputs = {
      fareType: 'concession' as const,
      turning18: false,
      zone: '2' as const,
      weekdayDaysPerWeek: 3,
      weekendDaysPerYear: 20,
      leaveWeeksPerYear: 6,
      includeSecondYear: false,
    };
    const restored = inputsFromSearchParams(searchParamsFromInputs(inputs));
    expect(restored).toEqual(inputs);
  });

  it('defaults year2 to on and weekends to 26 per year', () => {
    const restored = inputsFromSearchParams(new URLSearchParams());
    expect(restored.includeSecondYear).toBe(true);
    expect(restored.fareType).toBe('full');
    expect(restored.weekendDaysPerYear).toBe(26);
  });

  it('migrates legacy weekly weekends params', () => {
    const restored = inputsFromSearchParams(
      new URLSearchParams('weekends=0.5')
    );
    expect(restored.weekendDaysPerYear).toBe(26);
  });
});
