"use client";

import { useRouter } from "next/navigation";
import { useEffect, useId, useRef, useState } from "react";
import { useFlow } from "@/components/flow/TestStateProvider";
import {
  CAPITAL_MAX,
  CAPITAL_MIN,
  CAPITAL_PRESETS,
  FINANCING_OPTIONS,
  GOAL_OPTIONS,
  HORIZON_OPTIONS,
  PRESELECT_DONT_KNOW,
  QUESTION_COPY,
  QUESTION_COUNT,
  TEST_UI_COPY,
  TIMING_OPTIONS,
  type ChoiceOption,
} from "@/config/questions";
import { MODEL_DEFAULTS } from "@/config/model";
import { affordablePrice } from "@/lib/model/finance";
import { formatMillions, formatNumber } from "@/lib/format";
import type { Answers } from "@/lib/routing";
import { capitalBucket, track } from "@/lib/analytics";

/**
 * The five-question investment calculator — brief kap. 5. Version 4 turns
 * it from a pastel form into an instrument:
 *
 *  - options are ruled rows, numbered, selectable with keys 1–5;
 *  - the answers given so far sit under the question as a trail the
 *    visitor can click to go back to any step;
 *  - the capital step shows the live recalculation as two ledger lines.
 *
 * Logic is unchanged from version 3: one question per screen, answers
 * survive Back, nothing is preselected (PRESELECT_DONT_KNOW), Continue is
 * enabled once the question is answered, and the funnel events fire.
 */

export function TestCard({ className = "" }: { className?: string }) {
  const router = useRouter();
  const flow = useFlow();
  const { step, answers } = flow;
  const headingRef = useRef<HTMLHeadingElement>(null);
  const firstRender = useRef(true);

  // Keep keyboard and screen-reader users with the card as it swaps.
  useEffect(() => {
    if (firstRender.current) {
      firstRender.current = false;
      return;
    }
    headingRef.current?.focus();
  }, [step]);

  // kap. 13 — start event once, and one per completed step.
  const startedRef = useRef(false);
  useEffect(() => {
    if (startedRef.current) return;
    startedRef.current = true;
    track("test_start");
  }, []);

  const answered = isAnswered(answers, step);

  const goNext = () => {
    if (!answered) return;
    track("test_step_complete", {
      step,
      ...(step === 2 ? { budget_band: capitalBucket(answers.capital) } : {}),
    });
    if (step < QUESTION_COUNT) {
      flow.next();
      return;
    }
    flow.markCompleted();
    router.push("/vase-cesta");
  };

  return (
    <section
      className={`relative overflow-hidden rounded-panel bg-pure text-night shadow-[var(--shadow-card)] ${className}`}
      aria-label="Investiční propočet"
    >
      <header className="px-6 pt-6 sm:px-9 sm:pt-8">
        <div className="flex items-center justify-between gap-4">
          <p className="t-label text-ink-faint">Investiční propočet</p>
          <p className="nums text-[0.8125rem] font-medium text-ink-muted">
            <span className="text-night">{String(step).padStart(2, "0")}</span>
            <span className="mx-1.5 text-line">/</span>
            {String(QUESTION_COUNT).padStart(2, "0")}
          </p>
        </div>
        <div className="mt-5 h-px w-full bg-line" aria-hidden>
          <div
            className="h-px bg-night transition-[width] duration-700 ease-[var(--ease-out)]"
            style={{ width: `${(step / QUESTION_COUNT) * 100}%` }}
          />
        </div>
        <p className="sr-only" aria-live="polite">
          {TEST_UI_COPY.progress(step, QUESTION_COUNT)}
        </p>
      </header>

      <div key={step} className="v4-step px-6 pb-2 pt-7 sm:px-9">
        {step === 1 ? (
          <ChoiceQuestion
            title={QUESTION_COPY.goal.title}
            headingRef={headingRef}
            name="goal"
            options={GOAL_OPTIONS.filter((o) => !o.isDontKnow)}
            value={answers.goal}
            onChange={(v) => flow.setAnswer("goal", v)}
            dontKnow={{
              label: "Zatím nevím, poraďte mi",
              selected: answers.goal === "unsure",
              onSelect: () => flow.setAnswer("goal", "unsure"),
            }}
          />
        ) : null}

        {step === 2 ? (
          <CapitalQuestion
            headingRef={headingRef}
            value={answers.capital}
            onChange={(v) => flow.setAnswer("capital", v)}
            onSubmit={goNext}
          />
        ) : null}

        {step === 3 ? (
          <ChoiceQuestion
            title={QUESTION_COPY.horizon.title}
            headingRef={headingRef}
            name="horizon"
            options={HORIZON_OPTIONS.filter((o) => !o.isDontKnow)}
            value={answers.horizon}
            onChange={(v) => flow.setAnswer("horizon", v)}
            compact
            dontKnow={{
              label: "Zatím nevím",
              selected: answers.horizon === "unsure",
              onSelect: () => flow.setAnswer("horizon", "unsure"),
            }}
          />
        ) : null}

        {step === 4 ? (
          <ChoiceQuestion
            title={QUESTION_COPY.financing.title}
            headingRef={headingRef}
            name="financing"
            options={FINANCING_OPTIONS}
            value={answers.financing}
            onChange={(v) => flow.setAnswer("financing", v)}
          />
        ) : null}

        {step === 5 ? (
          <ChoiceQuestion
            title={QUESTION_COPY.timing.title}
            hint={QUESTION_COPY.timing.hint}
            headingRef={headingRef}
            name="timing"
            options={TIMING_OPTIONS}
            value={answers.timing}
            onChange={(v) => flow.setAnswer("timing", v)}
            compact
          />
        ) : null}
      </div>

      <footer className="flex items-center justify-between gap-4 border-t border-line px-6 py-5 sm:px-9">
        {step > 1 ? (
          <button
            type="button"
            onClick={flow.back}
            className="group inline-flex min-h-[48px] items-center gap-2 text-[0.9375rem] font-medium text-ink-muted transition-colors hover:text-night"
          >
            <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden className="transition-transform duration-300 group-hover:-translate-x-1">
              <path d="M14 8H3M7 4L3 8l4 4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
            {TEST_UI_COPY.back}
          </button>
        ) : (
          <p className="text-[0.8125rem] text-ink-faint">{TEST_UI_COPY.freeResult}</p>
        )}

        <button
          type="button"
          onClick={goNext}
          disabled={!answered}
          className="group inline-flex min-h-[52px] shrink-0 items-center justify-center gap-3 rounded-pill bg-coral px-7 text-[0.9375rem] font-semibold text-night transition-[background-color,opacity] duration-300 hover:bg-coral-deep disabled:cursor-not-allowed disabled:bg-lavender disabled:text-ink-faint"
        >
          {step === QUESTION_COUNT ? TEST_UI_COPY.finish : TEST_UI_COPY.next}
          <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden className="transition-transform duration-300 group-hover:translate-x-1">
            <path d="M2 8h11M9 4l4 4-4 4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </button>
      </footer>

      <AnswerTrail answers={answers} step={step} onJump={flow.setStep} />

      <style jsx>{`
        .v4-step {
          animation: v4-step-in 700ms var(--ease-out) both;
        }
        @keyframes v4-step-in {
          from {
            opacity: 0;
            transform: translateY(14px);
            filter: blur(2px);
          }
          to {
            opacity: 1;
            transform: none;
            filter: none;
          }
        }
      `}</style>
    </section>
  );
}

