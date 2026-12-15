import Link from "next/link";
import { BrandLogo } from "@/components/brand/BrandLogo";
import { SOURCES } from "@/config/site";

/**
 * Compact header for the test and the result — brief kap. 3: the brand,
 * the group relationship and a way back to the answers. Nothing else
 * competes with the result.
 */
export function CompactHeader({ editHref = "/test#propocet" }: { editHref?: string }) {
  return (
    <header className="sticky top-0 z-40 px-2 pt-2 sm:px-4 sm:pt-3">
      <div className="mx-auto flex h-[64px] max-w-[var(--max-w-wide)] items-center justify-between gap-4 rounded-pill bg-pure/95 pl-4 pr-2 shadow-[0_10px_30px_-18px_rgba(29,27,54,0.35)] ring-1 ring-night/5 backdrop-blur-md sm:h-[68px] sm:pl-6">
        <div className="flex min-w-0 items-center gap-4">
          <BrandLogo size={32} />
          <p className="hidden text-[0.75rem] leading-tight text-ink-muted md:block">
            nabídka skupin
            <br />
            <strong className="font-bold text-night">
              {SOURCES.rl.label} · {SOURCES.cfb.short}
            </strong>
          </p>
        </div>
        <Link
          href={editHref}
          aria-label="Upravit odpovědi"
          className="inline-flex min-h-[48px] shrink-0 items-center gap-2 whitespace-nowrap rounded-pill bg-lavender px-4 sm:px-5 text-[0.9375rem] font-bold text-night transition-colors hover:bg-lavender-deep"
        >
          <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden>
            <path d="M10.5 2.5l3 3L6 13H3v-3l7.5-7.5z" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" />
          </svg>
          <span className="sm:hidden">Upravit</span>
          <span className="hidden sm:inline">Upravit odpovědi</span>
        </Link>
      </div>
    </header>
  );
}
