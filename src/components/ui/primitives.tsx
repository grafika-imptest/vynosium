import Link from "next/link";
import type { ReactNode } from "react";
import { SOURCES, type SourceKey } from "@/config/site";

/* ---------------------------------------------------------------- Button */

type ButtonVariant = "primary" | "night" | "outline" | "quiet" | "light";

const BUTTON_BASE =
  "group inline-flex min-h-[52px] items-center justify-center gap-3 rounded-pill px-7 text-[1rem] font-bold leading-none transition-[background-color,color,border-color,transform] duration-300 active:scale-[0.98] disabled:pointer-events-none disabled:opacity-40";

const BUTTON_VARIANTS: Record<ButtonVariant, string> = {
  // Coral is the one action colour and always carries dark text.
  primary: "bg-coral text-night hover:bg-coral-deep",
  night: "bg-night text-white hover:bg-night-soft",
  outline: "border-2 border-night/15 bg-pure text-night hover:border-night",
  light: "bg-pure text-night hover:bg-sun",
  quiet: "px-0 text-night",
};

/** Arrow that nudges forward on hover — the buttons' only motion. */
function Arrow() {
  return (
    <svg
      width="16"
      height="16"
      viewBox="0 0 16 16"
      fill="none"
      aria-hidden="true"
      className="transition-transform duration-300 group-hover:translate-x-1"
    >
      <path d="M2 8h11M9 4l4 4-4 4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function Button({
  href,
  variant = "primary",
  children,
  className = "",
  type = "button",
  onClick,
  disabled,
  ariaLabel,
  arrow = true,
}: {
  href?: string;
  variant?: ButtonVariant;
  children: ReactNode;
  className?: string;
  type?: "button" | "submit";
  onClick?: () => void;
  disabled?: boolean;
  ariaLabel?: string;
  arrow?: boolean;
}) {
  const classes = `${BUTTON_BASE} ${BUTTON_VARIANTS[variant]} ${className}`;
  const content = (
    <>
      <span className={variant === "quiet" ? "link-draw" : ""}>{children}</span>
      {arrow ? <Arrow /> : null}
    </>
  );
  if (href) {
    return (
      <Link href={href} className={classes} aria-label={ariaLabel}>
        {content}
      </Link>
    );
  }
  return (
    <button type={type} onClick={onClick} disabled={disabled} className={classes} aria-label={ariaLabel}>
      {content}
    </button>
  );
}

/* ------------------------------------------------------------- Source tag */

/** Every project says which group it comes from (brief kap. 7.2). */
export function SourceBadge({ source, tone = "light" }: { source: SourceKey; tone?: "light" | "dark" }) {
  return (
    <span
      className={`pill-tag ${
        tone === "dark"
          ? "bg-pure/95 text-night"
          : source === "rl"
            ? "bg-coral-tint text-night"
            : "bg-lavender-deep text-night"
      }`}
    >
      <span aria-hidden className={`h-2 w-2 rounded-full ${source === "rl" ? "bg-coral" : "bg-plum"}`} />
      {SOURCES[source].label}
    </span>
  );
}

/* ----------------------------------------------------------------- Pieces */

export function Eyebrow({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <p className={`pill-tag bg-lavender text-night ${className}`}>{children}</p>;
}

/** "01 — Výběr" section marker: makes the page read as a document. */
export function SectionMark({
  index,
  label,
  tone = "ink",
  className = "",
}: {
  index: string;
  label: string;
  tone?: "ink" | "white";
  className?: string;
}) {
  return (
    <p
      className={`pill-tag ${tone === "white" ? "bg-white/10 text-white" : "bg-pure text-night ring-1 ring-night/10"} ${className}`}
    >
      <span
        aria-hidden
        className={`nums flex h-5 min-w-5 items-center justify-center rounded-full px-1 text-[0.6875rem] ${
          tone === "white" ? "bg-sun text-night" : "bg-coral text-night"
        }`}
      >
        {Number(index)}
      </span>
      <span>{label}</span>
    </p>
  );
}

export function Disclaimer({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <p className={`max-w-[76ch] text-[0.8125rem] leading-[1.6] text-ink-faint ${className}`}>{children}</p>;
}

export function StatusPill({
  children,
  tone = "neutral",
}: {
  children: ReactNode;
  tone?: "neutral" | "good" | "warn" | "muted";
}) {
  const dot = {
    neutral: "bg-ink-faint",
    good: "bg-positive",
    warn: "bg-coral",
    muted: "bg-line",
  } as const;
  return (
    <span className="pill-tag bg-pure/95 text-night shadow-[0_4px_14px_-6px_rgba(29,27,54,0.35)]">
      <span aria-hidden className={`h-2 w-2 rounded-full ${dot[tone]}`} />
      {children}
    </span>
  );
}

/** A figure with its label above and a note below — never a bare number. */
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
    white: "bg-pure text-night",
    night: "bg-night text-white",
    sun: "bg-sun text-night",
    coral: "bg-coral text-night",
  } as const;
  const labelTone = tone === "night" ? "text-white/70" : "text-night/70";
  return (
    <div className={`rounded-card px-5 py-4 ${tones[tone]} ${className}`}>
      <p className={`t-label ${labelTone}`}>{label}</p>
      <p className="t-figure mt-2">{value}</p>
      {note ? <p className={`mt-1.5 text-[0.75rem] ${labelTone}`}>{note}</p> : null}
    </div>
  );
}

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
    <header className={align === "center" ? "mx-auto max-w-[60ch] text-center" : "max-w-[52ch]"}>
      {eyebrow ? (
        <p className={`pill-tag ${tone === "white" ? "bg-white/10 text-white" : "bg-lavender text-night"}`} data-reveal>
          {eyebrow}
        </p>
      ) : null}
      <h2
        className={`t-h2 ${eyebrow ? "mt-6" : ""} ${tone === "white" ? "text-white" : "text-ink"}`}
        data-reveal
      >
        {title}
      </h2>
      {lede ? (
        <p
          className={`t-lede mt-6 ${align === "center" ? "mx-auto" : ""} max-w-[54ch] ${
            tone === "white" ? "text-white/70" : "text-ink-muted"
          }`}
          data-reveal
          data-reveal-delay="1"
        >
          {lede}
        </p>
      ) : null}
    </header>
  );
}
