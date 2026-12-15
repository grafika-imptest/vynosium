"use client";

import { useMemo } from "react";
import Image from "@/components/ui/Photo";
import { useFlow } from "@/components/flow/TestStateProvider";
import { TestCard } from "@/components/flow/TestCard";
import { CountUp } from "@/components/motion/CountUp";
import { heroVariantFor, DEFAULT_HERO, INTRO_COPY } from "@/config/campaigns";
import { MODEL_DEFAULTS } from "@/config/model";
import { SOURCES } from "@/config/site";
import { showcaseModel } from "@/lib/model/showcase";
import { formatCzk, formatMillions, formatPercent } from "@/lib/format";

/** Version 5 default: a real loft after renovation, warm daylight. */
const HERO_PHOTO = "/photo/v4/loft-schodiste.jpg";

/**
 * Intro — brief kap. 5 and Ukázka 2, made more colourful as kap. 4 asks.
 *
 * Desktop: headline and the test card on the left; on the right a tall
 * peach-matted photograph of a real flat with a rising sun disc and three
 * floating figure cards (monthly breakdown, ten-year result, % p.a.).
 * Mobile: the figures shrink to two chips ABOVE the headline, and the
 * first question follows straight after it (kap. 5).
 *
 * Every figure comes from the model or the campaign variant, so the cards
 * can never contradict the calculator.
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
  const photo = variant.key === DEFAULT_HERO.key ? HERO_PHOTO : variant.photo;
  const photoAlt = variant.key === DEFAULT_HERO.key ? "Světlý podkrovní byt po rekonstrukci" : variant.photoAlt;

  const model = showcaseModel("ltv70");
  const tenYear = Math.round(model.main.totalResult / 1000) * 1000;
  const monthly = Math.round(model.monthlyRemainderFirstYear);
  const annual = model.main.annualReturn;

  const tenYearLabel = variant.tenYearFigure?.label ?? "Za 10 let při stálé ceně";
  const tenYearValue = variant.tenYearFigure?.value;
  const monthlyLabel = variant.monthlyFigure?.label ?? "Měsíčně vám zbývá";
  const monthlyValue = variant.monthlyFigure?.value;

  return (
    <section id="propocet" className="relative isolate overflow-hidden bg-white scroll-mt-24">
      {/* Soft colour field behind the left column — sunny, not a gradient wash. */}
      <div aria-hidden className="absolute -left-40 top-24 -z-10 h-[520px] w-[520px] rounded-full bg-sun-tint blur-3xl opacity-70" />

      <div className="shell grid gap-8 pb-14 pt-[104px] sm:pt-[124px] lg:grid-cols-12 lg:gap-10 lg:pb-20 lg:pt-[140px]">
        {/* ---------- Left: message + test ---------- */}
        <div className="flex flex-col lg:col-span-6 xl:col-span-6">
          {/* Mobile figures — small, above the headline (kap. 5). */}
          <div className="mb-6 grid grid-cols-2 gap-2.5 lg:hidden" aria-label="Ilustrační příklad">
            <div className="rounded-card bg-sun px-4 py-3">
              <p className="text-[0.75rem] font-bold text-night/75">{tenYearLabel}</p>
              <p className="nums mt-1 whitespace-nowrap text-[1.375rem] font-extrabold leading-none tracking-[-0.03em] text-night">
                {tenYearValue ?? `+ ${Math.round(tenYear / 1000)} tis.`}
              </p>
            </div>
            <div className="rounded-card bg-night px-4 py-3 text-white">
              <p className="text-[0.75rem] font-bold text-white/75">{monthlyLabel}</p>
              <p className="nums mt-1 whitespace-nowrap text-[1.375rem] font-extrabold leading-none tracking-[-0.03em] text-coral">
                {monthlyValue ?? `+ ${monthly} Kč`}
              </p>
            </div>
          </div>
          <p className="-mt-3 mb-6 text-[0.75rem] text-ink-faint lg:hidden">Ilustrační model, ne aktuální nabídka ani zaručený výsledek.</p>

          <p className="pill-tag w-fit bg-peach text-night" data-reveal>
            <span aria-hidden className="h-2 w-2 rounded-full bg-coral" />
            Nabídka {SOURCES.rl.label} a {SOURCES.cfb.label}
          </p>
          <h1 className="t-hero mt-5 max-w-[11ch] text-night" data-reveal data-reveal-delay="1">
            {variant.headline}
          </h1>
          <p className="t-lede mt-5 max-w-[42ch] text-ink-muted" data-reveal data-reveal-delay="2">
            {variant.sub}
          </p>

          <div className="mt-8 lg:mt-10" data-reveal data-reveal-delay="2">
            <TestCard />
            <p className="mt-4 flex items-center gap-2 text-[0.875rem] text-ink-muted">
              <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden>
                <circle cx="8" cy="8" r="7" fill="var(--tint-mint)" />
                <path d="M5 8.3l2 2 4-4.3" stroke="var(--positive)" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
              {INTRO_COPY.freeResult}
            </p>
          </div>
        </div>

        {/* ---------- Right: photo + floating figures (desktop) ---------- */}
        <div className="relative hidden lg:col-span-6 lg:block" data-reveal data-reveal-delay="1">
          <div className="sticky top-[120px]">
            <div className="relative h-[min(78vh,760px)] min-h-[600px] rounded-block bg-peach p-3">
              {/* The sun, rising behind the photo's lower edge. */}
              <div aria-hidden className="absolute -right-12 bottom-32 h-60 w-60 rounded-full bg-sun" />
              <div className="relative h-full overflow-hidden rounded-panel">
                <Image
                  src={photo}
                  alt={photoAlt}
                  fill
                  priority
                  sizes="(min-width: 1024px) 46vw, 100vw"
                  className="scale-[1.1] object-cover object-[62%_center]"
                  data-parallax
                />
                {variant.photoIsIllustration ? (
                  <span className="pill-tag absolute bottom-4 left-4 bg-pure/90 text-night">Ilustrace</span>
                ) : (
                  <span className="pill-tag absolute bottom-4 left-4 bg-pure/90 text-night">Skutečný byt po rekonstrukci</span>
                )}
              </div>

              {/* Monthly breakdown card — Ukázka 2, top left. */}
              <div className="float-card bob absolute -left-10 top-12 w-[300px] p-5">
                <p className="text-[0.8125rem] font-bold text-night">
                  Z nájmu {formatCzk(model.rentMonthly)}
                </p>
                <div className="mt-3 flex h-3 w-full overflow-hidden rounded-pill bg-lavender" aria-hidden>
                  <span className="bg-night" style={{ width: `${(model.monthlyPayment / model.rentMonthly) * 100}%` }} />
                  <span className="bg-lilac" style={{ width: `${(model.costsMonthly / model.rentMonthly) * 100}%` }} />
                  <span className="bg-coral" style={{ width: `${(Math.max(0, monthly) / model.rentMonthly) * 100}%` }} />
                </div>
                <ul className="mt-3 space-y-1.5 text-[0.8125rem] text-ink-muted">
                  <li className="flex items-center gap-2">
                    <span aria-hidden className="h-2 w-2 rounded-full bg-night" />
                    splátka <span className="nums ml-auto font-bold text-night">{formatCzk(model.monthlyPayment)}</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <span aria-hidden className="h-2 w-2 rounded-full bg-lilac" />
                    správa a rezerva <span className="nums ml-auto font-bold text-night">{formatCzk(model.costsMonthly)}</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <span aria-hidden className="h-2 w-2 rounded-full bg-coral" />
                    vám zůstane <span className="nums ml-auto font-bold text-night">{formatCzk(monthly)}</span>
                  </li>
                </ul>
              </div>

              {/* % p.a. — night disc, top right. */}
              {annual !== null ? (
                <div className="bob-slow absolute -right-6 top-8 flex h-[118px] w-[118px] flex-col items-center justify-center rounded-full bg-night text-center text-white shadow-[var(--shadow-float)]">
                  <span className="nums text-[1.625rem] font-extrabold leading-none tracking-[-0.03em]">
                    {formatPercent(annual * 100)}
                  </span>
                  <span className="mt-1 text-[0.75rem] font-bold text-white/75">ročně</span>
                </div>
              ) : null}

              {/* Ten-year result — sun card, bottom right. */}
              <div className="bob-slow absolute -right-8 bottom-16 rounded-card bg-sun px-6 py-5 shadow-[var(--shadow-float)]">
                <p className="text-[0.8125rem] font-bold text-night/80">{tenYearLabel}</p>
                <p className="nums mt-1.5 whitespace-nowrap text-[2.5rem] font-extrabold leading-none tracking-[-0.04em] text-night">
                  {tenYearValue ?? <CountUp value={tenYear} prefix="+ " suffix=" Kč" />}
                </p>
              </div>
            </div>
            <p className="mt-4 max-w-[60ch] text-[0.75rem] leading-relaxed text-ink-faint">
              Ilustrační model bytu za {formatMillions(MODEL_DEFAULTS.price)}, hypotéka 70 %. Nejde o aktuální nabídku
              ani zaručený výsledek.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
