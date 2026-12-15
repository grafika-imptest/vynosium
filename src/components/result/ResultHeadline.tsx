"use client";

import type { ReactNode } from "react";
import {
  FINANCING_100,
  FINANCING_SWITCH_COPY,
  LTV_VARIANTS,
  MODEL_ASSUMPTIONS,
  MODEL_DEFAULTS,
  MODEL_DISCLAIMER,
  type LtvKey,
} from "@/config/model";
import { LongTermChart } from "@/components/result/LongTermChart";
import { CountUp } from "@/components/motion/CountUp";
import type { ModelParams, ModelResult, ScenarioKey } from "@/lib/model/finance";
import { formatCzk, formatPercent, formatSignedCzk } from "@/lib/format";

/**
 * The model half of the result — version 5, laid out after Ukázka 3:
 *
 *   financing switch (70 / 80 %) with the kap. 9.2 texts
 *   ┌ sun card: ten-year result ┐ ┌ night card: monthly breakdown ┐
 *   └ lavender: "Co když to dopadne jinak?" — four scenarios          ┘
 *   own money · loan · payment, the year-by-year path, assumptions,
 *   and the "až do 100 %" block without any figure (kap. 9.4).
 *
 * Every figure comes from the unchanged engine. A negative monthly
 * remainder switches the wording to "Měsíčně doplácíte" and stays neutral
 * ink with a minus sign — never green, never coral (kap. 9.5).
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
  price: number;
}) {
  const variant = LTV_VARIANTS.find((v) => v.key === ltvKey) ?? LTV_VARIANTS[0];
  const monthly = formatSignedCzk(model.monthlyRemainderFirstYear);
  const tenYear = model.main.totalResult;
  const annual = model.main.annualReturn;
  const rent = model.rentMonthly;
  const remainder = model.monthlyRemainderFirstYear;

  const params: ModelParams = {
    ...MODEL_DEFAULTS,
    price,
    rentMonthly: model.rentMonthly,
    costsMonthly: model.costsMonthly,
    ltv: variant.ltv,
  };

  return (
    <div className="flex flex-col gap-3">
      {/* ---- Financing switch ---- */}
      <div className="flex flex-col gap-4 rounded-panel bg-lavender p-5 sm:p-6 lg:flex-row lg:items-center lg:justify-between lg:gap-10">
        <div className="max-w-[60ch]">
          <p className="pill-tag bg-pure text-night">
            <span aria-hidden className="h-2 w-2 rounded-full bg-sun-deep" />
            {isIllustrative ? "Ilustrační model, ne aktuální nabídka" : "Dostupná nabídka"}
          </p>
          <p className="mt-3 text-[0.9375rem] leading-relaxed text-ink-muted">{FINANCING_SWITCH_COPY.note}</p>
          {ltvKey === "ltv80" && FINANCING_SWITCH_COPY.ltv80Conditions ? (
            <p className="mt-2 text-[0.875rem] leading-relaxed text-night">{FINANCING_SWITCH_COPY.ltv80Conditions}</p>
          ) : null}
        </div>
        <FinancingSwitch value={ltvKey} onChange={onLtvChange} />
      </div>

      {/* ---- The two figures that decide ---- */}
      <div className="grid gap-3 md:grid-cols-2">
        <div className="relative overflow-hidden rounded-panel bg-sun p-6 sm:p-8">
          <div aria-hidden className="absolute -right-16 -top-16 h-48 w-48 rounded-full bg-sun-deep/40" />
          <p className="relative text-[0.9375rem] font-bold text-night/80">Za 10 let, když cena bytu neporoste</p>
          <p className="nums relative mt-4 whitespace-nowrap text-[clamp(2.25rem,3.4vw,3.375rem)] font-extrabold leading-none tracking-[-0.04em] text-night">
            <CountUp key={`${ltvKey}-ten`} value={Math.round(Math.abs(tenYear))} prefix={tenYear >= 0 ? "+ " : "− "} suffix=" Kč" />
          </p>
          <div className="relative mt-5 flex flex-wrap items-center gap-2">
            {annual !== null ? (
              <span className="pill-tag bg-night text-white">≈ {formatPercent(annual * 100)} ročně</span>
            ) : null}
            <span className="pill-tag bg-pure/70 text-night">z vašich {formatCzk(model.ownMoney)}</span>
          </div>
          <p className="relative mt-5 max-w-[42ch] text-[0.875rem] leading-relaxed text-night/80">
            Po prodeji, splacení hypotéky a vrácení vlastních peněz, před zdaněním nájmu.
          </p>
        </div>

        <div className="on-night rounded-panel bg-night p-6 text-white sm:p-8">
          <p className="text-[0.9375rem] font-bold text-white/80">{monthly.verb}</p>
          <p
            className="nums mt-4 whitespace-nowrap text-[clamp(2.25rem,3.4vw,3.375rem)] font-extrabold leading-none tracking-[-0.04em]"
            style={{ color: monthly.positive ? "var(--coral)" : "#ffffff" }}
          >
            {monthly.text}
          </p>
          <div className="mt-6 flex h-3.5 w-full overflow-hidden rounded-pill bg-white/10" aria-hidden>
            <span className="bg-lilac transition-[width] duration-700" style={{ width: `${Math.min(100, (model.monthlyPayment / rent) * 100)}%` }} />
            <span className="bg-white/45 transition-[width] duration-700" style={{ width: `${Math.min(100, (model.costsMonthly / rent) * 100)}%` }} />
            <span className="bg-coral transition-[width] duration-700" style={{ width: `${Math.max(0, (remainder / rent) * 100)}%` }} />
          </div>
          <dl className="mt-4 text-[0.9375rem]">
            <Line dot="bg-white" label="Nájem" value={formatCzk(rent)} />
            <Line dot="bg-lilac" label="Splátka" value={`− ${formatCzk(model.monthlyPayment)}`} />
            <Line dot="bg-white/45" label="Náklady" value={`− ${formatCzk(model.costsMonthly)}`} />
          </dl>
          <p className="mt-3 text-[0.8125rem] text-white/70">V prvním roce. Nájem i náklady rostou o 2 % ročně.</p>
        </div>
      </div>

      {/* ---- Four scenarios ---- */}
      <ScenarioBars model={model} />

      {/* ---- Own money, loan, payment ---- */}
      <dl className="grid gap-3 sm:grid-cols-3">
        <Stat label="Vlastní peníze" value={formatCzk(model.ownMoney)} note="včetně 3 % vstupních nákladů" />
        <Stat label={`Hypotéka ${variant.short}`} value={formatCzk(model.loan)} note={`${formatPercent(MODEL_DEFAULTS.annualRate * 100)}, ${MODEL_DEFAULTS.termYears} let`} />
        <Stat label="Měsíční splátka" value={formatCzk(model.monthlyPayment)} note="po fixaci se může změnit" />
      </dl>

      {/* ---- Financing up to 100 % — no figures (kap. 9.4) ---- */}
      <div className="flex flex-col gap-4 rounded-panel bg-coral-tint p-6 sm:flex-row sm:items-center sm:p-7">
        <span aria-hidden className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-coral text-[1.0625rem] font-extrabold text-night">
          100 %
        </span>
        <div>
          <p className="text-[1.125rem] font-extrabold tracking-[-0.01em] text-night">{FINANCING_100.headline}</p>
          <p className="mt-1 max-w-[70ch] text-[0.9375rem] leading-relaxed text-ink-muted">{FINANCING_100.text}</p>
        </div>
      </div>

      {/* ---- Year by year ---- */}
      <details className="group rounded-panel bg-pure ring-1 ring-line">
        <summary className="flex min-h-[64px] cursor-pointer list-none items-center justify-between gap-4 px-6 py-4 sm:px-8">
          <span className="text-[1.0625rem] font-extrabold text-night">Jak se výsledek vyvíjí rok po roce</span>
          <span aria-hidden className="flex h-9 w-9 items-center justify-center rounded-full bg-lavender text-[1.25rem] font-bold text-night transition-transform duration-300 group-open:rotate-45">
            +
          </span>
        </summary>
        <div className="px-4 pb-6 sm:px-8">
          <LongTermChart params={params} tone="paper" />
        </div>
      </details>

      {/* ---- Disclaimer ---- */}
      <div className="px-1 pt-2">
        <p className="max-w-[90ch] text-[0.8125rem] leading-relaxed text-ink-muted">
          {isIllustrative ? <strong className="font-bold text-night">Ilustrační model, ne aktuální nabídka. </strong> : null}
          Model bytu za {formatCzk(price)}, hypotéka {variant.short} na {formatPercent(MODEL_DEFAULTS.annualRate * 100)} na{" "}
          {MODEL_DEFAULTS.termYears} let. {MODEL_DISCLAIMER}
        </p>
        <details className="group mt-1">
          <summary className="inline-flex min-h-[44px] cursor-pointer list-none items-center gap-2 text-[0.875rem] font-bold text-night">
            <span className="link-draw">Všechny předpoklady</span>
            <span aria-hidden className="transition-transform duration-300 group-open:rotate-45">+</span>
          </summary>
          <ul className="mt-2 grid gap-x-10 gap-y-2 text-[0.8125rem] leading-relaxed text-ink-muted md:grid-cols-2">
            {MODEL_ASSUMPTIONS.map((item) => (
              <li key={item} className="border-t border-line pt-2">
                {item}
              </li>
            ))}
          </ul>
        </details>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------ Scenarios */

