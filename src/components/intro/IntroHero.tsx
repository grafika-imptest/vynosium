"use client";

import { useMemo } from "react";
import { useFlow } from "@/components/flow/TestStateProvider";
import { TestCard } from "@/components/flow/TestCard";
import { HeroVisual } from "@/components/flow/HeroVisual";
import { heroVariantFor, INTRO_COPY } from "@/config/campaigns";
import { showcaseModel } from "@/lib/model/showcase";
import { formatCzk, formatSignedCzk } from "@/lib/format";

/**
 * The intro — brief kap. 5. The first question is visible immediately,
 * inside the hero, not below a scroll.
 *
 * Desktop puts the photograph with floating figures beside the test card.
 * Mobile drops the photograph and keeps two compact figure cards above the
 * question, which is what the identity sheet shows (kap. 4, Ukázka 4) and
 * what kap. 5 describes.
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

  const model = showcaseModel("ltv70");
  const monthly = formatSignedCzk(model.monthlyRemainderFirstYear);
  const tenYear = model.main.totalResult;

  return (
    <section className="bg-white">
      <div className="shell grid gap-10 pb-16 pt-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,46%)] lg:gap-14 lg:pb-24 lg:pt-16">
        <div className="min-w-0">
          <h1 className="t-hero max-w-[12ch] text-night">{variant.headline}</h1>
          <p className="t-lede mt-6 max-w-[46ch] text-ink-muted">{variant.sub}</p>

          {/* Mobile figure cards — the "visual with numbers", compact. */}
          <div className="mt-8 grid grid-cols-2 gap-3 lg:hidden">
            <div className="rounded-card bg-sun p-4">
              <p className="text-[0.8125rem] font-bold text-night/70">Za 10 let</p>
              <p className="t-figure mt-1 text-night">
                {tenYear >= 0 ? "+ " : "− "}
                {Math.round(Math.abs(tenYear) / 1000)} tis.
              </p>
            </div>
            <div className="rounded-card bg-night p-4">
              <p className="text-[0.8125rem] font-bold text-white/70">{monthly.verb}</p>
              <p
                className="t-figure mt-1"
                style={{ color: monthly.positive ? "var(--coral)" : "#ffffff" }}
              >
                {monthly.text}
              </p>
            </div>
          </div>

          <TestCard className="mt-8" />

          <p className="mt-4 text-[0.875rem] text-ink-muted">{INTRO_COPY.noRegistration}</p>
          <p className="mt-2 text-[0.75rem] leading-snug text-ink-faint lg:hidden">
            Ilustrační model bytu za {formatCzk(2_700_000)}, hypotéka 70 %. Nejde o aktuální
            nabídku ani zaručený výsledek.
          </p>
        </div>

        <div className="hidden lg:block">
          <HeroVisual variant={variant} />
        </div>
      </div>
    </section>
  );
}
