/** Schedule 1 from 2 January 2027 (full) and Schedule 1A (half-price) metropolitan myki fares. */

export type Zone = '1+2' | '2';
export type FareType = 'full' | 'concession' | 'youth';

export type DailyCaps = {
  weekday: number;
  weekend: number;
};

export type PassRates = {
  perDay: number;
};

export type FareBand = {
  money: DailyCaps;
  pass: PassRates;
};

export type FareSchedule = {
  '1+2': { full: FareBand; concession: FareBand };
  '2': { full: FareBand; concession: FareBand };
};

/** Schedule 1 rates from 2 January 2027 (Gazette S 762, Amending Conditions No. 11/2026). */
export const FULL_FARES: FareSchedule = {
  '1+2': {
    full: {
      money: { weekday: 11.6, weekend: 8.4 },
      pass: { perDay: 6.96 },
    },
    concession: {
      money: { weekday: 5.8, weekend: 4.2 },
      pass: { perDay: 3.48 },
    },
  },
  '2': {
    full: {
      money: { weekday: 7.4, weekend: 7.4 },
      pass: { perDay: 4.44 },
    },
    concession: {
      money: { weekday: 3.7, weekend: 3.7 },
      pass: { perDay: 2.22 },
    },
  },
};

/** Schedule 1A — 50% of the 2026 Schedule 1 rates (1 Jun 2026 – 1 Jan 2027 inclusive). */
export const HALF_FARES: FareSchedule = {
  '1+2': {
    full: {
      money: { weekday: 5.7, weekend: 4.0 },
      pass: { perDay: 3.42 },
    },
    concession: {
      money: { weekday: 2.85, weekend: 2.0 },
      pass: { perDay: 1.71 },
    },
  },
  '2': {
    full: {
      money: { weekday: 3.6, weekend: 3.6 },
      pass: { perDay: 2.16 },
    },
    concession: {
      money: { weekday: 1.8, weekend: 1.8 },
      pass: { perDay: 1.08 },
    },
  },
};

/** Paid days charged for a 365-day myki Pass (up to 40 free). */
export const PASS_365_PAID_DAYS = 325;

export const YOUTH_MYKI_CARD_COST = 5;

/** Practical buy-by deadline (Melbourne): end of 31 Dec 2026. */
export const HALF_PRICE_BUY_BY = new Date('2026-12-31T23:59:59+11:00');

export function pass365Cost(perDay: number): number {
  return roundCents(perDay * PASS_365_PAID_DAYS);
}

export function bandFor(
  schedule: FareSchedule,
  zone: Zone,
  fareType: Exclude<FareType, 'youth'>
): FareBand {
  return schedule[zone][fareType];
}

export function roundCents(amount: number): number {
  return Math.round(amount * 100) / 100;
}
