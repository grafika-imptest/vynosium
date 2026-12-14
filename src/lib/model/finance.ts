/**
 * Investment model — brief kap. 9.
 *
 * Every parameter arrives from configuration (src/config/model.ts); this
 * module only does arithmetic. Acceptance values that this must reproduce
 * are listed in kap. 9.6 and are asserted by scripts/verify-model.mjs.
 *
 * Deliberate properties:
 *  - Rent and costs step up once every 12 months (not continuously).
 *  - The stress scenario loses the 12th month's rent each year.
 *  - Sale happens at the end of the horizon, less selling costs.
 *  - The headline result is cash, and the rate is the IRR of the monthly
 *    flows — not a simple ratio, because the operating flows arrive early
 *    and a ratio would understate them.
 */

export type ScenarioKey = "stress" | "adverse" | "stable" | "favourable";

export type ScenarioConfig = {
  key: ScenarioKey;
  /** Shown to visitors. */
  label: string;
  /** Annual change of the property price, e.g. -0.02. */
  priceGrowth: number;
  /** Months per year with no rent received. */
  vacantMonthsPerYear: number;
};

export type ModelParams = {
  price: number;
  /** 0.7 | 0.8 — share of the price covered by the mortgage. */
  ltv: number;
  annualRate: number;
  termYears: number;
  rentMonthly: number;
  costsMonthly: number;
  /** Annual step-up applied to both rent and costs, e.g. 0.02. */
  indexation: number;
  /** Share of the price paid on top as acquisition costs, e.g. 0.03. */
  entryCostRate: number;
  /** Share of the sale price deducted on exit, e.g. 0.03. */
  sellCostRate: number;
  horizonYears: number;
};

export type ScenarioResult = {
  key: ScenarioKey;
  label: string;
  /** Property price at the end of the horizon. */
  exitPrice: number;
  /** Exit price less selling costs. */
  exitNet: number;
  /** Operating cash kept over the whole horizon, after mortgage payments. */
  operatingSurplus: number;
  /** Cash result over the horizon, after repaying the loan and own money. */
  totalResult: number;
  /** Annualised IRR of the monthly flows, e.g. 0.042. Null if unsolvable. */
  annualReturn: number | null;
};

export type ModelResult = {
  loan: number;
  /** Down payment plus acquisition costs — the cash actually needed. */
  ownMoney: number;
  monthlyPayment: number;
  rentMonthly: number;
  costsMonthly: number;
  /** rent − costs − payment in the first year. Negative means topping up. */
  monthlyRemainderFirstYear: number;
  loanBalanceAtHorizon: number;
  scenarios: Record<ScenarioKey, ScenarioResult>;
  /** The scenario the headline figures come from. */
  main: ScenarioResult;
};

/** Monthly annuity payment for a loan. */
export function annuityPayment(principal: number, annualRate: number, termYears: number): number {
  const i = annualRate / 12;
  const n = Math.round(termYears * 12);
  if (principal <= 0) return 0;
  if (i === 0) return principal / n;
  return (principal * i) / (1 - Math.pow(1 + i, -n));
}

/** Outstanding balance after `monthsPaid` payments of an annuity loan. */
export function remainingBalance(
  principal: number,
  annualRate: number,
  termYears: number,
  monthsPaid: number
): number {
  const i = annualRate / 12;
  const n = Math.round(termYears * 12);
  const k = Math.min(Math.round(monthsPaid), n);
  if (principal <= 0) return 0;
  if (i === 0) return principal * (1 - k / n);
  const growth = Math.pow(1 + i, n);
  const grown = Math.pow(1 + i, k);
  return (principal * (growth - grown)) / (growth - 1);
}

/**
 * IRR of a monthly cash-flow series, annualised. Bisection rather than
 * Newton: the flows can change sign more than once (a topped-up year
 * followed by a large sale), and bisection cannot diverge on those.
 */
