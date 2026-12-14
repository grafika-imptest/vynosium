import type { ModelResult, ScenarioKey } from "@/lib/model/finance";
import { formatCzkRounded } from "@/lib/format";

/**
 * "Co když to dopadne jinak?" — brief kap. 11.
 *
 * Four scenarios on a shared zero line, worst first, so a negative result
 * is physically on the other side of the axis instead of being a red
 * number in a list. The main scenario is the dark bar; nothing here is
 * green, because a projection is not a gain (kap. 9.5).
 *
 * On mobile the bars collapse to a label/value list, as in the brief's
 * own mobile mockup — bars that short carry no information.
 */

const ORDER: ScenarioKey[] = ["stress", "adverse", "stable", "favourable"];

const LABELS: Record<ScenarioKey, string> = {
  stress: "Horší: −2 % ročně a měsíc bez nájemníka",
  adverse: "Cena −1 % ročně",
  stable: "Stálá cena",
  favourable: "Cena +2 % ročně",
};

const SHORT_LABELS: Record<ScenarioKey, string> = {
  stress: "Horší scénář",
  adverse: "Cena −1 % ročně",
  stable: "Stálá cena",
  favourable: "Cena +2 % ročně",
};

export function ScenarioChart({ model }: { model: ModelResult }) {
  const values = ORDER.map((key) => model.scenarios[key].totalResult);
  const max = Math.max(...values.map(Math.abs), 1);
  // Zero sits proportionally, so the negative side only takes the room it needs.
  const negativeSpan = Math.max(0, -Math.min(...values)) / max;
  const zeroAt = (negativeSpan / (1 + negativeSpan)) * 100;

  return (
    <div className="rounded-panel bg-lavender p-6 sm:p-8">
      <h3 className="t-h3 text-night">Co když to dopadne jinak?</h3>
      <p className="mt-2 text-[0.9375rem] text-ink-muted">
        Výsledek za 10 let podle vývoje ceny bytu.
      </p>

      {/* Desktop: bars on a shared axis. */}
      <ul className="mt-7 hidden flex-col gap-4 md:flex">
        {ORDER.map((key) => {
          const scenario = model.scenarios[key];
          const value = scenario.totalResult;
          const isMain = key === "stable";
          const width = (Math.abs(value) / max) * (value >= 0 ? 100 - zeroAt : zeroAt);
          return (
            <li key={key} className="grid grid-cols-[minmax(0,15rem)_1fr_auto] items-center gap-4">
              <span
                className={`text-[0.9375rem] leading-snug ${
                  isMain ? "font-bold text-night" : "text-ink-muted"
                }`}
              >
                {LABELS[key]}
              </span>

              <span className="relative block h-5" aria-hidden="true">
                <span
                  className="absolute inset-y-0 w-px bg-night/20"
                  style={{ left: `${zeroAt}%` }}
                />
                <span
                  className="absolute top-1/2 h-3 -translate-y-1/2 rounded-pill"
                  style={{
                    left: value >= 0 ? `${zeroAt}%` : `${zeroAt - width}%`,
                    width: `${Math.max(width, 0.6)}%`,
                    background: isMain
                      ? "var(--night)"
                      : value < 0
                        ? "var(--coral)"
                        : "var(--tint-lavender)",
                  }}
                />
              </span>

              <span
                className={`min-w-[6.5rem] text-right text-[0.9375rem] tabular-nums ${
                  isMain ? "font-extrabold text-night" : "font-bold text-ink-muted"
                }`}
              >
                {value >= 0 ? "+ " : "− "}
                {formatCzkRounded(Math.abs(value))}
              </span>
            </li>
          );
        })}
      </ul>

      {/* Mobile: the same four numbers, no decorative bars. */}
      <ul className="mt-6 flex flex-col gap-3 md:hidden">
        {ORDER.map((key) => {
          const value = model.scenarios[key].totalResult;
          const isMain = key === "stable";
          return (
            <li key={key} className="flex items-baseline justify-between gap-4">
              <span className={`text-[0.9375rem] ${isMain ? "font-bold text-night" : "text-ink-muted"}`}>
                {SHORT_LABELS[key]}
              </span>
              <span
                className={`shrink-0 text-[0.9375rem] tabular-nums ${
                  isMain ? "font-extrabold text-night" : "font-bold text-ink-muted"
                }`}
              >
                {value >= 0 ? "+ " : "− "}
                {formatCzkRounded(Math.abs(value))}
              </span>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
