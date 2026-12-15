import Link from "next/link";
import { withBasePath } from "@/lib/basePath";
import { BrandLogo } from "@/components/brand/BrandLogo";
import { LEGAL_LINKS, NAV_LINKS, SITE, SOURCES } from "@/config/site";
import { PATH_LIST } from "@/config/paths";

/**
 * Nothing here invents an operator, address or phone number: those are
 * null in config until Výnosium supplies them, and the block is left out
 * rather than printing a placeholder (brief kap. 14).
 */
export function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer className="on-night bg-night text-white">
      <div className="shell pb-12 pt-16 md:pt-20">
        <div className="grid gap-16 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <BrandLogo tone="white" size={34} />
            <p className="mt-10 max-w-[22ch] text-[clamp(1.75rem,2.6vw,2.5rem)] font-medium leading-[1.1] tracking-[-0.035em] text-white">
              Byt, který vydělává. Práci s ním necháte na nás.
            </p>
            <p className="mt-10 text-[0.8125rem] font-bold text-white/70">Nabídka skupin</p>
            <div className="mt-4 flex flex-wrap items-center gap-x-8 gap-y-4">
              {[SOURCES.rl, SOURCES.cfb].map((source) => (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  key={source.key}
                  src={withBasePath(source.logoWhite)}
                  alt={source.label}
                  width={Math.round(36 * source.logoRatio)}
                  height={36}
                  className="h-9 w-auto opacity-90"
                />
              ))}
            </div>
          </div>

          <nav aria-label="Navigace v patičce" className="lg:col-span-2 lg:col-start-7">
            <p className="t-label text-white/40">Web</p>
            <ul className="mt-6 flex flex-col gap-3.5">
              {NAV_LINKS.map((link) => (
                <li key={link.href}>
                  <Link href={link.href} className="link-draw text-[0.9375rem] text-white/75 hover:text-white">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <div className="lg:col-span-2">
            <p className="t-label text-white/40">Investiční cesty</p>
            <ul className="mt-6 flex flex-col gap-3.5">
              {PATH_LIST.map((path) => (
                <li key={path.key}>
                  <Link href={`/${path.slug}`} className="link-draw text-[0.9375rem] text-white/75 hover:text-white">
                    {path.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div className="lg:col-span-2">
            <p className="t-label text-white/40">Kontakt</p>
            <ul className="mt-6 flex flex-col gap-3.5">
              {SITE.phone ? (
                <li>
                  <a href={`tel:${SITE.phone.replace(/\s/g, "")}`} className="link-draw text-[0.9375rem] text-white/75 hover:text-white">
                    {SITE.phone}
                  </a>
                </li>
              ) : null}
              {SITE.email ? (
                <li>
                  <a href={`mailto:${SITE.email}`} className="link-draw text-[0.9375rem] text-white/75 hover:text-white">
                    {SITE.email}
                  </a>
                </li>
              ) : null}
              <li>
                <Link href="/test" className="link-draw text-[0.9375rem] font-semibold text-sun">
                  Nezávazný propočet
                </Link>
              </li>
            </ul>
            {SITE.address ? (
              <p className="mt-6 text-[0.875rem] leading-relaxed text-white/55">
                {SITE.address.street}
                <br />
                {SITE.address.zip} {SITE.address.city}
              </p>
            ) : null}
          </div>
        </div>

        <p className="mt-20 max-w-[68ch] text-[0.8125rem] leading-relaxed text-white/45">
          Výnosium zprostředkovává investiční byty ze skupin {SOURCES.rl.label} a {SOURCES.cfb.label}.
          Propočty na webu jsou modelové a nepředstavují zaručený výsledek ani investiční doporučení.
        </p>

        <div className="mt-10 flex flex-col gap-4 border-t border-night-line pt-8 sm:flex-row sm:items-center sm:justify-between">
          <ul className="flex flex-wrap gap-x-7 gap-y-2">
            {LEGAL_LINKS.map((link) => (
              <li key={link.href}>
                <Link href={link.href} className="link-draw text-[0.8125rem] text-white/55 hover:text-white">
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
          <p className="text-[0.8125rem] text-white/40">
            {SITE.operator ? `${SITE.operator} · ` : ""}© {year} {SITE.name}
          </p>
        </div>
      </div>
    </footer>
  );
}
