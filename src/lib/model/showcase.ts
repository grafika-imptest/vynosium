import { LTV_VARIANTS, MODEL_DEFAULTS, SCENARIOS, type LtvKey } from "@/config/model";
import { computeModel, type ModelResult } from "@/lib/model/finance";

/**
 * The illustrative example from kap. 9.5, computed rather than hard-coded
 * so the figures on the intro, the result and the financing page can never
 * drift apart from each other or from the calculator.
 */
export function showcaseModel(ltvKey: LtvKey = "ltv70"): ModelResult {
  const variant = LTV_VARIANTS.find((v) => v.key === ltvKey) ?? LTV_VARIANTS[0];
  return computeModel({ ...MODEL_DEFAULTS, ltv: variant.ltv }, SCENARIOS);
}

/** Model for a concrete project from the catalogue, when it has one. */
export function projectModel(
  input: { price: number; rentMonthly: number; costsMonthly: number },
  ltvKey: LtvKey
): ModelResult {
  const variant = LTV_VARIANTS.find((v) => v.key === ltvKey) ?? LTV_VARIANTS[0];
  return computeModel(
    {
      ...MODEL_DEFAULTS,
      price: input.price,
      rentMonthly: input.rentMonthly,
      costsMonthly: input.costsMonthly,
      ltv: variant.ltv,
    },
    SCENARIOS
  );
}