const SCENARIO_ROWS: { key: ScenarioKey; label: string; bar: string }[] = [
  { key: "stress", label: "Horší: −2 % ročně a měsíc bez nájemníka", bar: "bg-coral" },
  { key: "adverse", label: "Cena −1 % ročně", bar: "bg-lilac" },
  { key: "stable", label: "Stálá cena", bar: "bg-night" },
  { key: "favourable", label: "Cena +2 % ročně", bar: "bg-lilac" },
];

/** kap. 11 — "Co když to dopadne jinak?", four scenarios on one zero line. */
function ScenarioBars({ model }: { model: ModelResult }) {
  const values = SCENARIO_ROWS.map((row) => model.scenarios[row.key].totalResult);
  const maxPos = Math.max(0, ...values);
  const maxNeg = Math.max(0, ...values.map((v) => -v));
  const span = maxPos + maxNeg || 1;
  const zero = (maxNeg / span) * 100;

  return (
    <figure className="rounded-panel bg-lavender p-6 sm:p-8">
      <figcaption>
        <p className="text-[1.25rem] font-extrabold tracking-[-0.015em] text-night">Co když to dopadne jinak?</p>
        <p className="mt-1 text-[0.9375rem] text-ink-muted">Výsledek za 10 let podle vývoje ceny bytu.</p>
      </figcaption>
      <dl className="mt-6 flex flex-col gap-4">
        {SCENARIO_ROWS.map((row, i) => {
          const value = values[i];
          const width = (Math.abs(value) / span) * 100;
          const main = row.key === "stable";
          return (
            <div key={row.key} className="grid grid-cols-[1fr_auto] items-center gap-x-4 gap-y-1.5 md:grid-cols-[minmax(0,15rem)_1fr_7rem]">
              <dt className={`text-[0.875rem] leading-snug ${main ? "font-extrabold text-night" : "text-ink-muted"}`}>{row.label}</dt>
              <dd className="relative col-span-2 h-4 md:col-span-1 md:row-start-1 md:col-start-2" aria-hidden>
                <span className="absolute inset-y-[-4px] w-0.5 rounded-pill bg-night/25" style={{ left: `${zero}%` }} />
                <span
                  className={`absolute inset-y-0 rounded-pill transition-[width,left] duration-700 ease-[var(--ease-out)] ${row.bar}`}
                  style={value >= 0 ? { left: `${zero}%`, width: `${width}%` } : { left: `${zero - width}%`, width: `${width}%` }}
                />
              </dd>
              <dd
                className={`nums col-start-2 row-start-1 text-right text-[1rem] font-extrabold tracking-[-0.01em] md:col-start-3 ${
                  value >= 0 ? "text-positive" : "text-night"
                }`}
              >
                {value >= 0 ? "+ " : "− "}
                {Math.round(Math.abs(value) / 1000)} tis.
              </dd>
            </div>
          );
        })}
      </dl>
    </figure>
  );
}

