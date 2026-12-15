"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import Image from "@/components/ui/Photo";
import { Button, SectionMark } from "@/components/ui/primitives";
import { BeforeAfterSlider } from "@/components/ui/BeforeAfterSlider";
import { CountUp } from "@/components/motion/CountUp";
import { INTRO_COPY } from "@/config/campaigns";
import { BEFORE_AFTER } from "@/config/proof";
import { MODEL_DEFAULTS, MODEL_DISCLAIMER } from "@/config/model";
import { SOURCES, TRUST_FALLBACK, TRUST_FIGURES } from "@/config/site";
import { showcaseModel } from "@/lib/model/showcase";
import { formatCzk, formatMillions, formatPercent } from "@/lib/format";

/*
 * Sections under the intro, in the brief's order (kap. 5): trust proof,
 * how it works, what we arrange, before/after, CTA band — plus, in
 * version 4, a wall of real apartments and one flat worked through in
 * figures, because the references all show the product before they
 * describe it.
 */

const P = (name: string) => `/photo/v4/${name}.jpg`;

/* --------------------------------------------------------- Photo mosaic */

type Tile = { src: string; label: string; viz?: boolean; wide?: boolean };

const ROW_A: Tile[] = [
  { src: P("int-1"), label: "Obývací pokoj po rekonstrukci", wide: true },
  { src: P("koupelna"), label: "Koupelna po rekonstrukci" },
  { src: P("int-3"), label: "Interiér k pronájmu" },
  { src: P("viz-loznice"), label: "Ložnice", viz: true, wide: true },
  { src: P("proj-smichov"), label: "Byt připravený k pronájmu" },
  { src: P("int-4"), label: "Kuchyň a obývací část" },
];
const ROW_B: Tile[] = [
  { src: P("loft-schodiste"), label: "Loft po přestavbě", wide: true },
  { src: P("int-5"), label: "Interiér po rekonstrukci" },
  { src: P("viz-kuchyn"), label: "Kuchyňský kout", viz: true },
  { src: P("pokoj-svetly"), label: "Pokoj po rekonstrukci", wide: true },
  { src: P("int-7"), label: "Interiér k pronájmu" },
  { src: P("proj-plzen"), label: "Menší jednotka" },
];

export function PhotoMosaic() {
  return (
    <section className="overflow-hidden bg-white" aria-labelledby="mozaika">
      <div className="shell section-y pb-14">
        <div className="grid gap-8 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-7">
            <SectionMark index="02" label="Realizace" />
            <h2 id="mozaika" className="t-h2 mt-8 max-w-[16ch] text-night" data-reveal>
              Skutečné byty. Skutečná práce na nich.
            </h2>
          </div>
          <p className="t-lede max-w-[40ch] text-ink-muted lg:col-span-4 lg:col-start-9" data-reveal data-reveal-delay="1">
            Fotografie z realizací skupin {SOURCES.rl.label} a {SOURCES.cfb.label}. Vizualizace jsou označené.
          </p>
        </div>
      </div>
      <div className="flex flex-col gap-3 pb-[var(--section-y)]">
        <MarqueeRow tiles={ROW_A} />
        <MarqueeRow tiles={ROW_B} reverse />
      </div>
    </section>
  );
}

