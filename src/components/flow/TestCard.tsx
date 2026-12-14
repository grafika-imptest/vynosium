"use client";

import { useRouter } from "next/navigation";
import { useEffect, useId, useRef, useState } from "react";
import { useFlow } from "@/components/flow/TestStateProvider";
import { Icon, IconDisc, type IconName } from "@/components/ui/Icon";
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
 * The five-question test — brief kap. 5.
 *
 * One question per screen, answers survive Back, nothing is preselected
 * (the identity sheet shows "Zatím nevím" as a link under the tiles, not
 * as a checked option — see PRESELECT_DONT_KNOW for the switch).
 *
 * Options are real radio inputs inside a fieldset so that arrow keys,
 * labels and screen readers work without re-implementing any of it.
 */

type TileTint = "sun" | "peach" | "lavender" | "mint";

const GOAL_ICONS: Record<string, { icon: IconName; tint: TileTint }> = {
  income: { icon: "key", tint: "sun" },
  capital: { icon: "trend", tint: "peach" },
  flip: { icon: "tools", tint: "lavender" },
  wealth: { icon: "buildings", tint: "mint" },
  unsure: { icon: "question", tint: "lavender" },
};

const HORIZON_ICONS: TileTint[] = ["peach", "sun", "lavender", "mint", "sun", "lavender"];
const FINANCING_ICONS: Record<string, { icon: IconName; tint: TileTint }> = {
  own: { icon: "wallet", tint: "sun" },
  mortgage: { icon: "bank", tint: "lavender" },
  max: { icon: "trend", tint: "peach" },
  explain: { icon: "question", tint: "mint" },
};
const TIMING_ICONS: Record<string, { icon: IconName; tint: TileTint }> = {
  m3: { icon: "clock", tint: "peach" },
  y1: { icon: "calendar", tint: "sun" },
  later: { icon: "calendar", tint: "lavender" },
  exploring: { icon: "search", tint: "mint" },
};

