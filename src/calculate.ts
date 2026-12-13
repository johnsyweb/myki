import {
  FULL_FARES,
  HALF_FARES,
  HALF_PRICE_BUY_BY,
  YOUTH_MYKI_CARD_COST,
  bandFor,
  pass365Cost,
  roundCents,
  type FareType,
  type Zone,
} from './fares.ts';
import { formatAud } from './money.ts';
import { annualTravelDays, type TravelPattern } from './travel.ts';

export type CalculatorInputs = TravelPattern & {
  fareType: FareType;
  turning18: boolean;
  zone: Zone;
  includeSecondYear: boolean;
  asOf?: Date;
};

export type VerdictKind = 'buy' | 'skip' | 'youth' | 'expired';

export type YearCosts = {
  halfPass: number;
  fullPass: number;
  fullMoney: number;
  halfMoney: number;
  passLockInSaving: number;
  vsFullMoneySaving: number;
};

export type CalculatorResult = {
  verdict: VerdictKind;
  headline: string;
  detail: string;
  travelDays: ReturnType<typeof annualTravelDays>;
  year1: YearCosts;
  year2: YearCosts | null;
  breakEvenFullWeekdayDays: number;
  dealAvailable: boolean;
  daysUntilDeadline: number;
  youthCardCost: number;
};

type AdultFare = Exclude<FareType, 'youth'>;

function moneyCost(
  days: ReturnType<typeof annualTravelDays>,
  weekday: number,
  weekend: number
): number {
  return roundCents(days.weekdays * weekday + days.weekends * weekend);
}

function yearCosts(
  zone: Zone,
  fareType: AdultFare,
  days: ReturnType<typeof annualTravelDays>
): YearCosts {
  const half = bandFor(HALF_FARES, zone, fareType);
  const full = bandFor(FULL_FARES, zone, fareType);
  const halfPass = pass365Cost(half.pass.perDay);
  const fullPass = pass365Cost(full.pass.perDay);
  const fullMoney = moneyCost(days, full.money.weekday, full.money.weekend);
  const halfMoney = moneyCost(days, half.money.weekday, half.money.weekend);
  return {
    halfPass,
    fullPass,
    fullMoney,
    halfMoney,
    passLockInSaving: roundCents(fullPass - halfPass),
    vsFullMoneySaving: roundCents(fullMoney - halfPass),
  };
}

function daysUntil(deadline: Date, asOf: Date): number {
  return Math.ceil((deadline.getTime() - asOf.getTime()) / 86_400_000);
}

function resolveAdultFare(
  fareType: FareType,
  turning18: boolean
): AdultFare | null {
  if (fareType === 'youth') {
    return turning18 ? 'full' : null;
  }
  return fareType;
}

function youthResult(
  dealAvailable: boolean,
  daysLeft: number
): CalculatorResult {
  return {
    verdict: 'youth',
    headline: 'Skip the Pass — get a Youth myki',
    detail:
      'Ages 5–17 travel free on Victorian public transport with a $5 Youth myki. A 365-day Pass is not worth it unless you are about to turn 18 and need adult fares.',
    travelDays: { weekdays: 0, weekends: 0, total: 0 },
    year1: {
      halfPass: 0,
      fullPass: 0,
      fullMoney: 0,
      halfMoney: 0,
      passLockInSaving: 0,
      vsFullMoneySaving: 0,
    },
    year2: null,
    breakEvenFullWeekdayDays: 0,
    dealAvailable,
    daysUntilDeadline: daysLeft,
    youthCardCost: YOUTH_MYKI_CARD_COST,
  };
}

function buyDetail(costs: YearCosts, totalDays: number): string {
  return `A half-price 365-day Pass beats a year of myki Money at full 2027 rates for your ${totalDays} travel days, and locks in ${formatAud(costs.passLockInSaving)} off the full Pass price.`;
}

function skipDetail(costs: YearCosts, breakEven: number): string {
  return `At your travel pattern, myki Money at full rates (${formatAud(costs.fullMoney)}) still costs less than a half-price Pass (${formatAud(costs.halfPass)}). Break-even is about ${breakEven} full weekday daily caps.`;
}

function expiredDetail(costs: YearCosts): string {
  return `Half-price lock-in has ended. A full-price 365-day Pass is ${formatAud(costs.fullPass)}; myki Money for your year is about ${formatAud(costs.fullMoney)}.`;
}

function baseResult(
  days: ReturnType<typeof annualTravelDays>,
  year1: YearCosts,
  year2: YearCosts | null,
  breakEven: number,
  dealAvailable: boolean,
  daysLeft: number
): Omit<CalculatorResult, 'verdict' | 'headline' | 'detail'> {
  return {
    travelDays: days,
    year1,
    year2,
    breakEvenFullWeekdayDays: breakEven,
    dealAvailable,
    daysUntilDeadline: daysLeft,
    youthCardCost: YOUTH_MYKI_CARD_COST,
  };
}

function expiredResult(
  days: ReturnType<typeof annualTravelDays>,
  year1: YearCosts,
  year2: YearCosts | null,
  breakEvenFull: number,
  daysLeft: number
): CalculatorResult {
  const skipPass = year1.fullMoney < year1.fullPass;
  return {
    ...baseResult(days, year1, year2, breakEvenFull, false, daysLeft),
    verdict: 'expired',
    headline: skipPass ? 'Skip the Pass' : 'Consider a full-price Pass',
    detail: expiredDetail(year1),
  };
}

function dealResult(
  days: ReturnType<typeof annualTravelDays>,
  year1: YearCosts,
  year2: YearCosts | null,
  breakEvenHalf: number,
  daysLeft: number
): CalculatorResult {
  const shouldBuy = year1.vsFullMoneySaving > 0;
  return {
    ...baseResult(days, year1, year2, breakEvenHalf, true, daysLeft),
    verdict: shouldBuy ? 'buy' : 'skip',
    headline: shouldBuy ? 'Buy it' : 'Skip it',
    detail: shouldBuy
      ? buyDetail(year1, days.total)
      : skipDetail(year1, breakEvenHalf),
  };
}

function activeResult(
  inputs: CalculatorInputs,
  fareType: AdultFare,
  dealAvailable: boolean,
  daysLeft: number
): CalculatorResult {
  const days = annualTravelDays(inputs);
  const year1 = yearCosts(inputs.zone, fareType, days);
  const year2 = inputs.includeSecondYear ? year1 : null;
  const fullWeekday = bandFor(FULL_FARES, inputs.zone, fareType).money.weekday;
  const breakEvenHalf = Math.ceil(year1.halfPass / fullWeekday);
  const breakEvenFull = Math.ceil(year1.fullPass / fullWeekday);

  if (!dealAvailable) {
    return expiredResult(days, year1, year2, breakEvenFull, daysLeft);
  }

  return dealResult(days, year1, year2, breakEvenHalf, daysLeft);
}

export function calculate(inputs: CalculatorInputs): CalculatorResult {
  const asOf = inputs.asOf ?? new Date();
  const daysLeft = daysUntil(HALF_PRICE_BUY_BY, asOf);
  const dealAvailable = daysLeft >= 0;
  const adult = resolveAdultFare(inputs.fareType, inputs.turning18);

  if (adult === null) {
    return youthResult(dealAvailable, daysLeft);
  }

  return activeResult(inputs, adult, dealAvailable, daysLeft);
}
