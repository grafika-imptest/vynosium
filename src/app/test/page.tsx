import { PublicHeader } from "@/components/layout/PublicHeader";
import { Footer } from "@/components/layout/Footer";
import { IntroHero } from "@/components/intro/IntroHero";
import {
  BeforeAfter,
  CtaBand,
  HowItWorks,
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

export default function TestPage() {
  return (
    <>
      <PublicHeader />
      <main id="obsah">
        <IntroHero />
        <TrustProof />
        <HowItWorks />
        <WhatWeArrange />
        <BeforeAfter />
        <CtaBand />
      </main>
      <Footer />
    </>
  );
}
