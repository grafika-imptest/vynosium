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
import { Icon, type IconName } from "@/components/ui/Icon";

/** Colour + icon per option, as on the identity sheet's tiles (Ukázka 1–2). */
const TINTS = ["bg-tint-sun", "bg-tint-peach", "bg-tint-lavender", "bg-tint-mint", "bg-coral-tint", "bg-sun-tint"] as const;
const OPTION_ICONS: Record<string, IconName> = {
  income: "key",
  capital: "trend",
  flip: "paint",
  wealth: "buildings",
  own: "wallet",
  mortgage: "bank",
  max: "trend",
  explain: "question",
  m3: "calendar",
  y1: "calendar",
  later: "clock",
  exploring: "search",
};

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
      className={`relative overflow-hidden rounded-panel bg-lavender text-night shadow-[var(--shadow-card)] ring-1 ring-night/5 ${className}`}
      aria-label="Investiční propočet"
    >
      <header className="px-5 pt-5 sm:px-8 sm:pt-7">
        <div className="flex items-center justify-between gap-4">
          <p className="text-[0.8125rem] font-bold text-ink-muted">Investiční propočet</p>
          <p className="nums rounded-pill bg-pure px-3 py-1 text-[0.8125rem] font-bold text-night">
            {TEST_UI_COPY.progress(step, QUESTION_COUNT)}
          </p>
        </div>
        <ol className="mt-4 grid grid-cols-5 gap-1.5" aria-hidden>
          {Array.from({ length: QUESTION_COUNT }, (_, i) => (
            <li
              key={i}
              className={`h-1.5 rounded-pill transition-colors duration-500 ${
                i + 1 < step ? "bg-night" : i + 1 === step ? "bg-coral" : "bg-lavender-deep"
              }`}
            />
          ))}
        </ol>
        <p className="sr-only" aria-live="polite">
          {TEST_UI_COPY.progress(step, QUESTION_COUNT)}
        </p>
      </header>

      <div key={step} className="v5-step px-5 pb-2 pt-6 sm:px-8">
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

      <footer className="flex items-center justify-between gap-3 px-5 pb-5 pt-4 sm:px-8 sm:pb-7">
        {step > 1 ? (
          <button
            type="button"
            onClick={flow.back}
            className="group inline-flex min-h-[48px] shrink-0 items-center gap-2 rounded-pill bg-pure px-4 text-[0.9375rem] sm:px-5 font-bold text-night ring-1 ring-night/10 transition-colors hover:ring-night/40"
          >
            <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden className="transition-transform duration-300 group-hover:-translate-x-1">
              <path d="M14 8H3M7 4L3 8l4 4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
            {TEST_UI_COPY.back}
          </button>
        ) : (
          <span className="text-[0.8125rem] text-ink-muted">Zabere to minutu.</span>
        )}

        <button
          type="button"
          onClick={goNext}
          disabled={!answered}
          className="group inline-flex min-h-[52px] min-w-0 items-center justify-center gap-2 whitespace-nowrap rounded-pill bg-coral px-5 text-[0.9375rem] font-bold sm:shrink-0 sm:gap-3 sm:px-7 sm:text-[1rem] text-night shadow-[0_10px_24px_-12px_rgba(242,100,63,0.8)] transition-[background-color,opacity,transform] duration-300 hover:bg-coral-deep active:scale-[0.98] disabled:cursor-not-allowed disabled:bg-lavender-deep disabled:text-ink-muted disabled:shadow-none"
        >
          {step === QUESTION_COUNT ? TEST_UI_COPY.finish : TEST_UI_COPY.next}
          <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden className="transition-transform duration-300 group-hover:translate-x-1">
            <path d="M2 8h11M9 4l4 4-4 4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </button>
      </footer>

      <AnswerTrail answers={answers} step={step} onJump={flow.setStep} />

      <style jsx>{`
        .v5-step {
          animation: v5-step-in 560ms var(--ease-out) both;
        }
        @keyframes v5-step-in {
          from {
            opacity: 0;
            transform: translateX(18px);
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
    <nav aria-label="Vaše odpovědi" className="border-t border-night/10 px-5 py-3.5 sm:px-8">
      <ul className="flex flex-wrap gap-x-5 gap-y-2">
        {shown.map((item) => (
          <li key={item.step}>
            <button
              type="button"
              onClick={() => onJump(item.step)}
              className="group inline-flex min-h-[32px] items-center gap-2 rounded-pill bg-pure/70 px-3 text-[0.8125rem] text-ink-muted hover:bg-pure hover:text-night"
              aria-label={`Upravit odpověď ${item.step}: ${item.text}`}
            >
              <span className="nums font-bold text-night">{item.step}</span>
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
        className="text-[clamp(1.375rem,2.1vw,1.75rem)] font-extrabold leading-[1.12] tracking-[-0.025em] text-night outline-none"
      >
        {title}
      </h2>
      {hint ? <p className="mt-2 text-[0.9375rem] text-ink-muted">{hint}</p> : null}

      <div className={`mt-5 grid gap-2.5 ${compact || options.length === 4 ? "sm:grid-cols-2" : ""}`}>
        {options.map((option, index) => {
          const checked = value === option.value;
          return (
            <label
              key={option.value}
              className={`group relative flex min-h-[64px] cursor-pointer items-center gap-3.5 rounded-card bg-pure px-3.5 py-3 ring-2 transition-[box-shadow,transform] duration-300 has-[:focus-visible]:outline has-[:focus-visible]:outline-3 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-plum ${
                checked ? "ring-night" : "ring-transparent hover:-translate-y-0.5 hover:shadow-[0_10px_24px_-16px_rgba(29,27,54,0.45)]"
              }`}
            >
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
                className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-night transition-colors duration-300 ${
                  checked ? "bg-night text-white" : TINTS[index % TINTS.length]
                }`}
              >
                {checked ? (
                  <svg width="16" height="16" viewBox="0 0 12 12" fill="none">
                    <path d="M2.5 6.5l2.2 2.2L9.5 3.8" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                ) : OPTION_ICONS[option.value] ? (
                  <Icon name={OPTION_ICONS[option.value]} size={18} />
                ) : (
                  <span className="nums text-[0.875rem] font-extrabold">{index + 1}</span>
                )}
              </span>
              <span className="flex-1">
                <span className="block text-[0.9875rem] font-bold leading-snug text-night">{option.label}</span>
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
          className={`mt-2.5 flex min-h-[52px] w-full items-center justify-center gap-2.5 rounded-card border-2 border-dashed text-[0.9375rem] font-bold transition-colors ${
            dontKnow.selected ? "border-night bg-pure text-night" : "border-night/15 text-night hover:border-night/40 hover:bg-pure/60"
          }`}
        >
          {dontKnow.selected ? (
            <svg width="16" height="16" viewBox="0 0 12 12" fill="none" aria-hidden>
              <path d="M2.5 6.5l2.2 2.2L9.5 3.8" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          ) : null}
          {dontKnow.label}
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
        className="text-[clamp(1.375rem,2.1vw,1.75rem)] font-extrabold leading-[1.12] tracking-[-0.025em] text-night outline-none"
      >
        {QUESTION_COPY.capital.title}
      </h2>
      <p className="mt-2.5 text-[0.9375rem] text-ink-muted">{QUESTION_COPY.capital.hint}</p>

      <label htmlFor={inputId} className="sr-only">
        {QUESTION_COPY.capital.fieldLabel}
      </label>
      <div className="mt-5 flex items-baseline gap-3 rounded-card bg-pure px-5 py-4 ring-2 ring-transparent focus-within:ring-night">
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
          className="nums min-w-0 flex-1 border-0 bg-transparent text-[clamp(2rem,3.6vw,2.75rem)] font-extrabold leading-none tracking-[-0.04em] text-night outline-none placeholder:text-lavender-deep"
        />
        <span className="text-[1.25rem] font-extrabold text-ink-faint">Kč</span>
      </div>

      <div className="mt-3 flex flex-wrap gap-2" role="group" aria-label="Rychlá volba částky">
        {CAPITAL_PRESETS.map((preset) => (
          <button
            key={preset}
            type="button"
            onClick={() => onChange(preset)}
            aria-pressed={value === preset}
            className={`nums min-h-[44px] rounded-pill px-4 text-[0.9375rem] font-bold transition-colors ${
              value === preset ? "bg-night text-white" : "bg-pure text-night hover:bg-sun-tint"
            }`}
          >
            {formatNumber(preset)} Kč
          </button>
        ))}
      </div>

      <div id={`${inputId}-help`} className="mt-4 min-h-[7.5rem]" aria-live="polite">
        {tooLow ? (
          <p className="text-[0.9375rem] text-notice">Zadejte prosím alespoň {formatNumber(CAPITAL_MIN)} Kč.</p>
        ) : price70 && price80 ? (
          <div>
            <p className="text-[0.875rem] leading-relaxed text-ink-muted">
              S hypotékou na 70 % ceny to stačí na byt zhruba za {formatMillions(price70)}, s hypotékou na 80 % zhruba
              za {formatMillions(price80)} (včetně vstupních nákladů).
            </p>
            <dl className="mt-3 grid grid-cols-2 gap-2" aria-hidden>
              <div className="rounded-card bg-pure px-4 py-3">
                <dt className="text-[0.8125rem] font-bold text-ink-muted">s hypotékou 70 %</dt>
                <dd className="nums mt-1 text-[1.375rem] font-extrabold tracking-[-0.03em] text-night">{formatMillions(price70)}</dd>
              </div>
              <div className="rounded-card bg-sun px-4 py-3">
                <dt className="text-[0.8125rem] font-bold text-night/75">s hypotékou 80 %</dt>
                <dd className="nums mt-1 text-[1.375rem] font-extrabold tracking-[-0.03em] text-night">{formatMillions(price80)}</dd>
              </div>
            </dl>
            <p className="pt-2 text-[0.75rem] text-ink-faint">Skutečnou dostupnost určuje aktuální nabídka.</p>
          </div>
        ) : (
          <p className="text-[0.9375rem] text-ink-faint">Zadejte částku a hned uvidíte, na jak drahý byt vystačí.</p>
        )}
      </div>
    </div>
  );
}
