/**
 * Small line-icon set for the test tiles and the "what we arrange" blocks.
 * Drawn on a 24-grid, 2px stroke, round caps — friendly enough for the
 * variant-B identity without drifting into clip-art.
 */

export type IconName =
  | "key"
  | "trend"
  | "tools"
  | "buildings"
  | "question"
  | "wallet"
  | "clock"
  | "calendar"
  | "bank"
  | "search"
  | "paint"
  | "shield"
  | "check"
  | "arrowRight"
  | "arrowLeft";

const PATHS: Record<IconName, React.ReactNode> = {
  key: (
    <>
      <circle cx="8" cy="12" r="3.5" />
      <path d="M11.5 12H21" />
      <path d="M18 12v3" />
      <path d="M21 12v2.5" />
    </>
  ),
  trend: (
    <>
      <path d="M3 17l5.5-5.5 3.5 3.5L21 6" />
      <path d="M15 6h6v6" />
    </>
  ),
  tools: (
    <>
      <path d="M4 20l7-7" />
      <path d="M13.5 6.5l4-4a4.5 4.5 0 01-5.5 5.5l-6 6a2.5 2.5 0 103 3l6-6a4.5 4.5 0 015.5-5.5l-4 4z" />
    </>
  ),
  buildings: (
    <>
      <path d="M3 21V9l6-3v15" />
      <path d="M9 21V4l6 2.5V21" />
      <path d="M15 21v-9l6 2.5V21" />
      <path d="M2 21h20" />
    </>
  ),
  question: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M9.5 9.5a2.5 2.5 0 114 2c-.9.7-1.5 1.2-1.5 2.3" />
      <path d="M12 17.5h.01" />
    </>
  ),
  wallet: (
    <>
      <path d="M3 7.5A2.5 2.5 0 015.5 5H18v3" />
      <path d="M3 7.5V18a2 2 0 002 2h14a2 2 0 002-2v-7a2 2 0 00-2-2H5.5" />
      <path d="M17 13.5h.01" />
    </>
  ),
  clock: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M12 7v5l3.5 2" />
    </>
  ),
  calendar: (
    <>
      <rect x="3" y="5" width="18" height="16" rx="2.5" />
      <path d="M3 10h18" />
      <path d="M8 3v4M16 3v4" />
    </>
  ),
  bank: (
    <>
      <path d="M3 10l9-5 9 5" />
      <path d="M5 10v8M10 10v8M14 10v8M19 10v8" />
      <path d="M3 21h18" />
    </>
  ),
  search: (
    <>
      <circle cx="11" cy="11" r="6.5" />
      <path d="M16 16l4.5 4.5" />
    </>
  ),
  paint: (
    <>
      <rect x="3" y="4" width="18" height="7" rx="2" />
      <path d="M12 11v4a2 2 0 002 2h1a2 2 0 012 2v1" />
      <rect x="13" y="19" width="6" height="3" rx="1.5" />
    </>
  ),
  shield: (
    <>
      <path d="M12 3l7 3v6c0 4-3 7.5-7 9-4-1.5-7-5-7-9V6l7-3z" />
      <path d="M9 12l2 2 4-4" />
    </>
  ),
  check: <path d="M4 12.5l5 5L20 7" />,
  arrowRight: (
    <>
      <path d="M4 12h15" />
      <path d="M13 6l6 6-6 6" />
    </>
  ),
  arrowLeft: (
    <>
      <path d="M20 12H5" />
      <path d="M11 6l-6 6 6 6" />
    </>
  ),
};

export function Icon({
  name,
  size = 22,
  className = "",
}: {
  name: IconName;
  size?: number;
  className?: string;
}) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={className}
    >
      {PATHS[name]}
    </svg>
  );
}

/** Pastel disc behind an icon, as on the option tiles in the identity sheet. */
export function IconDisc({
  name,
  tint,
  size = 44,
}: {
  name: IconName;
  tint: "sun" | "peach" | "lavender" | "mint";
  size?: number;
}) {
  const tints = {
    sun: "bg-tint-sun",
    peach: "bg-tint-peach",
    lavender: "bg-tint-lavender",
    mint: "bg-tint-mint",
  } as const;
  return (
    <span
      className={`inline-flex shrink-0 items-center justify-center rounded-full text-night ${tints[tint]}`}
      style={{ width: size, height: size }}
    >
      <Icon name={name} size={Math.round(size * 0.5)} />
    </span>
  );
}
