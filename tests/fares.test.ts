import { describe, expect, it } from 'vitest';
import {
  FULL_FARES,
  HALF_FARES,
  PASS_365_PAID_DAYS,
  pass365Cost,
} from '../src/fares.ts';

describe('pass365Cost', () => {
  it('prices Zone 1+2 full half-price Pass at $1,111.50', () => {
    expect(pass365Cost(HALF_FARES['1+2'].full.pass.perDay)).toBe(1111.5);
  });

  it('prices Zone 1+2 full Pass at 325 paid days', () => {
    expect(PASS_365_PAID_DAYS).toBe(325);
    expect(pass365Cost(6.96)).toBe(2262);
  });

  it('matches the yearly Pass prices gazetted for 2027', () => {
    const yearly = (zone: '1+2' | '2', fare: 'full' | 'concession'): number =>
      pass365Cost(FULL_FARES[zone][fare].pass.perDay);
    expect(yearly('1+2', 'full')).toBe(2262);
    expect(yearly('1+2', 'concession')).toBe(1131);
    expect(yearly('2', 'full')).toBe(1443);
    expect(yearly('2', 'concession')).toBe(721.5);
  });
});
