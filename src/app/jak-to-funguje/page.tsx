import { PublicHeader } from "@/components/layout/PublicHeader";
import { Footer } from "@/components/layout/Footer";
import { MobileStickyCta } from "@/components/layout/MobileStickyCta";
import { Button } from "@/components/ui/primitives";
import {
  BeforeAfter,
  CtaBand,
  HowItWorks,
  WhatWeArrange,
} from "@/components/intro/IntroSections";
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
          <div className="shell pb-4 pt-14 lg:pt-20">
            <h1 className="t-display max-w-[16ch] text-night">
              Od pěti otázek ke konkrétnímu bytu
            </h1>
            <p className="t-lede mt-5 max-w-[58ch] text-ink-muted">
              Nejdřív zjistíme, co má byt přinést vám. Pak ukážeme propočet a projekty, které tomu
              odpovídají. Kontakt necháváte až ve chvíli, kdy chcete čísla na skutečném bytě.
            </p>
            <Button href="/test" className="mt-8">
              Spustit propočet
            </Button>
          </div>
        </section>

        <HowItWorks />
        <WhatWeArrange />
        <BeforeAfter />
        <Faq items={GENERAL_FAQ} tone="lavender" />
        <CtaBand />
      </main>
      <MobileStickyCta label="Spočítat si to" href="/test" />
      <Footer />
    </>
  );
}
