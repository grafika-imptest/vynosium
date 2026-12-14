import Image from "@/components/ui/Photo";
import Link from "next/link";
import { PublicHeader } from "@/components/layout/PublicHeader";
import { Footer } from "@/components/layout/Footer";
import { MobileStickyCta } from "@/components/layout/MobileStickyCta";
import { Button, SectionHeading } from "@/components/ui/primitives";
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

export default function PathsOverviewPage() {
  return (
    <>
      <PublicHeader />
      <main id="obsah" className="pb-24 lg:pb-0">
        <section className="bg-white">
          <div className="shell pb-6 pt-14 lg:pt-20">
            <h1 className="t-display max-w-[16ch] text-night">
              Čtyři cesty, jak může byt vydělávat
            </h1>
            <p className="t-lede mt-5 max-w-[58ch] text-ink-muted">
              Liší se tím, odkud výnos přichází a jak dlouho na něj čekáte. Nemusíte vybírat hned —
              v testu se vás zeptáme na cíl a cestu vám doporučíme.
            </p>
            <Button href="/test" className="mt-8">
              Spustit propočet
            </Button>
          </div>
        </section>

        <section className="bg-white">
          <div className="shell section-y grid gap-6 md:grid-cols-2">
            {PATH_LIST.map((path) => (
              <article
                key={path.key}
                className="flex flex-col overflow-hidden rounded-panel ring-1 ring-line"
              >
                <div className="relative aspect-[16/9] bg-peach">
                  <Image
                    src={path.photo}
                    alt=""
                    fill
                    sizes="(max-width: 767px) 100vw, 45vw"
                    className="object-cover"
                  />
                </div>
                <div className="flex flex-1 flex-col p-7">
                  <h2 className="t-h3 text-night">{path.name}</h2>
                  <p className="mt-3 text-[1rem] leading-relaxed text-ink-muted">{path.summary}</p>
                  <p className="mt-4 text-[0.9375rem] leading-relaxed text-ink-muted">
                    Příklad ukazuje: {path.exampleShows}
                  </p>
                  {!path.hasVerifiedModel ? (
                    <p className="mt-4 rounded-chip bg-lavender px-3 py-2 text-[0.8125rem] text-night">
                      Modelový propočet u této cesty zatím neukazujeme.
                    </p>
                  ) : null}
                  <Link
                    href={`/${path.slug}`}
                    className="mt-6 inline-flex min-h-[48px] items-center justify-center self-start rounded-pill border-2 border-night px-6 text-[0.9375rem] font-bold text-night transition-colors hover:bg-night hover:text-white"
                  >
                    Víc o této cestě
                  </Link>
                </div>
              </article>
            ))}
          </div>
        </section>

        <SectionDivider />
        <Faq items={GENERAL_FAQ} tone="lavender" />
      </main>
      <MobileStickyCta label="Spočítat si to" href="/test" />
      <Footer />
    </>
  );
}

function SectionDivider() {
  return (
    <div className="bg-white">
      <div className="shell">
        <hr className="border-line" />
      </div>
    </div>
  );
}
