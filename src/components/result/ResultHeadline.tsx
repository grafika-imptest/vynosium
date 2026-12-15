"use client";

import type { ReactNode } from "react";
import {
  FINANCING_100,
  LTV_VARIANTS,
  MODEL_ASSUMPTIONS,
  MODEL_DEFAULTS,
  MODEL_DISCLAIMER,
  type LtvKey,
} from "@/config/model";
import { LongTermChart } from "@/components/result/LongTermChart";
import type { ModelParams, ModelResult } from "@/lib/model/finance";
import { formatCzk, formatCzkRounded, formatPercent, formatSignedCzk } from "@/lib/format";

/**
 * The model half of the result, laid out as a term sheet — version 4.
 *
 * Order follows the redesign brief's hierarchy:
 *   01 total investment · 02 monthly cash flow · 03 financing ·
 *   04 rent · 05 costs · 06 long-term development.
 *
 * Every figure comes from the unchanged engine (lib/model/finance.ts).
 * Only a genuinely positive monthly remainder is ever coloured; a negative
 * one switches the wording to "Měsíčně doplácíte" and stays neutral
 * (kap. 9.5).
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
  const variant = LTV_VARIANTS.find((v) => v.key === ltvKey) ?? LTV_VARIANTS[0];
  const entryCosts = price * MODEL_DEFAULTS.entryCostRate;
  const totalInvestment = price + entryCosts;
  const monthly = formatSignedCzk(model.monthlyRemainderFirstYear);
  const tenYear = model.main.totalResult;
  const annual = model.main.annualReturn;
  const ownShare = model.ownMoney / totalInvestment;

  const params: ModelParams = {
    ...MODEL_DEFAULTS,
    price,
    rentMonthly: model.rentMonthly,
    costsMonthly: model.costsMonthly,
    ltv: variant.ltv,
  };

  return (
    <div className="overflow-hidden rounded-panel border border-line bg-pure">
      {/* Header: what this is, and the financing switch. */}
      <div className="flex flex-col gap-5 border-b border-line px-6 py-5 sm:flex-row sm:items-center sm:justify-between sm:px-9">
        <p className="t-label text-ink-faint">
          {isIllustrative ? "Ilustrační model · ne aktuální nabídka" : "Propočet konkrétní nabídky"}
        </p>
        <FinancingSwitch value={ltvKey} onChange={onLtvChange} />
      </div>

      {/* 01 + 02 — the two figures that decide. */}
      <div className="grid lg:grid-cols-12">
        <div className="border-b border-line px-6 py-8 sm:px-9 sm:py-10 lg:col-span-7 lg:border-b-0 lg:border-r">
          <Index n="01" label="Celková investice" />
          <p className="t-figure-xl mt-6 text-night">{formatCzk(totalInvestment)}</p>
          <p className="mt-3 text-[0.9375rem] text-ink-muted">
            Byt {formatCzk(price)} a vstupní náklady {formatCzk(entryCosts)}
          </p>

          <div className="mt-8">
            <div className="flex h-2.5 w-full overflow-hidden rounded-pill bg-lavender" aria-hidden>
              <span className="h-full bg-night transition-[width] duration-700 ease-[var(--ease-out)]" style={{ width: `${ownShare * 100}%` }} />
            </div>
            <dl className="mt-4 grid grid-cols-2 gap-6">
              <div>
                <dt className="flex items-center gap-2 text-[0.8125rem] text-ink-muted">
                  <span aria-hidden className="h-2 w-2 rounded-full bg-night" /> Vaše vlastní peníze
                </dt>
                <dd className="nums mt-1.5 whitespace-nowrap text-[1.125rem] font-medium tracking-[-0.025em] text-night sm:text-[1.375rem]">
                  {formatCzk(model.ownMoney)}
                </dd>
              </div>
              <div>
                <dt className="flex items-center gap-2 text-[0.8125rem] text-ink-muted">
                  <span aria-hidden className="h-2 w-2 rounded-full bg-lavender-deep ring-1 ring-line" /> Hypotéka{" "}
                  {variant.short}
                </dt>
                <dd className="nums mt-1.5 whitespace-nowrap text-[1.125rem] font-medium tracking-[-0.025em] text-night sm:text-[1.375rem]">
                  {formatCzk(model.loan)}
                </dd>
              </div>
            </dl>
          </div>
        </div>

        <div className="on-night bg-night px-6 py-8 text-white sm:px-9 sm:py-10 lg:col-span-5">
          <Index n="02" label="Měsíční cash flow" tone="white" />
          <p className="mt-6 text-[0.9375rem] text-white/65">{monthly.verb}</p>
          <p className="t-figure-xl mt-2" style={{ color: monthly.positive ? "var(--coral)" : "#f7f3ec" }}>
            {monthly.text}
          </p>
          <p className="mt-3 text-[0.875rem] text-white/55">v prvním roce, po splátce a všech nákladech</p>

          <dl className="mt-8 border-t border-night-line">
            <Row dark label="Nájem" value={formatCzk(model.rentMonthly)} />
            <Row dark label="Splátka hypotéky" value={`− ${formatCzk(model.monthlyPayment)}`} />
            <Row dark label="Správa a rezerva" value={`− ${formatCzk(model.costsMonthly)}`} />
          </dl>
        </div>
      </div>

      {/* 03 · 04 · 05 — the ledger. */}
      <div className="grid border-t border-line md:grid-cols-3">
        <LedgerBlock n="03" label="Financování">
          <Row label="Výše hypotéky" value={`${formatCzk(model.loan)}`} />
          <Row label="Podíl z ceny" value={variant.short} />
          <Row label="Úrok a splatnost" value={`${formatPercent(MODEL_DEFAULTS.annualRate * 100)} · ${MODEL_DEFAULTS.termYears} let`} />
          <Row label="Měsíční splátka" value={formatCzk(model.monthlyPayment)} strong />
        </LedgerBlock>
        <LedgerBlock n="04" label="Nájem">
          <Row label="Nájem měsíčně" value={formatCzk(model.rentMonthly)} strong />
          <Row label="Ročně" value={formatCzk(model.rentMonthly * 12)} />
          <Row label="Růst nájmu" value={`${formatPercent(MODEL_DEFAULTS.indexation * 100, 0)} ročně`} />
        </LedgerBlock>
        <LedgerBlock n="05" label="Náklady" last>
          <Row label="Správa a rezerva" value={`${formatCzk(model.costsMonthly)} / měs.`} strong />
          <Row label="Vstupní náklady" value={`${formatPercent(MODEL_DEFAULTS.entryCostRate * 100, 0)} ceny`} />
          <Row label="Prodejní náklady" value={`${formatPercent(MODEL_DEFAULTS.sellCostRate * 100, 0)} ceny`} />
          <Row label="Zůstatek hypotéky po 10 letech" value={formatCzk(model.loanBalanceAtHorizon)} />
        </LedgerBlock>
      </div>

      {/* 06 — long-term development. */}
      <div className="on-night bg-night px-6 py-10 text-white sm:px-9 sm:py-12">
        <div className="grid gap-10 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <Index n="06" label="Dlouhodobý vývoj" tone="white" />
            <p className="mt-6 text-[0.9375rem] text-white/65">Za 10 let, když cena bytu neporoste</p>
            <p className="t-figure-lg mt-3 whitespace-nowrap text-sun">
              {tenYear >= 0 ? "+ " : "− "}
              {formatCzkRounded(Math.abs(tenYear))}
            </p>
            <p className="mt-4 max-w-[30ch] text-[0.9375rem] leading-relaxed text-white/70">
              z vašich {formatCzk(model.ownMoney)}
              {annual !== null ? <>, tedy ≈&nbsp;{formatPercent(annual * 100)} ročně</> : null}.
            </p>
          </div>
          <div className="lg:col-span-8">
            <LongTermChart params={params} />
          </div>
        </div>
      </div>

      {/* Footnotes */}
      <div className="border-t border-line px-6 py-6 sm:px-9">
        <p className="max-w-[90ch] text-[0.8125rem] leading-relaxed text-ink-muted">
          {isIllustrative ? <strong className="font-semibold text-night">Ilustrační model, ne aktuální nabídka. </strong> : null}
          Model bytu za {formatCzk(price)}, hypotéka {variant.short} na {formatPercent(MODEL_DEFAULTS.annualRate * 100)} na{" "}
          {MODEL_DEFAULTS.termYears} let. {MODEL_DISCLAIMER}
        </p>
        <details className="group mt-3">
          <summary className="inline-flex min-h-[44px] cursor-pointer list-none items-center gap-2 text-[0.875rem] font-medium text-night">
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

      {/* kap. 9.4 — financing up to 100 %, with no figures attached. */}
      <div className="border-t border-line bg-lavender px-6 py-6 sm:px-9">
        <p className="text-[0.9375rem] font-semibold text-night">{FINANCING_100.headline}</p>
        <p className="mt-1.5 max-w-[80ch] text-[0.875rem] leading-relaxed text-ink-muted">{FINANCING_100.text}</p>
      </div>
    </div>
  );
}

