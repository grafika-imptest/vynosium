import Link from "next/link";
import { BrandLogo } from "@/components/brand/BrandLogo";
import { LEGAL_LINKS, NAV_LINKS, SITE, SOURCES } from "@/config/site";

/**
 * Nothing here invents an operator, address or phone number: every one of
 * those is null in config until Výnosium supplies it, and the block is
 * simply left out rather than printing a bracketed placeholder (kap. 14).
 */
export function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer className="on-night bg-night text-white">
      <div className="shell grid gap-12 py-16 md:grid-cols-[1.4fr_1fr_1fr] md:py-20">
        <div>
          <BrandLogo tone="white" size={36} />
          <p className="mt-5 max-w-[34ch] text-[0.9375rem] leading-relaxed text-white/70">
            Zprostředkováváme investiční byty ze skupin {SOURCES.rl.label} a {SOURCES.cfb.label}.
            Vyberete cíl, my najdeme byt, spočítáme ekonomiku a postaráme se o správu.
          </p>
          {SITE.address ? (
            <p className="mt-5 text-[0.9375rem] text-white/70">
              {SITE.address.street}
              <br />
              {SITE.address.zip} {SITE.address.city}
            </p>
          ) : null}
        </div>

        <nav aria-label="Navigace v patičce">
          <p className="t-label text-white/50">Web</p>
          <ul className="mt-4 flex flex-col gap-3">
            {NAV_LINKS.map((link) => (
              <li key={link.href}>
                <Link href={link.href} className="text-[0.9375rem] text-white/80 hover:text-white">
                  {link.label}
                </Link>
              </li>
            ))}
            <li>
              <Link href="/test" className="text-[0.9375rem] font-bold text-sun hover:text-white">
                Spočítat si výnos
              </Link>
            </li>
          </ul>
        </nav>

        <div>
          <p className="t-label text-white/50">Kontakt</p>
          <ul className="mt-4 flex flex-col gap-3">
            {SITE.phone ? (
              <li>
                <a href={`tel:${SITE.phone.replace(/\s/g, "")}`} className="text-[0.9375rem] text-white/80 hover:text-white">
                  {SITE.phone}
                </a>
              </li>
            ) : null}
            {SITE.email ? (
              <li>
                <a href={`mailto:${SITE.email}`} className="text-[0.9375rem] text-white/80 hover:text-white">
                  {SITE.email}
                </a>
              </li>
            ) : null}
            {!SITE.phone && !SITE.email ? (
              <li className="text-[0.9375rem] text-white/60">
                Ozvěte se nám přes{" "}
                <Link href="/test" className="underline underline-offset-4 hover:text-white">
                  nezávazný propočet
                </Link>
                .
              </li>
            ) : null}
          </ul>
        </div>
      </div>

      <div className="border-t border-night-line">
        <div className="shell flex flex-col gap-4 py-6 sm:flex-row sm:items-center sm:justify-between">
          <ul className="flex flex-wrap gap-x-6 gap-y-2">
            {LEGAL_LINKS.map((link) => (
              <li key={link.href}>
                <Link href={link.href} className="text-[0.8125rem] text-white/60 hover:text-white">
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
          <p className="text-[0.8125rem] text-white/50">
            {SITE.operator ? `${SITE.operator} · ` : ""}© {year} {SITE.name}
          </p>
        </div>
      </div>
    </footer>
  );
}