function MarqueeRow({ tiles, reverse = false }: { tiles: Tile[]; reverse?: boolean }) {
  // Rendered twice so the loop is seamless; the copy is hidden from AT.
  return (
    <div className="group relative flex overflow-hidden">
      {[0, 1].map((copy) => (
        <ul
          key={copy}
          aria-hidden={copy === 1}
          className={`flex shrink-0 gap-3 pr-3 ${reverse ? "v4-marquee-rev" : "v4-marquee"} group-hover:[animation-play-state:paused]`}
        >
          {tiles.map((tile) => (
            <li
              key={tile.src}
              className={`photo-zoom relative h-[220px] shrink-0 overflow-hidden rounded-photo bg-lavender sm:h-[300px] ${
                tile.wide ? "w-[340px] sm:w-[480px]" : "w-[240px] sm:w-[320px]"
              }`}
            >
              <Image src={tile.src} alt={copy === 0 ? tile.label : ""} fill sizes="480px" className="object-cover" />
              <span className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-3 bg-[linear-gradient(0deg,rgba(29,27,54,0.65),transparent)] p-4 pt-10 text-[0.8125rem] text-white opacity-0 transition-opacity duration-500 group-hover:opacity-100">
                <span>{tile.label}</span>
                {tile.viz ? <span className="t-label text-white/80">Vizualizace</span> : null}
              </span>
              {tile.viz ? (
                <span className="t-label absolute left-3 top-3 rounded-pill bg-pure/85 px-2.5 py-1 text-night">
                  Vizualizace
                </span>
              ) : null}
            </li>
          ))}
        </ul>
      ))}
      <style jsx>{`
        .v4-marquee {
          animation: v4-marquee 70s linear infinite;
        }
        .v4-marquee-rev {
          animation: v4-marquee 80s linear infinite reverse;
        }
        @keyframes v4-marquee {
          to {
            transform: translateX(-100%);
          }
        }
      `}</style>
    </div>
  );
}

/* ------------------------------------------------------ Service sequence */

const STAGE_PHOTOS = [
  { src: P("letecky-pohled"), alt: "Letecký pohled na čtvrť s bytovými domy" },
  { src: P("chodba-po-rekonstrukci"), alt: "Společné prostory domu po rekonstrukci" },
  { src: P("int-6"), alt: "Interiér připravený pro nájemníka" },
  { src: P("dvere-po-rekonstrukci"), alt: "Vstup do bytu po obnově" },
  { src: P("fasada-po-obnove"), alt: "Bytový dům po obnově fasády" },
];

/**
 * What the team arranges, as one numbered sequence (Oneur / PropHero):
 * the photograph on the left follows whichever stage is in view.
 */
export function WhatWeArrange({ index = "04" }: { index?: string }) {
  const [active, setActive] = useState(0);
  const refs = useRef<(HTMLLIElement | null)[]>([]);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) setActive(Number((entry.target as HTMLElement).dataset.index));
        }
      },
      { rootMargin: "-45% 0px -45% 0px" }
    );
    refs.current.forEach((el) => el && observer.observe(el));
    return () => observer.disconnect();
  }, []);

  const items = INTRO_COPY.arrange.items;

  return (
    <section id="co-zaridime" className="bg-lavender" aria-labelledby="sluzba">
      <div className="shell section-y">
        <div className="grid gap-12 lg:grid-cols-12 lg:gap-10">
          <div className="lg:col-span-5">
            <div className="lg:sticky lg:top-[140px]">
              <SectionMark index={index} label="Služba" />
              <h2 id="sluzba" className="t-h2 mt-8 max-w-[14ch] text-night" data-reveal>
                Od výběru po nájemníka.
              </h2>
              <p className="t-lede mt-6 max-w-[40ch] text-ink-muted" data-reveal data-reveal-delay="1">
                {INTRO_COPY.arrange.title}
              </p>
              <div className="relative mt-10 hidden aspect-[4/5] overflow-hidden rounded-photo bg-peach lg:block">
                {STAGE_PHOTOS.map((photo, i) => (
                  <Image
                    key={photo.src}
                    src={photo.src}
                    alt={i === active ? photo.alt : ""}
                    fill
                    sizes="40vw"
                    className={`object-cover transition-[opacity,transform] duration-[1200ms] ease-[var(--ease-out)] ${
                      i === active ? "scale-100 opacity-100" : "scale-[1.04] opacity-0"
                    }`}
                  />
                ))}
              </div>
            </div>
          </div>

          <ol className="lg:col-span-6 lg:col-start-7">
            {items.map((item, i) => (
              <li
                key={item.title}
                data-index={i}
                ref={(el) => {
                  refs.current[i] = el;
                }}
                className="grid grid-cols-[4.5rem_1fr] gap-4 border-t border-line py-10 last:border-b sm:grid-cols-[6rem_1fr] lg:py-16"
              >
                <span
                  className={`nums text-[clamp(2.5rem,4vw,3.5rem)] font-normal leading-none tracking-[-0.05em] transition-colors duration-500 ${
                    i === active ? "text-night" : "text-ink-faint/60"
                  }`}
                >
                  {String(i + 1).padStart(2, "0")}
                </span>
                <div>
                  <h3 className="t-h3 text-night">{item.title}</h3>
                  <p className="mt-4 max-w-[42ch] text-[1.0625rem] leading-relaxed text-ink-muted">{item.text}</p>
                  <div className="relative mt-8 aspect-[16/10] overflow-hidden rounded-photo bg-peach lg:hidden">
                    <Image src={STAGE_PHOTOS[i].src} alt={STAGE_PHOTOS[i].alt} fill sizes="100vw" className="object-cover" />
                  </div>
                </div>
              </li>
            ))}
          </ol>
        </div>
        <p className="mt-10 max-w-[64ch] text-[0.875rem] text-ink-faint">
          U každého projektu uvidíte, které z těchto služeb tým u dané nabídky skutečně poskytuje.
        </p>
      </div>
    </section>
  );
}