function Index({ n, label, tone = "ink" }: { n: string; label: string; tone?: "ink" | "white" }) {
  return (
    <p className={`t-label flex items-center gap-3 ${tone === "white" ? "text-white/55" : "text-ink-faint"}`}>
      <span className="nums">{n}</span>
      <span aria-hidden className={`h-px w-6 ${tone === "white" ? "bg-white/25" : "bg-line"}`} />
      {label}
    </p>
  );
}

function LedgerBlock({ n, label, children, last = false }: { n: string; label: string; children: ReactNode; last?: boolean }) {
  return (
    <div className={`px-6 py-8 sm:px-9 ${last ? "" : "border-b border-line md:border-b-0 md:border-r"}`}>
      <Index n={n} label={label} />
      <dl className="mt-5">{children}</dl>
    </div>
  );
}

function Row({ label, value, strong = false, dark = false }: { label: string; value: string; strong?: boolean; dark?: boolean }) {
  return (
    <div className={`flex items-baseline justify-between gap-4 border-b py-3 last:border-b-0 ${dark ? "border-night-line" : "border-line"}`}>
      <dt className={`text-[0.875rem] ${dark ? "text-white/65" : "text-ink-muted"}`}>{label}</dt>
      <dd
        className={`nums whitespace-nowrap text-right tracking-[-0.015em] ${strong ? "text-[1.0625rem] font-semibold" : "text-[0.9375rem] font-medium"} ${
          dark ? "text-white" : "text-night"
        }`}
      >
        {value}
      </dd>
    </div>
  );
}

function FinancingSwitch({ value, onChange }: { value: LtvKey; onChange: (key: LtvKey) => void }) {
  return (
    <div className="flex items-center gap-4">
      <span className="text-[0.875rem] text-ink-muted">Financování</span>
      <div className="relative inline-flex rounded-pill border border-line p-1" role="group" aria-label="Varianta financování">
        {LTV_VARIANTS.map((variant) => {
          const active = variant.key === value;
          return (
            <button
              key={variant.key}
              type="button"
              onClick={() => onChange(variant.key)}
              aria-pressed={active}
              className={`min-h-[40px] whitespace-nowrap rounded-pill px-4 text-[0.875rem] font-semibold transition-colors duration-300 ${
                active ? "bg-night text-white" : "text-ink-muted hover:text-night"
              }`}
            >
              <span className="sm:hidden">{variant.short}</span>
              <span className="hidden sm:inline">{variant.label}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
