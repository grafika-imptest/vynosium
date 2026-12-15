import Image from "@/components/ui/Photo";
import Link from "next/link";
import { PublicHeader } from "@/components/layout/PublicHeader";
import { Footer } from "@/components/layout/Footer";
import { MobileStickyCta } from "@/components/layout/MobileStickyCta";
import { Button } from "@/components/ui/primitives";
import { Faq } from "@/components/content/Faq";
import { GENERAL_FAQ } from "@/config/faq";
import { PATH_LIST } from "@/config/paths";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "Investiční cesty",
  description:
    "Čtyři způsoby, jak může investiční byt vydělávat: pasivní příjem, zhodnocení bytu rekonstrukcí, zhodnocení kapitálu a budování majetku.",
  path: "/investicni-cesty",
});

/**
 * Overview of the four paths. Version 4: alternating photographic rows,
 * each with its own numeral — four distinct strategies should not look
 * like four identical cards.
 */
export default function PathsOverviewPage() {
  return (
    <>
      <PublicHeader />
      <main id="obsah" className="pb-24 lg:pb-0">
        <section className="bg-white">
          <div className="shell grid gap-10 pb-10 pt-16 lg:grid-cols-12 lg:items-end lg:pt-24">
            <div className="lg:col-span-8">
              <p className="pill-tag bg-peach text-night">Investiční cesty</p>
              <h1 className="t-hero mt-7 max-w-[13ch] text-night">Čtyři cesty, jak může byt vydělávat</h1>
            </div>
            <div className="lg:col-span-4">
              <p className="t-lede text-ink-muted">
                Liší se tím, odkud výnos přichází a jak dlouho na něj čekáte. Nemusíte vybírat hned — v testu se vás
                zeptáme na cíl a cestu vám doporučíme.
              </p>
              <Button href="/test" className="mt-8">
                Spustit propočet
              </Button>
            </div>
          </div>
        </section>

        <section className="bg-white">
          <ol className="shell pb-[var(--section-y)] pt-10">
            {PATH_LIST.map((path, i) => (
              <li key={path.key} className="grid items-center gap-8 border-t border-line py-14 lg:grid-cols-12 lg:gap-10 lg:py-20">
                <Link
                  href={`/${path.slug}`}
                  tabIndex={-1}
                  aria-hidden
                  className={`photo-zoom relative block aspect-[4/3] overflow-hidden rounded-photo bg-peach lg:col-span-6 ${
                    i % 2 === 1 ? "lg:order-2 lg:col-start-7" : ""
                  }`}
                >
                  <Image src={`/photo/v4/cesta-${path.slug}.jpg`} alt="" fill sizes="(max-width: 1023px) 100vw, 50vw" className="object-cover" />
                  <span className="pill-tag absolute bottom-3 right-3 bg-pure/90 text-night">Ilustrační foto</span>
                </Link>
                <div className={`lg:col-span-5 ${i % 2 === 1 ? "lg:order-1 lg:col-start-1" : "lg:col-start-8"}`}>
                  <span className="nums inline-flex h-16 w-16 items-center justify-center rounded-full bg-sun text-[1.5rem] font-extrabold leading-none text-night">
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  <h2 className="t-h2 mt-6 text-night" data-reveal>
                    <Link href={`/${path.slug}`} className="link-draw">
                      {path.name}
                    </Link>
                  </h2>
                  <p className="t-lede mt-5 max-w-[46ch] text-ink-muted">{path.summary}</p>
                  <p className="mt-5 max-w-[50ch] border-t border-line pt-5 text-[0.9375rem] leading-relaxed text-ink-muted">
                    Příklad ukazuje: {path.exampleShows}
                  </p>
                  {!path.hasVerifiedModel ? (
                    <p className="mt-3 text-[0.8125rem] text-ink-faint">Modelový propočet u této cesty zatím neukazujeme.</p>
                  ) : null}
                  <Button href={`/${path.slug}`} variant="outline" className="mt-8">
                    Víc o této cestě
                  </Button>
                </div>
              </li>
            ))}
          </ol>
        </section>

        <Faq items={GENERAL_FAQ} tone="lavender" />
      </main>
      <MobileStickyCta label="Spočítat si to" href="/test" />
      <Footer />
    </>
  );
}
