"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { BrandLogo } from "@/components/brand/BrandLogo";
import { Button } from "@/components/ui/primitives";
import { NAV_LINKS, SITE } from "@/config/site";

/**
 * Public header. With `overlay` it sits transparent over a dark,
 * full-bleed hero photograph and turns into the paper bar once the page
 * scrolls. The group relationship stays visible at every width (kap. 5).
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

  const dark = overlay && !scrolled && !open;

  return (
    <header
      className={`${overlay ? "fixed" : "sticky"} inset-x-0 top-0 z-50 transition-[background-color,border-color,color] duration-500 ${
        dark ? "border-b border-white/10 bg-transparent" : "border-b border-line bg-white/92 backdrop-blur-md"
      }`}
    >
      <div className={`transition-colors duration-500 ${dark ? "bg-transparent" : "bg-night"}`}>
        <p
          className={`shell py-2 text-center text-[0.5625rem] font-medium uppercase tracking-[0.1em] sm:text-[0.6875rem] sm:tracking-[0.16em] ${
            dark ? "text-white/60" : "text-white/70"
          }`}
        >
          {SITE.groupLine}
        </p>
      </div>

      <div className="shell flex h-[76px] items-center justify-between gap-8">
        <BrandLogo size={34} tone={dark ? "white" : "ink"} />

        <nav className="hidden items-center gap-9 lg:flex" aria-label="Hlavní navigace">
          {NAV_LINKS.map((link) => {
            const active = pathname === link.href || pathname.startsWith(`${link.href}/`);
            return (
              <Link
                key={link.href}
                href={link.href}
                aria-current={active ? "page" : undefined}
                className={`link-draw whitespace-nowrap text-[0.875rem] font-medium transition-colors ${
                  dark ? "text-white/85 hover:text-white" : "text-night/75 hover:text-night"
                } ${active ? (dark ? "!text-white" : "!text-night") : ""}`}
                style={active ? { backgroundSize: "100% 1px" } : undefined}
              >
                {link.label}
              </Link>
            );
          })}
        </nav>

        <div className="hidden lg:block">
          <Button href="/test" variant={dark ? "light" : "primary"} className="min-h-[44px] px-5">
            Spočítat výnos
          </Button>
        </div>

        <button
          type="button"
          className="flex h-11 w-11 items-center justify-center lg:hidden"
          aria-expanded={open}
          aria-controls="mobile-nav"
          onClick={() => setOpen((v) => !v)}
        >
          <span className="sr-only">{open ? "Zavřít menu" : "Otevřít menu"}</span>
          <span aria-hidden className="relative block h-3 w-6">
            <span
              className={`absolute left-0 h-px w-6 transition-all duration-300 ${dark ? "bg-white" : "bg-night"} ${
                open ? "top-1.5 rotate-45" : "top-0"
              }`}
            />
            <span
              className={`absolute left-0 h-px w-6 transition-all duration-300 ${dark ? "bg-white" : "bg-night"} ${
                open ? "top-1.5 -rotate-45" : "top-3"
              }`}
            />
          </span>
        </button>
      </div>

      {open ? (
        <div id="mobile-nav" className="border-t border-line bg-white lg:hidden">
          <nav className="shell flex flex-col py-6" aria-label="Mobilní navigace">
            {NAV_LINKS.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setOpen(false)}
                className="flex min-h-[56px] items-center border-b border-line text-[1.375rem] font-medium tracking-[-0.02em] text-night"
              >
                {link.label}
              </Link>
            ))}
            <Button href="/test" className="mt-6 w-full">
              Spočítat výnos
            </Button>
          </nav>
        </div>
      ) : null}
    </header>
  );
}
