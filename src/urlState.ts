import type { CalculatorInputs } from './calculate.ts';
import type { FareType, Zone } from './fares.ts';

const DEFAULTS: CalculatorInputs = {
  fareType: 'full',
  turning18: false,
  zone: '1+2',
  weekdayDaysPerWeek: 5,
  weekendDaysPerYear: 26,
  leaveWeeksPerYear: 4,
  includeSecondYear: true,
};

function parseNumber(value: string | null, fallback: number): number {
  if (value === null || value === '') {
    return fallback;
  }
  const n = Number(value);
  return Number.isFinite(n) ? n : fallback;
}

function parseFareType(value: string | null): FareType {
  if (value === 'concession' || value === 'youth' || value === 'full') {
    return value;
  }
  return DEFAULTS.fareType;
}

function parseZone(value: string | null): Zone {
  if (value === '2' || value === '1+2') {
    return value;
  }
  return DEFAULTS.zone;
}

function clamp(n: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, n));
}

function fromLegacyWeeklyWeekends(value: string): number {
  const n = parseNumber(value, DEFAULTS.weekendDaysPerYear);
  if (n <= 2) {
    return clamp(n * 52, 0, 104);
  }
  return clamp(n, 0, 104);
}

/** Accept yearly `weekendDays`, or legacy weekly `weekends` (≤2 → ×52). */
function parseWeekendDaysPerYear(params: URLSearchParams): number {
  const yearly = params.get('weekendDays');
  if (yearly !== null && yearly !== '') {
    return clamp(parseNumber(yearly, DEFAULTS.weekendDaysPerYear), 0, 104);
  }

  const legacy = params.get('weekends');
  if (legacy === null || legacy === '') {
    return DEFAULTS.weekendDaysPerYear;
  }

  return fromLegacyWeeklyWeekends(legacy);
}

export function defaultInputs(): CalculatorInputs {
  return { ...DEFAULTS };
}

export function inputsFromSearchParams(
  params: URLSearchParams
): CalculatorInputs {
  return {
    fareType: parseFareType(params.get('fare')),
    turning18: params.get('turning18') === '1',
    zone: parseZone(params.get('zone')),
    weekdayDaysPerWeek: clamp(
      parseNumber(params.get('weekdays'), DEFAULTS.weekdayDaysPerWeek),
      0,
      5
    ),
    weekendDaysPerYear: parseWeekendDaysPerYear(params),
    leaveWeeksPerYear: clamp(
      parseNumber(params.get('leave'), DEFAULTS.leaveWeeksPerYear),
      0,
      52
    ),
    includeSecondYear: params.get('year2') !== '0',
  };
}

export function searchParamsFromInputs(
  inputs: CalculatorInputs
): URLSearchParams {
  const params = new URLSearchParams();
  params.set('fare', inputs.fareType);
  params.set('zone', inputs.zone);
  params.set('weekdays', String(inputs.weekdayDaysPerWeek));
  params.set('weekendDays', String(inputs.weekendDaysPerYear));
  params.set('leave', String(inputs.leaveWeeksPerYear));
  params.set('year2', inputs.includeSecondYear ? '1' : '0');
  if (inputs.fareType === 'youth') {
    params.set('turning18', inputs.turning18 ? '1' : '0');
  }
  return params;
}
