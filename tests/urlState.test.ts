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
      weekendDaysPerWeek: 1,
      leaveWeeksPerYear: 6,
      includeSecondYear: false,
    };
    const restored = inputsFromSearchParams(searchParamsFromInputs(inputs));
    expect(restored).toEqual(inputs);
  });

  it('defaults year2 to on', () => {
    const restored = inputsFromSearchParams(new URLSearchParams());
    expect(restored.includeSecondYear).toBe(true);
    expect(restored.fareType).toBe('full');
  });
});
