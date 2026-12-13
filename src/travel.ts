export type TravelPattern = {
  weekdayDaysPerWeek: number;
  weekendDaysPerYear: number;
  leaveWeeksPerYear: number;
};

export type AnnualTravelDays = {
  weekdays: number;
  weekends: number;
  total: number;
};

const WEEKS_PER_YEAR = 52;

export function annualTravelDays(pattern: TravelPattern): AnnualTravelDays {
  const commutingWeeks = Math.max(
    0,
    WEEKS_PER_YEAR - pattern.leaveWeeksPerYear
  );
  const weekdays = pattern.weekdayDaysPerWeek * commutingWeeks;
  const weekends = pattern.weekendDaysPerYear;
  return {
    weekdays,
    weekends,
    total: weekdays + weekends,
  };
}
