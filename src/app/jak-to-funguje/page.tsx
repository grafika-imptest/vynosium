import { PublicHeader } from "@/components/layout/PublicHeader";
import { Footer } from "@/components/layout/Footer";
import { MobileStickyCta } from "@/components/layout/MobileStickyCta";
import { Button } from "@/components/ui/primitives";
import { BeforeAfter, CtaBand, HowItWorks, WhatWeArrange } from "@/components/intro/IntroSections";
import { Faq } from "@/components/content/Faq";
import { GENERAL_FAQ } from "@/config/faq";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "Jak to funguje",
  description:
    "Pět otázek, výsledek zdarma, nabídka projektů a kontakt. Výběr bytu, rekonstrukci, nájemníka i správu zařídíme za vás.",
  path: "/jak-to-funguje",
});

export default function HowItWorksPage() {
  return (
    <>
      <PublicHeader />
      <main id="obsah" className="pb-24 lg:pb-0">
        <section className="bg-white">
          <div className="shell grid gap-10 pb-6 pt-16 lg:grid-cols-12 lg:items-end lg:pt-24">
            <div className="lg:col-span-8">
              <p className="pill-tag bg-peach text-night">Jak to funguje</p>
              <h1 className="t-hero mt-7 max-w-[13ch] text-night">Od pěti otázek ke konkrétnímu bytu</h1>
            </div>
            <div className="lg:col-span-4">
              <p className="t-lede text-ink-muted">
                Nejdřív zjistíme, co má byt přinést vám. Pak ukážeme propočet a projekty, které tomu odpovídají. Kontakt
                necháváte až ve chvíli, kdy chcete čísla na skutečném bytě.
              </p>
              <Button href="/test" className="mt-8">
                Spustit propočet
              </Button>
            </div>
          </div>
        </section>

        <HowItWorks index="01" />
        <WhatWeArrange index="02" />
        <BeforeAfter index="03" />
        <Faq items={GENERAL_FAQ} tone="lavender" />
        <CtaBand />
      </main>
      <MobileStickyCta label="Spočítat si to" href="/test" />
      <Footer />
    </>
  );
}