export function TestCard({ className = "" }: { className?: string }) {
  const router = useRouter();
  const flow = useFlow();
  const { step, answers } = flow;
  const headingRef = useRef<HTMLHeadingElement>(null);
  const firstRender = useRef(true);

  // Move focus to the new question so keyboard and screen-reader users
  // are not left behind when the card swaps.
  useEffect(() => {
    if (firstRender.current) {
      firstRender.current = false;
      return;
    }
    headingRef.current?.focus();
  }, [step]);

  const answered = isAnswered(answers, step);

  // kap. 13 — the funnel needs a start event and one per completed step.
  const startedRef = useRef(false);
  useEffect(() => {
    if (startedRef.current) return;
    startedRef.current = true;
    track("test_start");
  }, []);

  const goNext = () => {
    track("test_step_complete", {
      step,
      ...(step === 2 ? { capital_bucket: capitalBucket(answers.capital) } : {}),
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
      className={`rounded-panel bg-lavender p-6 shadow-[var(--shadow-card)] sm:p-8 ${className}`}
      aria-label="Investiční test"
    >
      <Progress step={step} />

      <div key={step} className="test-step mt-6">
        {step === 1 ? (
          <ChoiceQuestion
            title={QUESTION_COPY.goal.title}
            headingRef={headingRef}
            name="goal"
            options={GOAL_OPTIONS.filter((o) => !o.isDontKnow)}
            value={answers.goal}
            onChange={(v) => flow.setAnswer("goal", v)}
            iconFor={(value) => GOAL_ICONS[value]}
            columns={2}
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
            iconFor={(_, index) => ({ icon: "clock", tint: HORIZON_ICONS[index] ?? "lavender" })}
            columns={2}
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
            iconFor={(value) => FINANCING_ICONS[value]}
            columns={1}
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
            iconFor={(value) => TIMING_ICONS[value]}
            columns={2}
          />
        ) : null}
      </div>

      <div className="mt-7 flex items-center justify-between gap-4">
        {step > 1 ? (
          <button
            type="button"
            onClick={flow.back}
            className="inline-flex min-h-[48px] items-center gap-2 rounded-pill px-4 text-[0.9375rem] font-bold text-night hover:text-coral-deep"
          >
            <Icon name="arrowLeft" size={18} />
            {TEST_UI_COPY.back}
          </button>
        ) : (
          <span />
        )}

        <button
          type="button"
          onClick={goNext}
          disabled={!answered}
          className="inline-flex min-h-[52px] items-center justify-center gap-2 rounded-pill bg-coral px-7 text-[1rem] font-bold text-night transition-colors hover:bg-coral-deep disabled:pointer-events-none disabled:opacity-40"
        >
          {step === QUESTION_COUNT ? TEST_UI_COPY.finish : TEST_UI_COPY.next}
          <Icon name="arrowRight" size={18} />
        </button>
      </div>

      <style jsx>{`
        .test-step {
          animation: step-in var(--dur-ui) var(--ease-out) both;
        }
        @keyframes step-in {
          from {
            opacity: 0;
            transform: translateX(12px);
          }
          to {
            opacity: 1;
            transform: translateX(0);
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

function Progress({ step }: { step: number }) {
  return (
    <div className="flex items-center justify-between gap-4">
      <div className="flex flex-1 items-center gap-1.5" aria-hidden="true">
        {Array.from({ length: QUESTION_COUNT }, (_, i) => (
          <span
            key={i}
            className={`h-1.5 flex-1 rounded-pill transition-colors duration-300 ${
              i < step ? "bg-night" : "bg-white"
            }`}
          />
        ))}
      </div>
      <span className="rounded-pill bg-white px-3 py-1.5 text-[0.75rem] font-bold text-night">
        {step} z {QUESTION_COUNT}
      </span>
      <span className="sr-only" aria-live="polite">
        {TEST_UI_COPY.progress(step, QUESTION_COUNT)}
      </span>
    </div>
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
  iconFor,
  columns,
  dontKnow,
}: {
  title: string;
  hint?: string;
  headingRef: React.RefObject<HTMLHeadingElement | null>;
  name: string;
  options: ChoiceOption<T>[];
  value: T | null;
  onChange: (value: T) => void;
  iconFor: (value: T, index: number) => { icon: IconName; tint: TileTint } | undefined;
  columns: 1 | 2;
  dontKnow?: { label: string; selected: boolean; onSelect: () => void };
}) {
  const headingId = useId();

  // kap. 5 can be read as requiring "Zatím nevím" to start selected. It is
  // off by default (see PRESELECT_DONT_KNOW); honoured here when switched on.
  useEffect(() => {
    if (PRESELECT_DONT_KNOW && dontKnow && value === null) dontKnow.onSelect();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <fieldset aria-labelledby={headingId}>
      <h2 id={headingId} ref={headingRef} tabIndex={-1} className="t-h3 text-night outline-none">
        {title}
      </h2>
      {hint ? <p className="mt-2 text-[0.9375rem] text-ink-muted">{hint}</p> : null}

      {/*
        Two columns only once the hero column is genuinely wide (xl). At lg
        the left column is ~600px, and two tiles there break every label
        onto three lines.
      */}
      <div className={`mt-5 grid gap-3 ${columns === 2 ? "xl:grid-cols-2" : "grid-cols-1"}`}>
        {options.map((option, index) => {
          const config = iconFor(option.value, index);
          const checked = value === option.value;
          return (
            <label
              key={option.value}
              /* The radio itself is visually hidden, so the tile has to
                 show the focus ring on its behalf (kap. 13). */
              className={`group flex min-h-[64px] cursor-pointer items-center gap-4 rounded-card bg-white px-4 py-3 transition-[box-shadow,outline-color] has-[:focus-visible]:outline-[3px] has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-night ${
                checked
                  ? "outline outline-[2.5px] outline-night"
                  : "outline outline-[2.5px] outline-transparent hover:outline-night/20"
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
              {config ? <IconDisc name={config.icon} tint={config.tint} /> : null}
              <span className="flex-1">
                <span className="block text-[1rem] font-bold leading-snug text-night">
                  {option.label}
                </span>
                {option.hint ? (
                  <span className="mt-0.5 block text-[0.8125rem] leading-snug text-ink-muted">
                    {option.hint}
                  </span>
                ) : null}
              </span>
              {/* Only the chosen tile carries a mark; an empty circle on
                  every tile eats the width the labels need. */}
              {checked ? (
                <span
                  aria-hidden="true"
                  className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-night text-white"
                >
                  <Icon name="check" size={13} />
                </span>
              ) : null}
            </label>
          );
        })}
      </div>

      {dontKnow ? (
        <div className="mt-4 text-center">
          <button
            type="button"
            onClick={dontKnow.onSelect}
            aria-pressed={dontKnow.selected}
            className={`min-h-[44px] rounded-pill px-4 text-[0.9375rem] font-bold underline underline-offset-4 ${
              dontKnow.selected ? "text-coral-deep" : "text-night hover:text-coral-deep"
            }`}
          >
            {dontKnow.label}
          </button>
        </div>
      ) : null}
    </fieldset>
  );
}

