import Image from "@/components/ui/Photo";
import type { HeroVariant } from "@/config/campaigns";
import { MonthlyBar } from "@/components/result/MonthlyBar";
import { showcaseModel } from "@/lib/model/showcase";
import { formatCzk, formatCzkRounded, formatPercent } from "@/lib/format";

/**
 * The intro visual — brief kap. 4 and kap. 5: a real apartment photograph
 * with floating cards of figures over it. The sun from the logo returns
 * here as a shape behind the photo, so the identity shows up in the
 * composition and not only in the colours.
 *
 * Figures come from the model (kap. 9.5), so a campaign can swap the
 * photo and the copy without the numbers ever contradicting the
 * calculator; a variant may still override them explicitly.
 */
export function HeroVisual({ variant }: { variant: HeroVariant }) {
  const model = showcaseModel("ltv70");
  const tenYear = model.main.totalResult;
  const annual = model.main.annualReturn;

  return (
    <div className="relative">
      {/* The sun, rising behind the photograph. */}
      <span
        aria-hidden
        className="absolute -bottom-6 right-0 h-48 w-48 rounded-full bg-sun sm:h-64 sm:w-64"
      />

      <div className="relative rounded-panel bg-peach p-3 sm:p-4">
        <div className="relative aspect-[4/5] w-full overflow-hidden rounded-photo sm:aspect-[5/6]">
          <Image
            src={variant.photo}
            alt={variant.photoAlt}
            fill
            priority
            sizes="(max-width: 1023px) 100vw, 46vw"
            className="object-cover"
          />
          {variant.photoIsIllustration ? (
            <span className="absolute bottom-3 left-3 rounded-pill bg-white/90 px-3 py-1 text-[0.6875rem] font-bold uppercase tracking-[0.07em] text-night">
              Ilustrace
            </span>
          ) : null}
        </div>
      </div>

      {/* Monthly breakdown — floats over the photo on desktop. */}
      <div className="mt-4 rounded-card bg-white p-5 shadow-[var(--shadow-float)] lg:absolute lg:-left-8 lg:top-10 lg:mt-0 lg:w-[22rem]">
        <p className="text-[0.9375rem] font-bold text-night">
          Z nájmu {formatCzk(model.rentMonthly)}
        </p>
        <div className="mt-3">
          <MonthlyBar
            rent={model.rentMonthly}
            payment={model.monthlyPayment}
            costs={model.costsMonthly}
          />
        </div>
      </div>

      {/* Annual return badge. */}
      {annual !== null ? (
        <div className="absolute -top-4 right-2 flex h-24 w-24 flex-col items-center justify-center rounded-full bg-night text-white shadow-[var(--shadow-float)] sm:h-28 sm:w-28">
          <span className="text-[1.375rem] font-extrabold tabular-nums leading-none">
            {formatPercent(annual * 100)}
          </span>
          <span className="mt-1 text-[0.75rem] text-white/70">ročně</span>
        </div>
      ) : null}

      {/* Ten-year result. */}
      <div className="relative mt-4 rounded-card bg-sun p-5 shadow-[var(--shadow-float)] lg:absolute lg:-right-6 lg:bottom-6 lg:mt-0 lg:w-[20rem]">
        <p className="text-[0.875rem] font-bold text-night/70">Za 10 let při stálé ceně</p>
        <p className="t-figure-lg mt-1 text-night">
          {tenYear >= 0 ? "+ " : "− "}
          {formatCzkRounded(Math.abs(tenYear))}
        </p>
      </div>

      <p className="mt-4 text-[0.75rem] leading-snug text-ink-faint lg:mt-28">
        Ilustrační model bytu za {formatCzk(2_700_000)}, hypotéka 70 %. Nejde o aktuální nabídku
        ani zaručený výsledek.
      </p>
    </div>
  );
}
