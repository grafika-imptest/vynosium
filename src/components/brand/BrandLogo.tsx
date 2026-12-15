import Link from "next/link";

/**
 * Brand mark, rebuilt from the identity sheet in the brief (kap. 4,
 * Ukázka 1): a sun rising over a roof inside a coral tile, next to the
 * lowercase "výnosium" wordmark.
 *
 * Drawn in code to the proportions of the identity sheet; the same mark
 * is exported as files in /public/brand/v5 (symbol, favicon, OG). Swap in
 * the client's official SVG if one arrives; nothing else needs to change.
 */

const clipId = "vynosium-sun-clip";

export function BrandMark({ size = 40 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 48 48"
      fill="none"
      aria-hidden="true"
      className="shrink-0"
    >
      {/* Proportions measured from Ukázka 1: tile radius ~26 %, sun ~28 %
          of the tile, roof stroke ~8 %, apex just under the sun. */}
      <rect width="48" height="48" rx="12.5" fill="var(--coral)" />
      {/* The sun rises from behind the roof: only the part above it shows. */}
      <clipPath id={clipId}>
        <path d="M0 0H48V33.2L24 22.6L0 33.2Z" />
      </clipPath>
      <circle cx="24" cy="17.4" r="6.6" fill="var(--sun)" clipPath={`url(#${clipId})`} />
      <path
        d="M10.6 32.6 L24 23.4 L37.4 32.6"
        stroke="var(--night)"
        strokeWidth="3.9"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function BrandLogo({
  tone = "ink",
  href = "/test",
  size = 40,
  className = "",
}: {
  tone?: "ink" | "white";
  href?: string | null;
  size?: number;
  className?: string;
}) {
  const content = (
    <span className={`inline-flex items-center ${className}`} style={{ gap: Math.round(size * 0.24) }}>
      <BrandMark size={size} />
      <span
        style={{ fontSize: Math.round(size * 0.86) }}
        className={`font-extrabold leading-none tracking-[-0.045em] ${
          tone === "white" ? "text-white" : "text-night"
        }`}
      >
        výnosium
      </span>
    </span>
  );

  if (!href) return content;
  return (
    <Link href={href} aria-label="Výnosium — úvod" className="inline-flex">
      {content}
    </Link>
  );
}
