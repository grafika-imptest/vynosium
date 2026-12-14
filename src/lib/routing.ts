import type { PathKey } from "@/config/paths";
import { PATHS } from "@/config/paths";
import type {
  FinancingValue,
  GoalValue,
  HorizonValue,
  TimingValue,
} from "@/config/questions";

/**
 * Routing rules — brief kap. 6.
 *
 * The test "vybírá směr k prozkoumání, nevytváří posouzení investiční
 * vhodnosti ani schválení úvěru": it picks one main path and at most one
 * alternative, and raises flags that the result page turns into honest
 * caveats. No scoring, no implied approval.
 */

export type Answers = {
  goal: GoalValue | null;
  capital: number | null;
  horizon: HorizonValue | null;
  financing: FinancingValue | null;
  timing: TimingValue | null;
};

export const EMPTY_ANSWERS: Answers = {
  goal: null,
  capital: null,
  horizon: null,
  financing: null,
  timing: null,
};

export type RoutingFlags = {
  /** Money may be needed within a year — liquidity goes first (kap. 6). */
  liquidityWarning: boolean;
  /** Own money is under what any project in the offer needs (kap. 6). */
  belowOfferEntry: boolean;
  /** Reaches only the cheaper end of the offer (kap. 6). */
  smallerFlatOnly: boolean;
  /** Flip without enough for the whole project: model without a loan (kap. 6). */
  modelWithoutLoan: boolean;
  /** Capital / wealth have no verified model in MVP (kap. 6, kap. 11). */
  noVerifiedModel: boolean;
  /** "Zatím jen zjišťuji" — full result, form without pressure (kap. 6). */
  exploringOnly: boolean;
  /** Wants the highest possible financing, incl. up to 100 % (kap. 9.4). */
  wantsMaxFinancing: boolean;
  /** Buying without a mortgage, so the model runs unleveraged. */
  cashOnly: boolean;
  /** Asked for the options to be explained first (kap. 5, Q4). */
  needsFinancingExplainer: boolean;
};

export type RoutingResult = {
  main: PathKey;
  alternative: PathKey | null;
  /** One sentence assembled from the answers (kap. 11). */
  reason: string;
  flags: RoutingFlags;
  /** CRM priority from the timing answer (kap. 6, kap. 10.2). */
  crmPriority: "vysoká" | "střední" | "nízká";
};

/** When the goal is "Zatím nevím", the horizon decides (kap. 6). */
function deriveGoal(horizon: HorizonValue | null): PathKey {
  switch (horizon) {
    case "lt1":
    case "y1_3":
      return "flip";
    case "y3_5":
      return "capital";
    case "y5_10":
    case "gt10":
      return "income";
    default:
      return "income";
  }
}

/** At most one alternative, and never one that contradicts the flags. */
function pickAlternative(main: PathKey, flags: RoutingFlags): PathKey | null {
  if (flags.liquidityWarning) {
    // Nothing long-dated gets offered as a second option here.
    return main === "flip" ? null : "flip";
  }
  switch (main) {
    case "income":
      return "capital";
    case "capital":
      return "income";
    case "flip":
      return "income";
    case "wealth":
      return "income";
    default:
      return null;
  }
}

const GOAL_CLAUSE: Record<PathKey, string> = {
  income: "Chcete příjem z nájmu",
  capital: "Chcete, aby peníze pracovaly v čase",
  flip: "Chcete vydělat na rekonstrukci a prodeji",
  wealth: "Chcete postupně vlastnit víc nemovitostí",
};

const HORIZON_CLAUSE: Record<HorizonValue, string> = {
  lt1: "peníze můžete potřebovat už do roka",
  y1_3: "peníze můžete potřebovat za jeden až tři roky",
  y3_5: "peníze nebudete tři až pět let potřebovat",
  y5_10: "peníze nebudete pět až deset let potřebovat",
  gt10: "peníze nebudete deset let potřebovat",
  unsure: "horizont zatím necháváte otevřený",
};

const FINANCING_CLAUSE: Record<FinancingValue, string> = {
  own: "a nákup chcete pokrýt vlastními penězi",
  mortgage: "a počítáte s hypotékou",
  max: "a chcete využít co nejvyšší financování",
  explain: "a možnosti financování si chcete nejdřív projít",
};

const CRM_PRIORITY: Record<TimingValue, RoutingResult["crmPriority"]> = {
  m3: "vysoká",
  y1: "střední",
  later: "nízká",
  exploring: "nízká",
};

export type OfferBounds = {
  /** Lowest own-money requirement across the published offer. */
  minEntry: number | null;
  /** Median own-money requirement, used to spot "smaller flat only". */
  midEntry: number | null;
};

export function routeAnswers(answers: Answers, offer: OfferBounds): RoutingResult {
  const goal = answers.goal && answers.goal !== "unsure" ? answers.goal : deriveGoal(answers.horizon);
  const capital = answers.capital;

  const belowOfferEntry =
    capital !== null && offer.minEntry !== null && capital < offer.minEntry;
  const smallerFlatOnly =
    !belowOfferEntry &&
    capital !== null &&
    offer.midEntry !== null &&
    capital < offer.midEntry;

  const cashOnly = answers.financing === "own";
  const flags: RoutingFlags = {
    liquidityWarning: answers.horizon === "lt1",
    belowOfferEntry,
    smallerFlatOnly,
    modelWithoutLoan: goal === "flip" && (cashOnly || belowOfferEntry),
    noVerifiedModel: !PATHS[goal].hasVerifiedModel,
    exploringOnly: answers.timing === "exploring",
    wantsMaxFinancing: answers.financing === "max",
    cashOnly,
    needsFinancingExplainer: answers.financing === "explain",
  };

  const alternative = pickAlternative(goal, flags);

  const clauses: string[] = [GOAL_CLAUSE[goal]];
  if (answers.horizon) clauses.push(HORIZON_CLAUSE[answers.horizon]);
  if (answers.financing) clauses.push(FINANCING_CLAUSE[answers.financing]);
  const reason = `${clauses.join(", ").replace(/, a /, " a ")}.`;

  return {
    main: goal,
    alternative,
    reason,
    flags,
    crmPriority: answers.timing ? CRM_PRIORITY[answers.timing] : "nízká",
  };
}

/** Human-readable answer list for the CRM handoff and the result page. */
export function describeAnswers(answers: Answers): { label: string; value: string }[] {
  const out: { label: string; value: string }[] = [];
  if (answers.goal) {
    out.push({
      label: "Co má byt přinést",
      value: answers.goal === "unsure" ? "Zatím nevím" : PATHS[answers.goal].name,
    });
  }
  if (answers.capital !== null) {
    out.push({
      label: "Vlastní peníze",
      value: new Intl.NumberFormat("cs-CZ").format(answers.capital) + " Kč",
    });
  }
  if (answers.horizon) {
    out.push({ label: "Kdy mohou být peníze potřeba", value: HORIZON_CLAUSE[answers.horizon] });
  }
  if (answers.financing) {
    out.push({ label: "Financování", value: FINANCING_CLAUSE[answers.financing].replace(/^a /, "") });
  }
  if (answers.timing) {
    const map: Record<TimingValue, string> = {
      m3: "Do 3 měsíců",
      y1: "Během roku",
      later: "Za víc než rok",
      exploring: "Zatím jen zjišťuji",
    };
    out.push({ label: "Kdy chce investovat", value: map[answers.timing] });
  }
  return out;
}
