"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { BrandLogo } from "@/components/brand/BrandLogo";
import { Button } from "@/components/ui/primitives";
import { NAV_LINKS, SITE } from "@/config/site";

/**
 * Public portal header — brief kap. 3. The group relationship sits here,
 * not only in the footer (kap. 5).
 */
export function PublicHeader() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  return (
    <header className="sticky top-0 z-50 border-b border-line/70 bg-white/90 backdrop-blur-sm">
      {/* The group relationship stays visible at every width (kap. 5). */}
      <div className="bg-lavender xl:hidden">
        <p className="shell py-1.5 text-center text-[0.75rem] leading-tight text-ink-muted">
          {SITE.groupLine}
        </p>
      </div>
      <div className="shell flex h-[72px] items-center justify-between gap-6">
        <BrandLogo size={36} />

        <nav className="hidden items-center gap-6 lg:flex" aria-label="Hlavní navigace">
          {NAV_LINKS.map((link) => {
            const active = pathname === link.href || pathname.startsWith(`${link.href}/`);
            return (
              <Link
                key={link.href}
                href={link.href}
                className={`whitespace-nowrap text-[0.875rem] font-bold transition-colors ${
                  active ? "text-coral-deep" : "text-night hover:text-coral-deep"
                }`}
                aria-current={active ? "page" : undefined}
              >
                {link.label}
              </Link>
            );
          })}
        </nav>

        <div className="hidden items-center gap-5 lg:flex">
          {/* The group relationship belongs in the header (kap. 5), but it
              must not push the nav into two lines on a 1280 screen. */}
          <p className="hidden max-w-[22ch] text-right text-[0.75rem] leading-tight text-ink-muted xl:block">
            {SITE.groupLine}
          </p>
          <Button href="/test" className="shrink-0 whitespace-nowrap">
            Spočítat si to
          </Button>
        </div>

        <button
          type="button"
          className="flex h-11 w-11 items-center justify-center rounded-chip lg:hidden"
          aria-expanded={open}
          aria-controls="mobile-nav"
          onClick={() => setOpen((v) => !v)}
        >
          <span className="sr-only">{open ? "Zavřít menu" : "Otevřít menu"}</span>
          <svg width="22" height="16" viewBox="0 0 22 16" aria-hidden="true">
            {open ? (
              <>
                <path d="M1 1L21 15" stroke="var(--night)" strokeWidth="2.5" strokeLinecap="round" />
                <path d="M21 1L1 15" stroke="var(--night)" strokeWidth="2.5" strokeLinecap="round" />
              </>
            ) : (
              <>
                <path d="M0 1.5H22" stroke="var(--night)" strokeWidth="2.5" strokeLinecap="round" />
                <path d="M0 8H22" stroke="var(--night)" strokeWidth="2.5" strokeLinecap="round" />
                <path d="M0 14.5H22" stroke="var(--night)" strokeWidth="2.5" strokeLinecap="round" />
              </>
            )}
          </svg>
        </button>
      </div>

      {open ? (
        <div id="mobile-nav" className="border-t border-line bg-white lg:hidden">
          <div className="shell flex flex-col gap-1 py-4">
            {NAV_LINKS.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setOpen(false)}
                className="flex min-h-[48px] items-center text-[1.0625rem] font-bold text-night"
              >
                {link.label}
              </Link>
            ))}
            <p className="pt-2 text-[0.8125rem] text-ink-muted">{SITE.groupLine}</p>
            <Button href="/test" className="mt-3 w-full">
              Spočítat si to
            </Button>
          </div>
        </div>
      ) : null}
    </header>
  );
}
