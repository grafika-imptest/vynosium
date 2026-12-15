import type { ScenarioConfig } from "@/lib/model/finance";

/**
 * Model configuration — brief kap. 9.
 *
 * Two separate things live here on purpose:
 *
 *  1. MODEL_DEFAULTS — the illustrative example the brief itself supplies
 *     in kap. 9.5 ("Čísla v této kapitole jsou ilustrační pro vývoj a
 *     testování"). Safe to ship as the worked example, and it is labelled
 *     as illustrative wherever it is shown.
 *
 *  2. CURRENT_MORTGAGE — the real "Hypotéky dnes" table of kap. 9.3.
 *     Nothing here is known yet, so every field is null and the UI omits
 *     the block rather than printing a bracketed placeholder (kap. 14).
 */

export const MODEL_DEFAULTS = {
  /** Illustrative flat used for the model example (kap. 9.5). */
  price: 2_700_000,
  annualRate: 0.052,
  termYears: 30,
  rentMonthly: 15_000,
  costsMonthly: 3_800,
  /** Rent and costs step up once a year (kap. 9.1). */
  indexation: 0.02,
  /** Acquisition costs, paid out of own money (kap. 9.1). */
  entryCostRate: 0.03,
  /** Selling costs deducted on exit (kap. 9.1). */
  sellCostRate: 0.03,
  /** 10 years — tax exemption on sale after 10 years (kap. 9.1). */
  horizonYears: 10,
} as const;

export const LTV_VARIANTS = [
  { key: "ltv70", ltv: 0.7, label: "Hypotéka 70 %", short: "70 %" },
  { key: "ltv80", ltv: 0.8, label: "Hypotéka 80 %", short: "80 %" },
] as const;

export type LtvKey = (typeof LTV_VARIANTS)[number]["key"];

export const DEFAULT_LTV_KEY: LtvKey = "ltv70";

/** Four scenarios, main is always the stable price (kap. 9.1). */
export const SCENARIOS: ScenarioConfig[] = [
  { key: "stress", label: "Zátěžový", priceGrowth: -0.02, vacantMonthsPerYear: 1 },
  { key: "adverse", label: "Nepříznivý", priceGrowth: -0.01, vacantMonthsPerYear: 0 },
  { key: "stable", label: "Stálá cena", priceGrowth: 0, vacantMonthsPerYear: 0 },
  { key: "favourable", label: "Příznivý", priceGrowth: 0.02, vacantMonthsPerYear: 0 },
];

/** Rounding tolerance for the acceptance values of kap. 9.6, in CZK. */
export const ROUNDING_TOLERANCE_CZK = 100;

/**
 * Acceptance values from kap. 9.6, for the 70 % variant of the kap. 9.5
 * example. scripts/verify-model.mjs asserts the engine reproduces these.
 */
export const ACCEPTANCE_LTV70 = {
  monthlyPayment: 10_378,
  monthlyRemainderFirstYear: 822,
  loanBalanceAtHorizon: 1_546_551,
  operatingSurplus: 226_259,
  results: {
    stable: 407_708,
    stress: -235_624,
    adverse: 157_284,
    favourable: 981_254,
  },
  annualReturn: 0.042,
} as const;

/**
 * kap. 9.3 — "Hypotéky dnes". Unknown until Výnosium supplies the
 * current offer; null keeps the block off the page entirely.
 */
export const CURRENT_MORTGAGE: {
  rate70: number | null;
  fixation70Years: number | null;
  rate80: number | null;
  fixation80Years: number | null;
  maturityYears: number | null;
  provider: string | null;
  validFrom: string | null;
  source: string | null;
} = {
  rate70: null,
  fixation70Years: null,
  rate80: null,
  fixation80Years: null,
  maturityYears: null,
  provider: null,
  validFrom: null,
  source: null,
};

/** kap. 9.4 — financing up to 100 % via a building-savings loan. */
export const FINANCING_100 = {
  headline: "Potřebujete víc než hypotéku?",
  text: "Umíme zajistit financování až do výše 100 % ceny, a to s pomocí úvěru ze stavebního spoření.",
  /** Brief: no payment or return figure may be shown for the 100 % option. */
  showsFigures: false,
} as const;

export const MODEL_DISCLAIMER =
  "Výsledek není zaručený a může být horší. Je před zdaněním příjmu z nájmu, bez inflace a bez mimořádných oprav.";

export const MODEL_ASSUMPTIONS: string[] = [
  "Model počítá s horizontem 10 let. U nemovitostí nabytých od roku 2021 je prodej po deseti letech osvobozen od daně z příjmu; při kratším držení je nutné zdanění započítat.",
  "Nájem i náklady rostou o 2 % ročně, vždy po dvanácti měsících.",
  "Vstupní náklady 3 % ceny se počítají do vlastních peněz, prodejní náklady 3 % se odečítají z prodejní ceny.",
  "Splátka je anuitní, počítaná z uvedené sazby a splatnosti. Po skončení fixace se splátka může změnit.",
  "Model nezahrnuje inflaci ani mimořádné opravy nad rámec běžných nákladů.",
  "Zátěžový scénář počítá s poklesem ceny o 2 % ročně a s jedním měsícem bez nájemníka každý rok.",
];

/** kap. 9.2 — texts at the 70 / 80 % switch. */
export const FINANCING_SWITCH_COPY = {
  label: "Financování",
  note: "Vyšší hypotéka znamená nižší vlastní peníze, ale vyšší splátku a nižší měsíční zbytek. Podmínky financování vám potvrdí hypoteční specialista.",
  /** Configurable conditions of the 80 % variant, shown under the switch. Null = hidden. */
  ltv80Conditions: null as string | null,
} as const;