export function monthlyIrrAnnualised(flows: number[]): number | null {
  const npv = (rate: number) =>
    flows.reduce((sum, flow, index) => sum + flow / Math.pow(1 + rate, index), 0);

  let low = -0.9 / 12;
  let high = 1.0;
  let npvLow = npv(low);
  let npvHigh = npv(high);
  if (!Number.isFinite(npvLow) || !Number.isFinite(npvHigh)) return null;
  if (npvLow * npvHigh > 0) return null;

  for (let step = 0; step < 200; step++) {
    const mid = (low + high) / 2;
    const npvMid = npv(mid);
    if (npvMid === 0) {
      low = mid;
      high = mid;
      break;
    }
    if (npvLow * npvMid < 0) {
      high = mid;
      npvHigh = npvMid;
    } else {
      low = mid;
      npvLow = npvMid;
    }
  }
  const monthly = (low + high) / 2;
  const annual = Math.pow(1 + monthly, 12) - 1;
  return Number.isFinite(annual) ? annual : null;
}

function runScenario(params: ModelParams, scenario: ScenarioConfig, base: {
  loan: number;
  ownMoney: number;
  payment: number;
  balance: number;
}): ScenarioResult {
  const months = Math.round(params.horizonYears * 12);
  const flows: number[] = [-base.ownMoney];
  let operatingSurplus = 0;

  for (let month = 1; month <= months; month++) {
    const yearIndex = Math.floor((month - 1) / 12);
    const monthInYear = ((month - 1) % 12) + 1;
    const factor = Math.pow(1 + params.indexation, yearIndex);

    // The stress case loses the last month of each year's rent.
    const vacant = monthInYear > 12 - scenario.vacantMonthsPerYear;
    const rent = vacant ? 0 : params.rentMonthly * factor;
    const costs = params.costsMonthly * factor;

    const operating = rent - costs - base.payment;
    operatingSurplus += operating;
    flows.push(operating);
  }

  const exitPrice = params.price * Math.pow(1 + scenario.priceGrowth, params.horizonYears);
  const exitNet = exitPrice * (1 - params.sellCostRate);
  flows[flows.length - 1] += exitNet - base.balance;

  const totalResult = operatingSurplus + exitNet - base.balance - base.ownMoney;

  return {
    key: scenario.key,
    label: scenario.label,
    exitPrice,
    exitNet,
    operatingSurplus,
    totalResult,
    annualReturn: monthlyIrrAnnualised(flows),
  };
}

export function computeModel(params: ModelParams, scenarios: ScenarioConfig[]): ModelResult {
  const loan = params.price * params.ltv;
  const ownMoney = params.price * (1 - params.ltv) + params.price * params.entryCostRate;
  const payment = annuityPayment(loan, params.annualRate, params.termYears);
  const balance = remainingBalance(
    loan,
    params.annualRate,
    params.termYears,
    params.horizonYears * 12
  );

  const base = { loan, ownMoney, payment, balance };
  const results = {} as Record<ScenarioKey, ScenarioResult>;
  for (const scenario of scenarios) {
    results[scenario.key] = runScenario(params, scenario, base);
  }

  return {
    loan,
    ownMoney,
    monthlyPayment: payment,
    rentMonthly: params.rentMonthly,
    costsMonthly: params.costsMonthly,
    monthlyRemainderFirstYear: params.rentMonthly - params.costsMonthly - payment,
    loanBalanceAtHorizon: balance,
    scenarios: results,
    main: results.stable,
  };
}

/**
 * Largest property price a given amount of own money reaches, including
 * the acquisition costs that come out of the same pocket (brief kap. 5):
 * own = price × (1 − ltv) + price × entryCostRate.
 */
export function affordablePrice(ownMoney: number, ltv: number, entryCostRate: number): number {
  const share = 1 - ltv + entryCostRate;
  if (share <= 0) return 0;
  return ownMoney / share;
}
