import Image from "@/components/ui/Photo";
import { INTRO_COPY } from "@/config/campaigns";
import { BEFORE_AFTER } from "@/config/proof";
import { TRUST_FALLBACK, TRUST_FIGURES } from "@/config/site";
import { Button, SectionHeading } from "@/components/ui/primitives";
import { Icon, IconDisc, type IconName } from "@/components/ui/Icon";

/**
 * Sections under the intro — brief kap. 5, in the order the brief sets:
 * trust proof, how it works, what we arrange, before/after, CTA band.
 */

/** Trust proof. Falls back to a true statement when no figures are configured. */
export function TrustProof() {
  if (TRUST_FIGURES.length === 0) {
    return (
      <section className="bg-white">
        <div className="shell py-14">
          <div className="flex flex-col items-start gap-6 rounded-panel bg-lavender p-8 sm:flex-row sm:items-center sm:justify-between sm:p-10">
            <div className="max-w-[52ch]">
              <h2 className="t-h3 text-night">{TRUST_FALLBACK.title}</h2>
              <p className="mt-3 text-[1rem] leading-relaxed text-ink-muted">
                {TRUST_FALLBACK.text}
              </p>
            </div>
            <Button href={TRUST_FALLBACK.cta.href} variant="outline">
              {TRUST_FALLBACK.cta.label}
            </Button>
          </div>
        </div>
      </section>
    );
  }

  const tints = ["bg-sun", "bg-peach", "bg-lavender"];
  return (
    <section className="bg-white">
      <div className="shell grid gap-4 py-14 sm:grid-cols-3">
        {TRUST_FIGURES.map((figure, i) => (
          <div key={figure.label} className={`rounded-card p-7 ${tints[i % tints.length]}`}>
            <p className="t-figure-lg text-night">{figure.value}</p>
            <p className="mt-2 text-[1rem] font-bold text-night">{figure.label}</p>
            <p className="mt-1 text-[0.8125rem] text-night/60">{figure.basis}</p>
          </div>
        ))}
      </div>
    </section>
  );
}

/** Three colour blocks — brief kap. 4 asks for them to be bold and coloured. */
export function HowItWorks() {
  const tones = [
    "bg-sun text-night",
    "bg-coral text-night",
    "bg-night text-white",
  ];
  return (
    <section id="jak-to-funguje" className="bg-white">
      <div className="shell section-y">
        <SectionHeading eyebrow={INTRO_COPY.howItWorks.eyebrow} title={INTRO_COPY.howItWorks.title} />
        <ol className="mt-12 grid gap-5 md:grid-cols-3">
          {INTRO_COPY.howItWorks.steps.map((step, i) => (
            <li key={step.title} className={`rounded-panel p-8 ${tones[i]}`}>
              <span
                className={`inline-flex h-11 w-11 items-center justify-center rounded-full text-[1.125rem] font-extrabold ${
                  i === 2 ? "bg-white/15 text-white" : "bg-white text-night"
                }`}
              >
                {i + 1}
              </span>
              <h3 className="t-h4 mt-5">{step.title}</h3>
              <p className={`mt-2 text-[0.9375rem] leading-relaxed ${i === 2 ? "text-white/75" : "text-night/70"}`}>
                {step.text}
              </p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

/** What the team arranges. Only ever lists services the group really provides. */
export function WhatWeArrange() {
  const tints = ["sun", "peach", "lavender", "mint", "sun"] as const;
  return (
    <section id="co-zaridime" className="bg-lavender">
      <div className="shell section-y">
        <SectionHeading eyebrow={INTRO_COPY.arrange.eyebrow} title={INTRO_COPY.arrange.title} />
        <ul className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {INTRO_COPY.arrange.items.map((item, i) => (
            <li key={item.title} className="rounded-card bg-white p-6">
              <IconDisc name={item.icon as IconName} tint={tints[i % tints.length]} size={48} />
              <h3 className="t-h4 mt-5 text-night">{item.title}</h3>
              <p className="mt-2 text-[0.9375rem] leading-relaxed text-ink-muted">{item.text}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

/** Before and after, from real realisations. */
export function BeforeAfter() {
  return (
    <section id="pred-po" className="bg-white">
      <div className="shell section-y">
        <SectionHeading
          eyebrow={INTRO_COPY.beforeAfter.eyebrow}
          title={INTRO_COPY.beforeAfter.title}
        />
        <div className="mt-12 grid gap-8 lg:grid-cols-3">
          {BEFORE_AFTER.map((pair) => (
            <figure key={pair.key}>
              <div className="grid grid-cols-2 gap-2">
                <PairImage src={pair.before} label="Před" alt={`${pair.caption} — před rekonstrukcí`} />
                <PairImage src={pair.after} label="Po" alt={`${pair.caption} — po rekonstrukci`} highlight />
              </div>
              <figcaption className="mt-4">
                <p className="text-[0.9375rem] font-bold text-night">{pair.caption}</p>
                {pair.budget ? (
                  <p className="mt-1 text-[0.8125rem] text-ink-muted">{pair.budget}</p>
                ) : null}
              </figcaption>
            </figure>
          ))}
        </div>
      </div>
    </section>
  );
}

function PairImage({
  src,
  label,
  alt,
  highlight = false,
}: {
  src: string;
  label: string;
  alt: string;
  highlight?: boolean;
}) {
  return (
    <div className="relative aspect-[4/3] overflow-hidden rounded-photo bg-peach">
      <Image src={src} alt={alt} fill sizes="(max-width: 1023px) 45vw, 18vw" className="object-cover" />
      <span
        className={`absolute left-2.5 top-2.5 rounded-pill px-2.5 py-1 text-[0.6875rem] font-bold uppercase tracking-[0.07em] ${
          highlight ? "bg-sun text-night" : "bg-white/90 text-night"
        }`}
      >
        {label}
      </span>
    </div>
  );
}

/** Closing CTA band — brief kap. 5. */
export function CtaBand() {
  return (
    <section className="bg-night">
      <div className="shell flex flex-col items-start gap-6 py-16 md:flex-row md:items-center md:justify-between md:py-20">
        <h2 className="t-h2 max-w-[20ch] text-white">{INTRO_COPY.ctaBand.title}</h2>
        <Button href="/test" className="shrink-0">
          {INTRO_COPY.ctaBand.button}
          <Icon name="arrowRight" size={18} />
        </Button>
      </div>
    </section>
  );
}
