"use client";

import { useMemo } from "react";
import Image from "@/components/ui/Photo";
import { useFlow } from "@/components/flow/TestStateProvider";
import { TestCard } from "@/components/flow/TestCard";
import { CountUp } from "@/components/motion/CountUp";
import { heroVariantFor, DEFAULT_HERO } from "@/config/campaigns";
import { MODEL_DEFAULTS } from "@/config/model";
import { SOURCES } from "@/config/site";
import { showcaseModel } from "@/lib/model/showcase";
import { formatMillions } from "@/lib/format";

const HERO_PHOTO = "/photo/v4/fasada-soumrak.jpg";

/**
 * Intro — brief kap. 5. The first question is visible immediately, as
 * the brief requires, but now as an instrument laid over a full-bleed
 * photograph of real architecture at dusk rather than a pastel card.
 *
 * Under the headline sits one line of three figures from the model (the
 * Arrived principle: a few large numbers with small labels), marked as
 * an illustrative example.
 */
export function IntroHero() {
  const { campaign } = useFlow();
  const variant = useMemo(
    () =>
      heroVariantFor({
        creative: campaign.creative,
        utmCampaign: campaign.utmCampaign,
        utmContent: campaign.utmContent,
      }),
    [campaign]
  );
  // Campaigns may swap the photo; the default keeps the version-4 hero.
  const photo = variant.key === DEFAULT_HERO.key ? HERO_PHOTO : variant.photo;

  const model = showcaseModel("ltv70");
  const tenYear = Math.round(model.main.totalResult / 1000) * 1000;
  const monthly = Math.round(model.monthlyRemainderFirstYear);

  return (
    <section id="propocet" className="scroll-mt-0 on-night relative isolate overflow-hidden bg-night text-white">
      <div className="absolute inset-0 -z-10">
        <Image
          src={photo}
          alt=""
          fill
          priority
          sizes="100vw"
          // Over-scaled so the parallax drift never exposes the edges.
          className="scale-[1.14] object-cover object-[60%_center]"
          data-parallax
        />
        {/* Scrim for legibility — dense under the copy, open over the building. */}
        <div className="absolute inset-0 bg-[linear-gradient(90deg,rgba(29,27,54,0.92)_0%,rgba(29,27,54,0.72)_42%,rgba(29,27,54,0.28)_100%)]" />
        <div className="absolute inset-x-0 bottom-0 h-1/3 bg-[linear-gradient(0deg,rgba(29,27,54,0.85),transparent)]" />
      </div>

      <div className="shell grid gap-14 pb-16 pt-[150px] lg:min-h-[100svh] lg:grid-cols-12 lg:items-end lg:gap-10 lg:pb-20 lg:pt-[170px]">
        <div className="lg:col-span-7 lg:pb-6">
          <p className="t-label text-white/60" data-reveal>
            {SOURCES.rl.label} · {SOURCES.cfb.label}
          </p>
          <h1 className="t-hero mt-7 max-w-[10ch] text-white" data-reveal data-reveal-delay="1">
            {variant.headline}
          </h1>
          <p className="t-lede mt-8 max-w-[44ch] text-white/75" data-reveal data-reveal-delay="2">
            {variant.sub}
          </p>

          <dl className="mt-12 grid max-w-[40rem] border-t border-white/20 sm:mt-14 sm:grid-cols-3" data-reveal data-reveal-delay="3">
            <HeroFigure label="Vlastní peníze" value={<CountUp value={Math.round(model.ownMoney)} suffix=" Kč" />} />
            <HeroFigure label="Měsíčně zbývá" value={<CountUp value={monthly} prefix="+ " suffix=" Kč" />} />
            <HeroFigure
              label="Za 10 let"
              value={<CountUp value={tenYear} prefix="+ " suffix=" Kč" />}
              accent
            />
          </dl>
          <p className="mt-4 text-[0.75rem] text-white/45" data-reveal data-reveal-delay="3">
            Ilustrační model bytu za {formatMillions(MODEL_DEFAULTS.price)}, hypotéka 70 %. Nejde o aktuální nabídku ani
            zaručený výsledek.
          </p>
        </div>

        <div className="lg:col-span-5" data-reveal data-reveal-delay="2">
          <TestCard />
        </div>
      </div>

      {variant.photoIsIllustration ? (
        <span className="t-label absolute bottom-4 right-4 text-white/60">Ilustrace</span>
      ) : null}
    </section>
  );
}

function HeroFigure({
  label,
  value,
  accent = false,
}: {
  label: string;
  value: React.ReactNode;
  accent?: boolean;
}) {
  return (
    <div className="flex items-baseline justify-between gap-4 border-b border-white/15 py-3.5 sm:block sm:border-b-0 sm:border-r sm:py-0 sm:pr-4 sm:pt-5 sm:last:border-r-0 sm:[&:not(:first-child)]:pl-6">
      <dt className="t-label text-white/50">{label}</dt>
      <dd
        className={`whitespace-nowrap text-[1.25rem] font-normal leading-none tracking-[-0.035em] sm:mt-3 sm:text-[clamp(1.125rem,2vw,1.75rem)] ${
          accent ? "text-sun" : "text-white"
        }`}
      >
        {value}
      </dd>
    </div>
  );
}