function isAnswered(answers: Answers, step: number): boolean {
  switch (step) {
    case 1:
      return answers.goal !== null;
    case 2:
      return answers.capital !== null && answers.capital >= CAPITAL_MIN;
    case 3:
      return answers.horizon !== null;
    case 4:
      return answers.financing !== null;
    case 5:
      return answers.timing !== null;
    default:
      return false;
  }
}

/** Answers given so far, each a way back to its question. */
function AnswerTrail({
  answers,
  step,
  onJump,
}: {
  answers: Answers;
  step: number;
  onJump: (step: number) => void;
}) {
  const label = <T extends string>(options: ChoiceOption<T>[], value: T | null) =>
    options.find((o) => o.value === value)?.label ?? null;

  const items: { step: number; text: string | null }[] = [
    { step: 1, text: answers.goal === "unsure" ? "Zatím nevím" : label(GOAL_OPTIONS, answers.goal) },
    { step: 2, text: answers.capital !== null ? `${formatNumber(answers.capital)} Kč` : null },
    { step: 3, text: answers.horizon === "unsure" ? "Horizont zatím nevím" : label(HORIZON_OPTIONS, answers.horizon) },
    { step: 4, text: label(FINANCING_OPTIONS, answers.financing) },
    { step: 5, text: label(TIMING_OPTIONS, answers.timing) },
  ];
  const shown = items.filter((item) => item.text && item.step !== step);
  if (shown.length === 0) return null;

  return (
    <nav aria-label="Vaše odpovědi" className="border-t border-line bg-white/60 px-6 py-4 sm:px-9">
      <ul className="flex flex-wrap gap-x-5 gap-y-2">
        {shown.map((item) => (
          <li key={item.step}>
            <button
              type="button"
              onClick={() => onJump(item.step)}
              className="group inline-flex min-h-[32px] items-center gap-2 text-[0.8125rem] text-ink-muted hover:text-night"
              aria-label={`Upravit odpověď ${item.step}: ${item.text}`}
            >
              <span className="nums text-ink-faint">{String(item.step).padStart(2, "0")}</span>
              <span className="link-draw max-w-[22ch] truncate">{item.text}</span>
            </button>
          </li>
        ))}
      </ul>
    </nav>
  );
}

