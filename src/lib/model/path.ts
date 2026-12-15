import type { ModelParams, ScenarioConfig } from "@/lib/model/finance";
import { annuityPayment, remainingBalance } from "@/lib/model/finance";

/**
 * Long-term development of one scenario, year by year — what the investor
 * would hold if the flat were sold at the end of year k:
 *
 *   result(k) = Σ operating surplus of months 1..12k
 *             + price × (1 + growth)^k × (1 − sell costs)
 *             − loan balance after 12k payments
 *             − own money
 *
 * It is derived from exactly the same inputs and the same month loop as
 * `computeModel` (finance.ts is left untouched), so result(horizon) equals
 * the scenario's totalResult to the crown. scripts/verify-model.mjs checks
 * that equality for every scenario and both LTV variants.
 *
 * Year 0 is negative on purpose: it is the entry and selling costs, which
 * is the honest starting point of any property investment.
 */
export function yearlyPath(params: ModelParams, scenario: ScenarioConfig): number[] {
  const loan = params.price * params.ltv;
  const ownMoney = params.price * (1 - params.ltv) + params.price * params.entryCostRate;
  const payment = annuityPayment(loan, params.annualRate, params.termYears);

  const values: number[] = [];
  let operating = 0;
  for (let year = 0; year <= params.horizonYears; year++) {
    if (year > 0) {
      const factor = Math.pow(1 + params.indexation, year - 1);
      for (let monthInYear = 1; monthInYear <= 12; monthInYear++) {
        const vacant = monthInYear > 12 - scenario.vacantMonthsPerYear;
        const rent = vacant ? 0 : params.rentMonthly * factor;
        operating += rent - params.costsMonthly * factor - payment;
      }
    }
    const exitNet = params.price * Math.pow(1 + scenario.priceGrowth, year) * (1 - params.sellCostRate);
    const balance = remainingBalance(loan, params.annualRate, params.termYears, year * 12);
    values.push(operating + exitNet - balance - ownMoney);
  }
  return values;
}
