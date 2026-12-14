"use client";

import { LTV_VARIANTS, MODEL_ASSUMPTIONS, MODEL_DISCLAIMER, FINANCING_100, type LtvKey } from "@/config/model";
import { MonthlyBar } from "@/components/result/MonthlyBar";
import { ScenarioChart } from "@/components/result/ScenarioChart";
import type { ModelResult } from "@/lib/model/finance";
import { formatCzk, formatCzkRounded, formatPercent, formatSignedCzk } from "@/lib/format";

/**
 * The model half of the result — brief kap. 11.
 *
 * Nothing here is ever green except a genuinely positive monthly
 * remainder; a negative one switches the wording to "Měsíčně doplácíte"
 * and stays neutral (kap. 9.5).
 */
export function ResultHeadline({
  model,
  ltvKey,
  onLtvChange,
  isIllustrative,
  price,
}: {
  model: ModelResult;
  ltvKey: LtvKey;
  onLtvChange: (key: LtvKey) => void;
  isIllustrative: boolean;
  /** Price the model was run on — never assume the illustrative flat. */
  price: number;
}) {
  const tenYear = model.main.totalResult;
  const annual = model.main.annualReturn;
  const monthly = formatSignedCzk(model.monthlyRemainderFirstYear);

  return (
    <div className="flex flex-col gap-5">
      <FinancingSwitch value={ltvKey} onChange={onLtvChange} />

      <div className="grid gap-5 md:grid-cols-2">
        {/* Ten-year result. */}
        <div className="rounded-panel bg-sun p-7">
          <p className="text-[0.9375rem] font-bold text-night/70">
            Za 10 let, když cena bytu neporoste
          </p>
          <p className="t-figure-xl mt-3 text-night">
            {tenYear >= 0 ? "+ " : "− "}
            {formatCzkRounded(Math.abs(tenYear))}
          </p>
          <p className="mt-3 text-[0.9375rem] text-night/80">
            z vašich {formatCzk(model.ownMoney)}
            {annual !== null ? (
              <>
                , tedy <strong className="font-extrabold">≈ {formatPercent(annual * 100)} ročně</strong>
              </>
            ) : null}
          </p>
        </div>

        {/* Monthly breakdown. */}
        <div className="on-night rounded-panel bg-night p-7 text-white">
          <p className="text-[0.9375rem] font-bold text-white/70">{monthly.verb}</p>
          <p
            className="t-figure-xl mt-3"
            style={{ color: monthly.positive ? "var(--coral)" : "#ffffff" }}
          >
            {monthly.text}
          </p>
          <div className="mt-5">
            <MonthlyBar
              rent={model.rentMonthly}
              payment={model.monthlyPayment}
              costs={model.costsMonthly}
              tone="dark"
              showLegend={false}
            />
          </div>
          <p className="mt-4 text-[0.875rem] leading-relaxed text-white/75">
            {monthly.positive ? (
              <>
                Nájem {formatCzk(model.rentMonthly)} pokryje splátku{" "}
                {formatCzk(model.monthlyPayment)} i správu {formatCzk(model.costsMonthly)}.
              </>
            ) : (
              <>
                Nájem {formatCzk(model.rentMonthly)} nestačí na splátku{" "}
                {formatCzk(model.monthlyPayment)} a správu {formatCzk(model.costsMonthly)} — rozdíl
                každý měsíc doplácíte.
              </>
            )}
          </p>
        </div>
      </div>

      <ScenarioChart model={model} />

      <div className="rounded-panel border border-line p-6 sm:p-7">
        <p className="text-[0.875rem] leading-relaxed text-ink-muted">
          {isIllustrative ? (
            <>
              <strong className="font-bold text-night">Ilustrační model, ne aktuální nabídka.</strong>{" "}
            </>
          ) : null}
          Model bytu za {formatCzk(price)}, hypotéka{" "}
          {LTV_VARIANTS.find((v) => v.key === ltvKey)?.short} na 5,2 % na 30 let. {MODEL_DISCLAIMER}
        </p>

        <details className="group mt-4">
          <summary className="inline-flex min-h-[44px] cursor-pointer items-center text-[0.9375rem] font-bold text-night underline underline-offset-4">
            Všechny předpoklady
          </summary>
          <ul className="mt-3 flex list-disc flex-col gap-2 pl-5 text-[0.875rem] leading-relaxed text-ink-muted">
            {MODEL_ASSUMPTIONS.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </details>
      </div>

      {/* kap. 9.4 — financing up to 100 %, with no figures attached. */}
      <div className="rounded-panel bg-peach p-6 sm:p-7">
        <h3 className="t-h4 text-night">{FINANCING_100.headline}</h3>
        <p className="mt-2 max-w-[62ch] text-[0.9375rem] leading-relaxed text-ink-muted">
          {FINANCING_100.text}
        </p>
      </div>
    </div>
  );
}

function FinancingSwitch({
  value,
  onChange,
}: {
  value: LtvKey;
  onChange: (key: LtvKey) => void;
}) {
  return (
    <div className="rounded-panel bg-white p-5 ring-1 ring-line">
      <div className="flex flex-wrap items-center gap-3">
        <span className="text-[0.9375rem] font-bold text-night">Financování:</span>
        <div
          className="inline-flex rounded-pill bg-lavender p-1"
          role="group"
          aria-label="Varianta financování"
        >
          {LTV_VARIANTS.map((variant) => {
            const active = variant.key === value;
            return (
              <button
                key={variant.key}
                type="button"
                onClick={() => onChange(variant.key)}
                aria-pressed={active}
                className={`min-h-[44px] whitespace-nowrap rounded-pill px-4 text-[0.9375rem] font-bold transition-colors sm:px-5 ${
                  active ? "bg-night text-white" : "text-night hover:bg-white"
                }`}
              >
                {/* "Financování:" above already says what these are, so the
                    narrowest phones get the share alone rather than a wrap. */}
                <span className="sm:hidden">{variant.short}</span>
                <span className="hidden sm:inline">{variant.label}</span>
              </button>
            );
          })}
        </div>
      </div>
      <p className="mt-3 max-w-[72ch] text-[0.875rem] leading-relaxed text-ink-muted">
        Vyšší hypotéka znamená nižší vlastní peníze, ale vyšší splátku a nižší měsíční zbytek.
        Podmínky financování vám potvrdí hypoteční specialista.
      </p>
    </div>
  );
}