/* ---------------------------------------------------------------- Pieces */

function Line({ dot, label, value }: { dot: string; label: string; value: string }) {
  return (
    <div className="flex items-baseline justify-between gap-4 border-b border-night-line py-2.5 last:border-b-0">
      <dt className="flex items-center gap-2.5 text-white/80">
        <span aria-hidden className={`h-2.5 w-2.5 rounded-full ${dot}`} />
        {label}
      </dt>
      <dd className="nums font-bold text-white">{value}</dd>
    </div>
  );
}

function Stat({ label, value, note }: { label: string; value: ReactNode; note?: string }) {
  return (
    <div className="rounded-panel bg-pure px-6 py-5 ring-1 ring-line">
      <dt className="text-[0.875rem] font-bold text-ink-muted">{label}</dt>
      <dd className="nums mt-2 text-[1.625rem] font-extrabold leading-none tracking-[-0.03em] text-night">{value}</dd>
      {note ? <dd className="mt-2 text-[0.8125rem] text-ink-faint">{note}</dd> : null}
    </div>
  );
}

function FinancingSwitch({ value, onChange }: { value: LtvKey; onChange: (key: LtvKey) => void }) {
  return (
    <div className="flex shrink-0 flex-col gap-2 sm:flex-row sm:items-center sm:gap-3">
      <span className="text-[0.9375rem] font-bold text-night">{FINANCING_SWITCH_COPY.label}:</span>
      <div className="inline-flex w-full rounded-pill bg-pure p-1.5 ring-1 ring-line sm:w-auto" role="group" aria-label="Varianta financování">
        {LTV_VARIANTS.map((variant) => {
          const active = variant.key === value;
          return (
            <button
              key={variant.key}
              type="button"
              onClick={() => onChange(variant.key)}
              aria-pressed={active}
              className={`min-h-[44px] flex-1 whitespace-nowrap rounded-pill px-5 text-[0.9375rem] font-bold transition-colors duration-300 ${
                active ? "bg-night text-white" : "text-night hover:bg-lavender"
              }`}
            >
              {variant.label}
            </button>
          );
        })}
      </div>
    </div>
  );
}

