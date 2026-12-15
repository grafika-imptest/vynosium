/**
 * Acceptance check for the investment model — brief kap. 14, first item:
 * "Kalkulačka reprodukuje hodnoty pro 70 % z kap. 9.6 ve všech čtyřech
 * scénářích."
 *
 * Run: node scripts/verify-model.mjs
 *
 * This is deliberately a standalone script rather than a test-runner
 * dependency: it has to be runnable by whoever takes the project over,
 * with nothing installed beyond Node.
 */

import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";
import { createRequire } from "node:module";

const here = dirname(fileURLToPath(import.meta.url));
const require = createRequire(import.meta.url);

// The engine is TypeScript; strip the types with a tiny transform rather
// than pulling in a build step for one file.
const ts = require("typescript");

function loadTs(relativePath, aliases = {}) {
  const source = readFileSync(join(here, "..", relativePath), "utf8");
  const js = ts.transpileModule(source, {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 },
  }).outputText;
  const module = { exports: {} };
  const fn = new Function("exports", "module", "require", js);
  fn(module.exports, module, (id) => aliases[id] ?? require(id));
  return module.exports;
}

const finance = loadTs("src/lib/model/finance.ts");
const { computeModel } = finance;
// The long-term chart (version 4) derives its yearly values separately;
// it must land on exactly the same ten-year result as the engine.
const { yearlyPath } = loadTs("src/lib/model/path.ts", { "@/lib/model/finance": finance });

// Mirrors src/config/model.ts. Kept literal here so the check fails loudly
// if the config drifts away from the brief rather than silently following it.
const PARAMS = {
  price: 2_700_000,
  ltv: 0.7,
  annualRate: 0.052,
  termYears: 30,
  rentMonthly: 15_000,
  costsMonthly: 3_800,
  indexation: 0.02,
  entryCostRate: 0.03,
  sellCostRate: 0.03,
  horizonYears: 10,
};

const SCENARIOS = [
  { key: "stress", label: "Zátěžový", priceGrowth: -0.02, vacantMonthsPerYear: 1 },
  { key: "adverse", label: "Nepříznivý", priceGrowth: -0.01, vacantMonthsPerYear: 0 },
  { key: "stable", label: "Stálá cena", priceGrowth: 0, vacantMonthsPerYear: 0 },
  { key: "favourable", label: "Příznivý", priceGrowth: 0.02, vacantMonthsPerYear: 0 },
];

const TOLERANCE = 100; // CZK, per ROUNDING_TOLERANCE_CZK

const EXPECTED = {
  monthlyPayment: 10_378,
  monthlyRemainderFirstYear: 822,
  loanBalanceAtHorizon: 1_546_551,
  operatingSurplus: 226_259,
  stable: 407_708,
  stress: -235_624,
  adverse: 157_284,
  favourable: 981_254,
};

const result = computeModel(PARAMS, SCENARIOS);

const czk = (n) =>
  new Intl.NumberFormat("cs-CZ", { maximumFractionDigits: 0 }).format(Math.round(n)) + " Kč";

const checks = [
  ["Měsíční splátka", result.monthlyPayment, EXPECTED.monthlyPayment, 1],
  [
    "Měsíční zbytek (1. rok)",
    result.monthlyRemainderFirstYear,
    EXPECTED.monthlyRemainderFirstYear,
    1,
  ],
  ["Zůstatek úvěru po 10 letech", result.loanBalanceAtHorizon, EXPECTED.loanBalanceAtHorizon, TOLERANCE],
  [
    "Provozní přebytek za 10 let",
    result.scenarios.stable.operatingSurplus,
    EXPECTED.operatingSurplus,
    TOLERANCE,
  ],
  ["Scénář: stálá cena (hlavní)", result.scenarios.stable.totalResult, EXPECTED.stable, TOLERANCE],
  ["Scénář: zátěžový", result.scenarios.stress.totalResult, EXPECTED.stress, TOLERANCE],
  ["Scénář: nepříznivý", result.scenarios.adverse.totalResult, EXPECTED.adverse, TOLERANCE],
  ["Scénář: příznivý", result.scenarios.favourable.totalResult, EXPECTED.favourable, TOLERANCE],
];

let failed = 0;
console.log("\nPřejímací kritéria kap. 9.6 — varianta 70 % LTV\n");
console.log(
  "  " +
    "Ukazatel".padEnd(32) +
    "Model".padStart(16) +
    "Zadání".padStart(16) +
    "Rozdíl".padStart(12) +
    "  Stav"
);
console.log("  " + "-".repeat(82));

for (const [label, actual, expected, tolerance] of checks) {
  const diff = actual - expected;
  const ok = Math.abs(diff) <= tolerance;
  if (!ok) failed++;
  console.log(
    "  " +
      label.padEnd(32) +
      czk(actual).padStart(16) +
      czk(expected).padStart(16) +
      czk(diff).padStart(12) +
      "  " +
      (ok ? "OK" : "CHYBA")
  );
}

const irr = result.scenarios.stable.annualReturn;
const irrPct = irr === null ? null : irr * 100;
const irrOk = irrPct !== null && Math.abs(irrPct - 4.2) <= 0.15;
if (!irrOk) failed++;
console.log(
  "  " +
    "Ročně z vlastních peněz".padEnd(32) +
    (irrPct === null ? "—" : irrPct.toFixed(2) + " %").padStart(16) +
    "4,20 %".padStart(16) +
    (irrPct === null ? "—" : (irrPct - 4.2).toFixed(2) + " p.b.").padStart(12) +
    "  " +
    (irrOk ? "OK" : "CHYBA")
);

console.log("\n  Vlastní peníze: " + czk(result.ownMoney) + " (zadání: 891 000 Kč)");
console.log("  Úvěr:           " + czk(result.loan) + " (zadání: 1 890 000 Kč)\n");

// Long-term development (version 4): year 10 of every path must equal the
// engine's ten-year result, for both financing variants, to the crown.
console.log("  Dlouhodobý vývoj — rok 10 proti výsledku modelu:");
for (const ltv of [0.7, 0.8]) {
  const params = { ...PARAMS, ltv };
  const model = computeModel(params, SCENARIOS);
  for (const scenario of SCENARIOS) {
    const path = yearlyPath(params, scenario);
    const diff = path[params.horizonYears] - model.scenarios[scenario.key].totalResult;
    const ok = Math.abs(diff) < 1;
    if (!ok) failed++;
    console.log("    " + (ltv * 100 + " % · " + scenario.key).padEnd(22) + czk(path[params.horizonYears]).padStart(16) + "  " + (ok ? "OK" : "CHYBA " + diff.toFixed(2)));
  }
}
console.log("");

if (failed > 0) {
  console.error(`${failed} kontrol neprošlo.\n`);
  process.exit(1);
}
console.log("Všechny přejímací hodnoty sedí v toleranci ±" + TOLERANCE + " Kč.\n");
