"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { BrandLogo } from "@/components/brand/BrandLogo";
import { Button } from "@/components/ui/primitives";
import { NAV_LINKS, SOURCES } from "@/config/site";

/**
 * Public header — kap. 3: the portal navigation plus the way into the test.
 * The group relationship sits next to the brand at every width (kap. 5),
 * not only in the footer. With `overlay` the bar is fixed over the hero;
 * it gains a floating pill shape once the page scrolls.
 */
export function PublicHeader({ overlay = false }: { overlay?: boolean }) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header className={`${overlay ? "fixed" : "sticky"} inset-x-0 top-0 z-50 px-2 pt-2 sm:px-4 sm:pt-3`}>
      <div
        className={`mx-auto flex h-[64px] max-w-[var(--max-w-wide)] items-center justify-between gap-6 rounded-pill pl-4 pr-2 transition-[background-color,box-shadow] duration-500 sm:h-[72px] sm:pl-6 ${
          scrolled || open
            ? "bg-pure/95 shadow-[0_10px_30px_-18px_rgba(29,27,54,0.35)] ring-1 ring-night/5 backdrop-blur-md"
            : "bg-pure/90 ring-1 ring-night/5 backdrop-blur-md"
        }`}
      >
        <div className="flex min-w-0 items-center gap-4">
          <BrandLogo size={34} />
          <span className="hidden h-8 w-px bg-line min-[420px]:block" aria-hidden />
          <p className="hidden text-[0.6875rem] leading-tight text-ink-muted min-[420px]:block sm:text-[0.75rem]">
            nabídka skupin
            <br />
            <strong className="font-bold text-night">
              {SOURCES.rl.label} · {SOURCES.cfb.short}
            </strong>
          </p>
        </div>

        <nav className="hidden items-center gap-1 xl:flex" aria-label="Hlavní navigace">
          {NAV_LINKS.map((link) => {
            const active = pathname === link.href || pathname.startsWith(`${link.href}/`);
            return (
              <Link
                key={link.href}
                href={link.href}
                aria-current={active ? "page" : undefined}
                className={`inline-flex min-h-[44px] items-center whitespace-nowrap rounded-pill px-4 text-[0.9375rem] font-bold transition-colors ${
                  active ? "bg-lavender text-night" : "text-night/80 hover:bg-lavender hover:text-night"
                }`}
              >
                {link.label}
              </Link>
            );
          })}
        </nav>

        <div className="flex items-center gap-2">
          <span className="hidden sm:block">
            <Button href="/test#propocet" className="min-h-[48px] px-6" arrow={false}>
              Spočítat si to
            </Button>
          </span>
          <button
            type="button"
            className="flex h-12 w-12 items-center justify-center rounded-full bg-lavender xl:hidden"
            aria-expanded={open}
            aria-controls="mobile-nav"
            onClick={() => setOpen((v) => !v)}
          >
            <span className="sr-only">{open ? "Zavřít menu" : "Otevřít menu"}</span>
            <span aria-hidden className="relative block h-3 w-5">
              <span
                className={`absolute left-0 h-0.5 w-5 rounded bg-night transition-all duration-300 ${open ? "top-1.5 rotate-45" : "top-0"}`}
              />
              <span
                className={`absolute left-0 h-0.5 w-5 rounded bg-night transition-all duration-300 ${open ? "top-1.5 -rotate-45" : "top-3"}`}
              />
            </span>
          </button>
        </div>
      </div>

      {open ? (
        <div id="mobile-nav" className="mx-auto mt-2 max-w-[var(--max-w-wide)] rounded-panel bg-pure p-4 shadow-[var(--shadow-card)] xl:hidden">
          <p className="px-3 pb-3 text-[0.8125rem] text-ink-muted sm:hidden">
            Nabídka skupin <strong className="font-bold text-night">{SOURCES.rl.label}</strong> a{" "}
            <strong className="font-bold text-night">{SOURCES.cfb.label}</strong>
          </p>
          <nav className="flex flex-col gap-1" aria-label="Mobilní navigace">
            {NAV_LINKS.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setOpen(false)}
                className="flex min-h-[56px] items-center rounded-card px-3 text-[1.25rem] font-extrabold tracking-[-0.02em] text-night hover:bg-lavender"
              >
                {link.label}
              </Link>
            ))}
            <Button href="/test#propocet" className="mt-3 w-full">
              Spočítat si to
            </Button>
          </nav>
        </div>
      ) : null}
    </header>
  );
}