function ChoiceQuestion<T extends string>({
  title,
  hint,
  headingRef,
  name,
  options,
  value,
  onChange,
  dontKnow,
  compact = false,
}: {
  title: string;
  hint?: string;
  headingRef: React.RefObject<HTMLHeadingElement | null>;
  name: string;
  options: ChoiceOption<T>[];
  value: T | null;
  onChange: (value: T) => void;
  dontKnow?: { label: string; selected: boolean; onSelect: () => void };
  /** Short labels sit two to a row on wider screens. */
  compact?: boolean;
}) {
  const headingId = useId();

  // kap. 5 can be read as asking for "Zatím nevím" preselected. Off by
  // default; honoured here when the config switch is on.
  useEffect(() => {
    if (PRESELECT_DONT_KNOW && dontKnow && value === null) dontKnow.onSelect();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Number keys pick an option — a small thing that makes it feel like a tool.
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null;
      if (target && /^(INPUT|TEXTAREA|SELECT)$/.test(target.tagName) && (target as HTMLInputElement).type !== "radio") return;
      if (event.metaKey || event.ctrlKey || event.altKey) return;
      const index = Number(event.key) - 1;
      if (Number.isInteger(index) && index >= 0 && index < options.length) {
        onChange(options[index].value);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [options, onChange]);

  return (
    <fieldset aria-labelledby={headingId}>
      <h2
        id={headingId}
        ref={headingRef}
        tabIndex={-1}
        className="text-[clamp(1.5rem,2.3vw,2rem)] font-medium leading-[1.12] tracking-[-0.03em] text-night outline-none"
      >
        {title}
      </h2>
      {hint ? <p className="mt-2.5 text-[0.9375rem] text-ink-muted">{hint}</p> : null}

      <div className={`mt-6 border-t border-line ${compact ? "sm:grid sm:grid-cols-2 sm:gap-x-8" : ""}`}>
        {options.map((option, index) => {
          const checked = value === option.value;
          return (
            <label
              key={option.value}
              className={`group relative flex min-h-[60px] cursor-pointer items-center gap-4 border-b border-line py-3.5 pl-3 pr-2 transition-colors duration-300 has-[:focus-visible]:outline has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-night ${
                checked ? "bg-lavender" : "hover:bg-white"
              }`}
            >
              <span
                aria-hidden
                className={`absolute inset-y-0 left-0 w-[2px] transition-colors duration-300 ${checked ? "bg-night" : "bg-transparent"}`}
              />
              <input
                type="radio"
                name={name}
                value={option.value}
                checked={checked}
                onChange={() => onChange(option.value)}
                className="sr-only"
              />
              <span
                aria-hidden
                className={`nums flex h-7 w-7 shrink-0 items-center justify-center rounded-full border text-[0.75rem] font-semibold transition-colors duration-300 ${
                  checked ? "border-night bg-night text-white" : "border-line text-ink-faint group-hover:border-night/40"
                }`}
              >
                {checked ? (
                  <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
                    <path d="M2.5 6.5l2.2 2.2L9.5 3.8" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                ) : (
                  index + 1
                )}
              </span>
              <span className="flex-1">
                <span className="block text-[1rem] font-medium leading-snug text-night">{option.label}</span>
                {option.hint ? (
                  <span className="mt-0.5 block text-[0.8125rem] leading-snug text-ink-muted">{option.hint}</span>
                ) : null}
              </span>
            </label>
          );
        })}
      </div>

      {dontKnow ? (
        <button
          type="button"
          onClick={dontKnow.onSelect}
          aria-pressed={dontKnow.selected}
          className={`mt-4 inline-flex min-h-[44px] items-center gap-2.5 text-[0.9375rem] font-medium ${
            dontKnow.selected ? "text-night" : "text-ink-muted hover:text-night"
          }`}
        >
          <span
            aria-hidden
            className={`h-2 w-2 rounded-full border transition-colors ${dontKnow.selected ? "border-night bg-night" : "border-ink-faint"}`}
          />
          <span className="link-draw">{dontKnow.label}</span>
        </button>
      ) : null}
    </fieldset>
  );
}

function CapitalQuestion({
  headingRef,
  value,
  onChange,
  onSubmit,
}: {
  headingRef: React.RefObject<HTMLHeadingElement | null>;
  value: number | null;
  onChange: (value: number | null) => void;
  onSubmit: () => void;
}) {
  const inputId = useId();
  const [raw, setRaw] = useState(value !== null ? formatNumber(value) : "");

  useEffect(() => {
    setRaw(value !== null ? formatNumber(value) : "");
  }, [value]);

  const commit = (text: string) => {
    setRaw(text);
    const digits = text.replace(/\D/g, "");
    if (digits === "") {
      onChange(null);
      return;
    }
    onChange(Math.min(CAPITAL_MAX, Number(digits)));
  };

  const price70 = value ? affordablePrice(value, 0.7, MODEL_DEFAULTS.entryCostRate) : null;
  const price80 = value ? affordablePrice(value, 0.8, MODEL_DEFAULTS.entryCostRate) : null;
  const tooLow = value !== null && value < CAPITAL_MIN;

  return (
    <div>
      <h2
        ref={headingRef}
        tabIndex={-1}
        className="text-[clamp(1.5rem,2.3vw,2rem)] font-medium leading-[1.12] tracking-[-0.03em] text-night outline-none"
      >
        {QUESTION_COPY.capital.title}
      </h2>
      <p className="mt-2.5 text-[0.9375rem] text-ink-muted">{QUESTION_COPY.capital.hint}</p>

      <label htmlFor={inputId} className="sr-only">
        {QUESTION_COPY.capital.fieldLabel}
      </label>
      <div className="mt-7 flex items-baseline gap-3 border-b border-night pb-3">
        <input
          id={inputId}
          inputMode="numeric"
          autoComplete="off"
          value={raw}
          onChange={(e) => commit(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") onSubmit();
          }}
          placeholder="900 000"
          aria-describedby={`${inputId}-help`}
          className="nums min-w-0 flex-1 border-0 bg-transparent text-[clamp(2.25rem,4vw,3.25rem)] font-normal leading-none tracking-[-0.045em] text-night outline-none placeholder:text-line"
        />
        <span className="text-[1.25rem] font-medium text-ink-faint">Kč</span>
      </div>

      <div className="mt-4 flex flex-wrap gap-x-5 gap-y-2" role="group" aria-label="Rychlá volba částky">
        {CAPITAL_PRESETS.map((preset) => (
          <button
            key={preset}
            type="button"
            onClick={() => onChange(preset)}
            aria-pressed={value === preset}
            className={`nums min-h-[40px] text-[0.9375rem] font-medium transition-colors ${
              value === preset ? "text-night" : "text-ink-muted hover:text-night"
            }`}
          >
            <span className={`link-draw ${value === preset ? "[background-size:100%_1px]" : ""}`}>
              {formatNumber(preset)} Kč
            </span>
          </button>
        ))}
      </div>

      <div id={`${inputId}-help`} className="mt-7 min-h-[7.5rem]" aria-live="polite">
        {tooLow ? (
          <p className="text-[0.9375rem] text-notice">Zadejte prosím alespoň {formatNumber(CAPITAL_MIN)} Kč.</p>
        ) : price70 && price80 ? (
          <dl className="border-t border-line">
            <div className="flex items-baseline justify-between gap-4 border-b border-line py-3">
              <dt className="text-[0.9375rem] text-ink-muted">Byt s hypotékou na 70 % ceny</dt>
              <dd className="nums text-[1.25rem] font-medium tracking-[-0.02em] text-night">do {formatMillions(price70)}</dd>
            </div>
            <div className="flex items-baseline justify-between gap-4 border-b border-line py-3">
              <dt className="text-[0.9375rem] text-ink-muted">Byt s hypotékou na 80 % ceny</dt>
              <dd className="nums text-[1.25rem] font-medium tracking-[-0.02em] text-night">do {formatMillions(price80)}</dd>
            </div>
            <p className="pt-2.5 text-[0.75rem] text-ink-faint">Zhruba, včetně 3 % vstupních nákladů.</p>
          </dl>
        ) : (
          <p className="text-[0.9375rem] text-ink-faint">Zadejte částku a hned uvidíte, na jak drahý byt vystačí.</p>
        )}
      </div>
    </div>
  );
}
