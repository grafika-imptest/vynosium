import { PublicHeader } from "@/components/layout/PublicHeader";
import { Footer } from "@/components/layout/Footer";
import { IntroHero } from "@/components/intro/IntroHero";
import {
  BeforeAfter,
  CtaBand,
  HowItWorks,
  ModelSpotlight,
  PhotoMosaic,
  TrustProof,
  WhatWeArrange,
} from "@/components/intro/IntroSections";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "Nechte byt vydělávat za vás",
  description:
    "Za minutu si spočítáte, kolik by vám investiční byt vynášel. Výběr, rekonstrukci i nájemníka zařídíme my. Výsledek uvidíte hned, bez registrace.",
  path: "/test",
});

/**
 * Order follows brief kap. 5 (trust → how it works → what we arrange →
 * before/after → CTA). Version 4 adds the wall of real apartments and one
 * flat worked through in figures, so the product is seen before it is
 * described.
 */
export default function TestPage() {
  return (
    <>
      <PublicHeader overlay />
      <main id="obsah">
        <IntroHero />
        <TrustProof />
        <PhotoMosaic />
        <HowItWorks />
        <WhatWeArrange />
        <ModelSpotlight />
        <BeforeAfter />
        <CtaBand />
      </main>
      <Footer />
    </>
  );
}
