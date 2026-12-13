import { describe, expect, it } from 'vitest';
import { HALF_FARES, PASS_365_PAID_DAYS, pass365Cost } from '../src/fares.ts';

describe('pass365Cost', () => {
  it('prices Zone 1+2 full half-price Pass at $1,111.50', () => {
    expect(pass365Cost(HALF_FARES['1+2'].full.pass.perDay)).toBe(1111.5);
  });

  it('prices Zone 1+2 full Pass at 325 paid days', () => {
    expect(PASS_365_PAID_DAYS).toBe(325);
    expect(pass365Cost(6.84)).toBe(2223);
  });
});
