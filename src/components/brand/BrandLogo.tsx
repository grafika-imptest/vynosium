import Link from "next/link";

/**
 * Brand mark, rebuilt from the identity sheet in the brief (kap. 4,
 * Ukázka 1): a sun rising over a roof inside a coral tile, next to the
 * lowercase "výnosium" wordmark.
 *
 * It is drawn rather than loaded as a file because no variant-B logo
 * asset was supplied — the one in /public/brand belongs to the rejected
 * navy identity. Swap in the official SVG when it arrives; nothing else
 * needs to change.
 */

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
      <rect width="48" height="48" rx="14" fill="var(--coral)" />
      {/* The sun clears the roofline. */}
      <circle cx="24" cy="21.5" r="7" fill="var(--sun)" />
      {/* Roof / rising vector. */}
      <path
        d="M11 31.5 L24 18.5 L37 31.5"
        stroke="var(--night)"
        strokeWidth="5.5"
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
    <span className={`inline-flex items-center gap-3 ${className}`}>
      <BrandMark size={size} />
      <span
        className={`text-[1.4rem] font-extrabold tracking-[-0.03em] ${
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
