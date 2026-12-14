import Link from "next/link";
import type { ReactNode } from "react";
import { SOURCES, type SourceKey } from "@/config/site";

/* ---------------------------------------------------------------- Button */

type ButtonVariant = "primary" | "night" | "outline" | "quiet";

const BUTTON_BASE =
  "inline-flex min-h-[48px] items-center justify-center gap-2 rounded-pill px-6 text-[0.9375rem] font-bold leading-none transition-[background-color,color,border-color,transform] duration-200 active:translate-y-px disabled:pointer-events-none disabled:opacity-40";

const BUTTON_VARIANTS: Record<ButtonVariant, string> = {
  // kap. 4: coral is the primary button and always carries dark text.
  primary: "bg-coral text-night hover:bg-coral-deep",
  night: "bg-night text-white hover:bg-night-soft",
  outline: "border-2 border-night text-night hover:bg-night hover:text-white",
  quiet: "text-night underline underline-offset-4 hover:text-coral-deep px-2",
};

export function Button({
  href,
  variant = "primary",
  children,
  className = "",
  type = "button",
  onClick,
  disabled,
  ariaLabel,
}: {
  href?: string;
  variant?: ButtonVariant;
  children: ReactNode;
  className?: string;
  type?: "button" | "submit";
  onClick?: () => void;
  disabled?: boolean;
  ariaLabel?: string;
}) {
  const classes = `${BUTTON_BASE} ${BUTTON_VARIANTS[variant]} ${className}`;
  if (href) {
    return (
      <Link href={href} className={classes} aria-label={ariaLabel}>
        {children}
      </Link>
    );
  }
  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled}
      className={classes}
      aria-label={ariaLabel}
    >
      {children}
    </button>
  );
}

/* ------------------------------------------------------------- Source tag */

/** kap. 7.2 — every card says which group the project comes from. */
export function SourceBadge({ source, tone = "light" }: { source: SourceKey; tone?: "light" | "dark" }) {
  const label = SOURCES[source].label;
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-pill px-3 py-1.5 text-[0.6875rem] font-bold uppercase tracking-[0.07em] ${
        tone === "dark" ? "bg-white/15 text-white" : "bg-night text-white"
      }`}
    >
      <span
        aria-hidden
        className={`h-1.5 w-1.5 rounded-full ${source === "rl" ? "bg-coral" : "bg-sun"}`}
      />
      {label}
    </span>
  );
}

/* ----------------------------------------------------------------- Pieces */

export function Eyebrow({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <p className={`t-label text-ink-faint ${className}`}>{children}</p>;
}

export function Disclaimer({ children, className = "" }: { children: ReactNode; className?: string }) {
  return (
    <p className={`max-w-[72ch] text-[0.8125rem] leading-[1.5] text-ink-muted ${className}`}>
      {children}
    </p>
  );
}

/** Status pill for availability and similar one-word states. */
export function StatusPill({
  children,
  tone = "neutral",
}: {
  children: ReactNode;
  tone?: "neutral" | "good" | "warn" | "muted";
}) {
  const tones = {
    neutral: "bg-lavender-deep text-night",
    good: "bg-sun text-night",
    warn: "bg-coral text-night",
    muted: "bg-line text-ink-muted",
  } as const;
  return (
    <span
      className={`inline-flex items-center rounded-pill px-3 py-1 text-[0.6875rem] font-bold uppercase tracking-[0.07em] ${tones[tone]}`}
    >
      {children}
    </span>
  );
}

/**
 * The signature element: a solid card of figures that sits on top of a
 * photograph. Deliberately opaque — the brief asks for floating number
 * cards, and a frosted panel would put the identity in the blur instead
 * of in the colour.
 */
export function FigureCard({
  label,
  value,
  note,
  tone = "white",
  className = "",
}: {
  label: string;
  value: ReactNode;
  note?: string;
  tone?: "white" | "night" | "sun" | "coral";
  className?: string;
}) {
  const tones = {
    white: "bg-white text-night",
    night: "bg-night text-white",
    sun: "bg-sun text-night",
    coral: "bg-coral text-night",
  } as const;
  const labelTone = tone === "night" ? "text-white/60" : "text-night/55";
  return (
    <div
      className={`rounded-card px-5 py-4 shadow-[var(--shadow-float)] ${tones[tone]} ${className}`}
    >
      <p className={`t-label ${labelTone}`}>{label}</p>
      <p className="t-figure mt-1.5">{value}</p>
      {note ? <p className={`mt-1 text-[0.75rem] ${labelTone}`}>{note}</p> : null}
    </div>
  );
}

/** Section header used across the content pages. */
export function SectionHeading({
  eyebrow,
  title,
  lede,
  align = "left",
  tone = "ink",
}: {
  eyebrow?: string;
  title: string;
  lede?: string;
  align?: "left" | "center";
  tone?: "ink" | "white";
}) {
  return (
    <header
      className={`${align === "center" ? "mx-auto max-w-[62ch] text-center" : "max-w-[46ch]"}`}
    >
      {eyebrow ? (
        <p className={`t-label ${tone === "white" ? "text-white/60" : "text-ink-faint"}`}>
          {eyebrow}
        </p>
      ) : null}
      <h2 className={`t-h2 ${eyebrow ? "mt-4" : ""} ${tone === "white" ? "text-white" : "text-ink"}`}>
        {title}
      </h2>
      {lede ? (
        <p
          className={`t-lede mt-5 ${align === "center" ? "mx-auto" : ""} max-w-[56ch] ${
            tone === "white" ? "text-white/75" : "text-ink-muted"
          }`}
        >
          {lede}
        </p>
      ) : null}
    </header>
  );
}