/* -------------------------------------------------------- Model spotlight */

/** One flat worked through in figures — the model, not a promise. */
export function ModelSpotlight() {
  const m = showcaseModel("ltv70");
  const annual = m.main.annualReturn;
  const segments = [
    { label: "Splátka hypotéky", value: m.monthlyPayment, tone: "bg-white/85" },
    { label: "Správa a rezerva", value: m.costsMonthly, tone: "bg-white/35" },
    { label: "Zůstává vám", value: m.monthlyRemainderFirstYear, tone: "bg-coral" },
  ];

  return (
    <section className="on-night relative bg-night text-white" aria-labelledby="v-cislech">
      <div className="shell section-y grid gap-14 lg:grid-cols-12 lg:gap-10">
        <div className="lg:col-span-5">
          <SectionMark index="05" label="V číslech" tone="white" />
          <h2 id="v-cislech" className="t-h2 mt-8 max-w-[13ch] text-white" data-reveal>
            Jeden byt, rozepsaný do koruny.
          </h2>
          <div className="relative mt-12 aspect-[4/3] overflow-hidden rounded-photo">
            <Image src={P("viz-obyvak")} alt="Vizualizace obývacího pokoje investičního bytu" fill sizes="(max-width:1023px) 100vw, 40vw" className="object-cover" />
            <span className="t-label absolute left-4 top-4 rounded-pill bg-night/75 px-3 py-1.5 text-white">Vizualizace</span>
          </div>
        </div>

        <div className="lg:col-span-6 lg:col-start-7 lg:pt-28">
          <p className="t-label text-white/50">Nájem měsíčně</p>
          <p className="mt-4 text-[clamp(3rem,6vw,5rem)] font-normal leading-none tracking-[-0.05em]">
            <CountUp value={MODEL_DEFAULTS.rentMonthly} suffix=" Kč" />
          </p>

          <div className="mt-10 flex h-2 w-full overflow-hidden rounded-pill bg-white/10" aria-hidden>
            {segments.map((s) => (
              <span key={s.label} className={s.tone} style={{ width: `${(s.value / m.rentMonthly) * 100}%` }} />
            ))}
          </div>
          <dl className="mt-2">
            {segments.map((s) => (
              <div key={s.label} className="flex items-baseline justify-between gap-6 border-b border-night-line py-5">
                <dt className="flex items-center gap-3 text-[1rem] text-white/70">
                  <span aria-hidden className={`h-2 w-2 rounded-full ${s.tone}`} />
                  {s.label}
                </dt>
                <dd className={`nums text-[1.375rem] font-normal tracking-[-0.03em] ${s.tone === "bg-coral" ? "text-coral" : "text-white"}`}>
                  {s.tone === "bg-coral" ? "+ " : ""}
                  {formatCzk(s.value)}
                </dd>
              </div>
            ))}
          </dl>

          <div className="mt-14 grid gap-8 sm:grid-cols-2">
            <div>
              <p className="t-label text-white/50">Za 10 let při stálé ceně</p>
              <p className="mt-4 whitespace-nowrap text-[clamp(2rem,3.2vw,2.875rem)] font-normal leading-none tracking-[-0.05em] text-sun">
                <CountUp value={Math.round(m.main.totalResult / 1000) * 1000} prefix="+ " suffix=" Kč" />
              </p>
            </div>
            <div>
              <p className="t-label text-white/50">Ročně z vlastních peněz</p>
              <p className="mt-4 whitespace-nowrap text-[clamp(2rem,3.2vw,2.875rem)] font-normal leading-none tracking-[-0.05em]">
                {annual !== null ? `≈ ${formatPercent(annual * 100)}` : "—"}
              </p>
            </div>
          </div>

          <p className="mt-10 max-w-[56ch] text-[0.8125rem] leading-relaxed text-white/45">
            Ilustrační model bytu za {formatMillions(MODEL_DEFAULTS.price)}, hypotéka 70 % na 5,2 % na 30 let, vlastní
            peníze {formatCzk(m.ownMoney)}. {MODEL_DISCLAIMER}
          </p>
          <Button href="#propocet" variant="light" className="mt-10">
            Spočítat pro vlastní částku
          </Button>
        </div>
      </div>
    </section>
  );
}

