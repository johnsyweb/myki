import {
  calculate,
  type CalculatorInputs,
  type CalculatorResult,
} from '../src/calculate.ts';
import type { FareType, Zone } from '../src/fares.ts';
import { formatAud } from '../src/money.ts';
import {
  defaultInputs,
  inputsFromSearchParams,
  searchParamsFromInputs,
} from '../src/urlState.ts';

function requireElement<T extends Element>(selector: string): T {
  const el = document.querySelector(selector);
  if (!el) {
    throw new Error(`Missing element: ${selector}`);
  }
  return el as T;
}

function readInputs(): CalculatorInputs {
  const fare = requireElement<HTMLSelectElement>('#fare-type')
    .value as FareType;
  const zone = requireElement<HTMLSelectElement>('#zone').value as Zone;
  return {
    fareType: fare,
    turning18: requireElement<HTMLInputElement>('#turning18').checked,
    zone,
    weekdayDaysPerWeek: Number(
      requireElement<HTMLInputElement>('#weekdays').value
    ),
    weekendDaysPerYear: Number(
      requireElement<HTMLInputElement>('#weekends').value
    ),
    leaveWeeksPerYear: Number(requireElement<HTMLInputElement>('#leave').value),
    includeSecondYear: requireElement<HTMLInputElement>('#year2').checked,
  };
}

function writeInputs(inputs: CalculatorInputs): void {
  requireElement<HTMLSelectElement>('#fare-type').value = inputs.fareType;
  requireElement<HTMLInputElement>('#turning18').checked = inputs.turning18;
  requireElement<HTMLSelectElement>('#zone').value = inputs.zone;
  requireElement<HTMLInputElement>('#weekdays').value = String(
    inputs.weekdayDaysPerWeek
  );
  requireElement<HTMLInputElement>('#weekends').value = String(
    inputs.weekendDaysPerYear
  );
  requireElement<HTMLInputElement>('#leave').value = String(
    inputs.leaveWeeksPerYear
  );
  requireElement<HTMLInputElement>('#year2').checked = inputs.includeSecondYear;
  syncTurning18Visibility(inputs.fareType);
}

function syncTurning18Visibility(fareType: FareType): void {
  const row = requireElement<HTMLElement>('#turning18-row');
  row.hidden = fareType !== 'youth';
}

function deadlineCopy(result: CalculatorResult): string {
  if (!result.dealAvailable) {
    return 'Half-price lock-in has ended. Figures below use full Schedule 1 fares.';
  }
  if (result.daysUntilDeadline === 0) {
    return 'Last day to lock in half-price Pass rates (buy by midnight AEDT).';
  }
  return `${result.daysUntilDeadline} day${result.daysUntilDeadline === 1 ? '' : 's'} left to lock in half-price Pass rates (before 31 Dec 2026).`;
}

function renderDeadline(result: CalculatorResult): void {
  const banner = requireElement<HTMLElement>('#deadline-banner');
  banner.textContent = deadlineCopy(result);
  banner.classList.toggle('is-expired', !result.dealAvailable);
}

function renderVerdict(result: CalculatorResult): void {
  const root = requireElement<HTMLElement>('#verdict');
  root.dataset.kind = result.verdict;
  root.innerHTML = `
    <p class="verdict-kicker">Verdict</p>
    <h2>${result.headline}</h2>
    <p>${result.detail}</p>
  `;
}

function row(label: string, value: string, saving = false): string {
  const cls = saving ? ' class="saving"' : '';
  return `<tr><th scope="row">${label}</th><td${cls}>${value}</td></tr>`;
}

function comparisonHtml(result: CalculatorResult): string {
  if (result.verdict === 'youth') {
    return `<p>Buy a Youth myki for ${formatAud(result.youthCardCost)} and travel free. No Pass required.</p>`;
  }

  const y1 = result.year1;
  const rows = [
    row('Half-price 365-day Pass (lock in now)', formatAud(y1.halfPass)),
    row('Full-price 365-day Pass (after half-price)', formatAud(y1.fullPass)),
    row('myki Money at full 2027 rates (your year)', formatAud(y1.fullMoney)),
    row(
      'Saving vs full Money',
      formatAud(y1.vsFullMoneySaving),
      y1.vsFullMoneySaving > 0
    ),
    row(
      'Saving vs buying the Pass at full price',
      formatAud(y1.passLockInSaving),
      true
    ),
    row('Travel days modelled', String(result.travelDays.total)),
    row(
      'Break-even (full weekday caps)',
      String(result.breakEvenFullWeekdayDays)
    ),
  ];

  let html = `<table class="comparison-table"><tbody>${rows.join('')}</tbody></table>`;

  if (result.year2) {
    const twoPass = y1.halfPass * 2;
    const twoMoney = y1.fullMoney * 2;
    html += `<h3>Two-year lock-in</h3>
      <table class="comparison-table"><tbody>
        ${row('Two half-price Passes', formatAud(twoPass))}
        ${row('Two years of full myki Money', formatAud(twoMoney))}
        ${row('Saving', formatAud(twoMoney - twoPass), twoMoney - twoPass > 0)}
      </tbody></table>
      <p class="hint">The second Pass stays inactive until the first expires, and must still be activated within 12 months of its own purchase.</p>`;
  }

  return html;
}

function renderComparison(result: CalculatorResult): void {
  requireElement<HTMLElement>('#comparison-body').innerHTML =
    comparisonHtml(result);
}

function syncUrl(inputs: CalculatorInputs): void {
  const params = searchParamsFromInputs(inputs);
  const next = `${window.location.pathname}?${params.toString()}`;
  window.history.replaceState(null, '', next);
}

function refresh(): void {
  const inputs = readInputs();
  const result = calculate(inputs);
  renderDeadline(result);
  renderVerdict(result);
  renderComparison(result);
  syncUrl(inputs);
}

function onFormChange(event: Event): void {
  const target = event.target;
  if (target instanceof HTMLSelectElement && target.id === 'fare-type') {
    syncTurning18Visibility(target.value as FareType);
  }
  refresh();
}

function boot(): void {
  const params = new URLSearchParams(window.location.search);
  const inputs =
    params.toString() === '' ? defaultInputs() : inputsFromSearchParams(params);
  writeInputs(inputs);
  requireElement<HTMLFormElement>('#calculator').addEventListener(
    'input',
    onFormChange
  );
  requireElement<HTMLFormElement>('#calculator').addEventListener(
    'change',
    onFormChange
  );
  refresh();
}

boot();