function CapitalQuestion({
  headingRef,
  value,
  onChange,
}: {
  headingRef: React.RefObject<HTMLHeadingElement | null>;
  value: number | null;
  onChange: (value: number | null) => void;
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
    const parsed = Math.min(CAPITAL_MAX, Number(digits));
    onChange(parsed);
  };

  const price70 = value ? affordablePrice(value, 0.7, MODEL_DEFAULTS.entryCostRate) : null;
  const price80 = value ? affordablePrice(value, 0.8, MODEL_DEFAULTS.entryCostRate) : null;
  const tooLow = value !== null && value < CAPITAL_MIN;

  return (
    <div>
      <h2 ref={headingRef} tabIndex={-1} className="t-h3 text-night outline-none">
        {QUESTION_COPY.capital.title}
      </h2>
      <p className="mt-2 text-[0.9375rem] text-ink-muted">{QUESTION_COPY.capital.hint}</p>

      <div className="mt-5">
        <label htmlFor={inputId} className="t-label text-ink-faint">
          {QUESTION_COPY.capital.fieldLabel}
        </label>
        <div className="mt-2 flex items-center gap-3 rounded-card bg-white px-5 py-3">
          <input
            id={inputId}
            inputMode="numeric"
            autoComplete="off"
            value={raw}
            onChange={(e) => commit(e.target.value)}
            placeholder="900 000"
            aria-describedby={`${inputId}-help`}
            className="min-h-[44px] w-full border-0 bg-transparent text-[1.5rem] font-extrabold tabular-nums text-night outline-none placeholder:text-ink-faint/60"
          />
          <span className="text-[1.25rem] font-extrabold text-ink-faint">Kč</span>
        </div>

        <div className="mt-3 flex flex-wrap gap-2">
          {CAPITAL_PRESETS.map((preset) => (
            <button
              key={preset}
              type="button"
              onClick={() => onChange(preset)}
              className={`min-h-[44px] rounded-pill px-4 text-[0.875rem] font-bold transition-colors ${
                value === preset
                  ? "bg-night text-white"
                  : "bg-white text-night hover:bg-lavender-deep"
              }`}
            >
              {formatNumber(preset)} Kč
            </button>
          ))}
        </div>

        <p id={`${inputId}-help`} className="mt-4 min-h-[3rem] text-[0.9375rem] leading-snug text-night">
          {tooLow ? (
            <span className="text-notice">
              Zadejte prosím alespoň {formatNumber(CAPITAL_MIN)} Kč.
            </span>
          ) : price70 && price80 ? (
            <span aria-live="polite">
              S hypotékou na 70 % ceny to stačí na byt zhruba za{" "}
              <strong className="font-extrabold">{formatMillions(price70)}</strong>, s hypotékou na
              80 % zhruba za <strong className="font-extrabold">{formatMillions(price80)}</strong>{" "}
              (včetně vstupních nákladů).
            </span>
          ) : (
            <span className="text-ink-muted">
              Zadejte částku a hned uvidíte, na jak drahý byt vystačí.
            </span>
          )}
        </p>
      </div>
    </div>
  );
}