/* ----------------------------------------------------------- How it works */

export function HowItWorks({ index = "03" }: { index?: string }) {
  return (
    <section id="jak-to-funguje" className="border-t border-line bg-white" aria-labelledby="postup">
      <div className="shell section-y">
        <div className="grid gap-8 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <SectionMark index={index} label={INTRO_COPY.howItWorks.eyebrow} />
            <h2 id="postup" className="t-h2 mt-8 max-w-[14ch] text-night" data-reveal>
              {INTRO_COPY.howItWorks.title}
            </h2>
          </div>
        </div>
        <ol className="mt-16 grid gap-px overflow-hidden bg-line md:grid-cols-3">
          {INTRO_COPY.howItWorks.steps.map((step, i) => (
            <li key={step.title} className="bg-white pb-2 pt-10 md:pr-10 [&:not(:first-child)]:md:pl-10" data-reveal data-reveal-delay={i}>
              <span className="nums block text-[clamp(4rem,7vw,6.5rem)] font-normal leading-[0.85] tracking-[-0.06em] text-night/15">
                {i + 1}
              </span>
              <h3 className="t-h3 mt-8 text-night">{step.title}</h3>
              <p className="mt-4 max-w-[34ch] text-[1.0625rem] leading-relaxed text-ink-muted">{step.text}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

/* ----------------------------------------------------------- Before/after */

const PAIR_FILES: Record<string, { before: string; after: string }> = {
  karlin: { before: P("pp-karlin-loft-pred"), after: P("pp-karlin-loft-po") },
  zabovresky: { before: P("pp-brno-zabovresky-pronajem-pred"), after: P("pp-brno-zabovresky-pronajem-po") },
  vinohrady: { before: P("pp-vinohrady-2plus1-pred"), after: P("pp-vinohrady-2plus1-po") },
};

export function BeforeAfter({ index: mark = "06" }: { index?: string }) {
  const [index, setIndex] = useState(0);
  const pair = BEFORE_AFTER[index];
  const files = PAIR_FILES[pair.key] ?? { before: pair.before, after: pair.after };

  return (
    <section id="pred-po" className="bg-white" aria-labelledby="pred-po-nadpis">
      <div className="shell section-y">
        <div>
          <div className="grid gap-12 lg:grid-cols-12 lg:items-end">
            <div className="lg:col-span-7">
              <SectionMark index={mark} label={INTRO_COPY.beforeAfter.eyebrow} />
              <h2 id="pred-po-nadpis" className="t-h2 mt-8 max-w-[18ch] text-night" data-reveal>
                {INTRO_COPY.beforeAfter.title}
              </h2>
            </div>
            <div className="flex flex-wrap gap-x-6 gap-y-2 lg:col-span-4 lg:col-start-9 lg:justify-end" role="group" aria-label="Vyberte realizaci">
              {BEFORE_AFTER.map((item, i) => (
                <button
                  key={item.key}
                  type="button"
                  onClick={() => setIndex(i)}
                  aria-pressed={i === index}
                  className={`nums min-h-[44px] text-[0.9375rem] font-medium transition-colors ${
                    i === index ? "text-night" : "text-ink-faint hover:text-night"
                  }`}
                >
                  <span className={`link-draw ${i === index ? "[background-size:100%_1px]" : ""}`}>
                    Realizace {String(i + 1).padStart(2, "0")}
                  </span>
                </button>
              ))}
            </div>
          </div>

          <div className="mt-14" data-reveal>
            <BeforeAfterSlider key={pair.key} before={files.before} after={files.after} alt={pair.caption} />
            <div className="mt-5 flex flex-wrap items-baseline justify-between gap-4">
              <p className="text-[1.0625rem] font-medium text-night">{pair.caption}</p>
              {pair.budget ? <p className="text-[0.9375rem] text-ink-muted">{pair.budget}</p> : null}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------ Trust proof */

/** Configured figures when they exist; otherwise a true statement, no numbers. */
export function TrustProof() {
  if (TRUST_FIGURES.length > 0) {
    return (
      <section className="bg-white">
        <div className="shell grid gap-px bg-line py-px sm:grid-cols-3">
          {TRUST_FIGURES.map((figure) => (
            <div key={figure.label} className="bg-white px-2 py-12 sm:px-10">
              <p className="t-figure-lg text-night">{figure.value}</p>
              <p className="mt-4 text-[1rem] font-medium text-night">{figure.label}</p>
              <p className="mt-1 text-[0.8125rem] text-ink-faint">{figure.basis}</p>
            </div>
          ))}
        </div>
      </section>
    );
  }

  return (
    <section className="bg-peach" aria-labelledby="duvera">
      <div className="shell section-y grid gap-12 lg:grid-cols-12 lg:items-center">
        <div className="lg:col-span-6">
          <SectionMark index="01" label="Za projektem" />
          <h2 id="duvera" className="t-h2 mt-8 max-w-[16ch] text-night" data-reveal>
            {TRUST_FALLBACK.title}.
          </h2>
          <p className="t-lede mt-6 max-w-[46ch] text-ink-muted" data-reveal data-reveal-delay="1">
            {TRUST_FALLBACK.text}
          </p>
        </div>
        <ul className="border-t border-night/15 lg:col-span-5 lg:col-start-8">
          {[SOURCES.rl, SOURCES.cfb].map((source) => (
            <li key={source.key} className="flex items-baseline justify-between gap-6 border-b border-night/15 py-8" data-reveal>
              <span className="text-[clamp(1.5rem,2.6vw,2.25rem)] font-medium tracking-[-0.035em] text-night">{source.label}</span>
              <span className="t-label text-ink-faint">{source.short}</span>
            </li>
          ))}
          <li className="pt-6">
            <Link href={TRUST_FALLBACK.cta.href} className="link-draw text-[0.9375rem] font-medium text-night">
              {TRUST_FALLBACK.cta.label}
            </Link>
          </li>
        </ul>
      </div>
    </section>
  );
}

/* ---------------------------------------------------------------- CTA */

export function CtaBand() {
  return (
    <section className="on-night relative isolate overflow-hidden bg-night text-white">
      <div className="absolute inset-0 -z-10">
        <Image src={P("ulice-architektura")} alt="" fill sizes="100vw" className="scale-[1.12] object-cover" data-parallax />
        <div className="absolute inset-0 bg-night/72" />
      </div>
      <div className="shell flex min-h-[70svh] flex-col justify-end gap-10 py-24 md:py-32">
        <h2 className="t-display max-w-[16ch] text-white" data-reveal>
          {INTRO_COPY.ctaBand.title}
        </h2>
        <div className="flex flex-wrap items-center gap-6" data-reveal data-reveal-delay="1">
          <Button href="/test">{INTRO_COPY.ctaBand.button}</Button>
          <Link href="/nabidka" className="link-draw text-[0.9375rem] font-medium text-white/80 hover:text-white">
            Prohlédnout nabídku
          </Link>
        </div>
      </div>
    </section>
  );
}
