"use client";

import Link from "next/link";
import Image from "@/components/ui/Photo";
import { useEffect, useMemo, useRef, useState } from "react";
import { useFlow } from "@/components/flow/TestStateProvider";
import { ResultHeadline } from "@/components/result/ResultHeadline";
import { ProjectCard } from "@/components/offer/ProjectCard";
import { SelectionPanel } from "@/components/offer/SelectionPanel";
import { LeadForm } from "@/components/form/LeadForm";
import { Button } from "@/components/ui/primitives";
import { CATALOG_DEMO_NOTICE, CATALOG_IS_DEMO, OFFER_COPY } from "@/config/catalog";
import { DEFAULT_LTV_KEY, type LtvKey } from "@/config/model";
import { PATHS } from "@/config/paths";
import { routeAnswers } from "@/lib/routing";
import { offerBounds, selectProjects } from "@/lib/offer";
import { showcaseModel } from "@/lib/model/showcase";
import { affordablePrice } from "@/lib/model/finance";
import { MODEL_DEFAULTS } from "@/config/model";
import { formatCzk, formatMillions } from "@/lib/format";
import { SOURCES } from "@/config/site";
import { track } from "@/lib/analytics";

export function ResultView() {
  const flow = useFlow();
  const [ltvKey, setLtvKey] = useState<LtvKey>(DEFAULT_LTV_KEY);

  const answers = flow.answers;
  const hasAnswers = answers.goal !== null || answers.capital !== null;

  const routing = useMemo(
    () => (hasAnswers ? routeAnswers(answers, offerBounds()) : null),
    [answers, hasAnswers]
  );
  const offer = useMemo(
    () => (routing ? selectProjects(answers, routing) : null),
    [answers, routing]
  );
  const model = useMemo(() => showcaseModel(ltvKey), [ltvKey]);

  const reportedRef = useRef(false);
  useEffect(() => {
    if (reportedRef.current || !routing) return;
    reportedRef.current = true;
    track("result_view", { path: routing.main, alternative: routing.alternative ?? "žádná" });
  }, [routing]);

  if (!flow.hydrated) {
    return <div className="shell py-24" aria-busy="true" />;
  }

  if (!routing || !offer) {
    return (
      <div className="shell py-28">
        <p className="t-label text-ink-faint">Váš výsledek</p>
        <h1 className="t-display mt-6 max-w-[14ch] text-night">Nejdřív pět krátkých otázek</h1>
        <p className="t-lede mt-4 max-w-[52ch] text-ink-muted">
          Výsledek vychází z vašich odpovědí. Zabere to minutu a uvidíte ho hned, bez registrace.
        </p>
        <Button href="/test" className="mt-7">
          Spustit propočet
        </Button>
      </div>
    );
  }

  const path = PATHS[routing.main];
  const alternative = routing.alternative ? PATHS[routing.alternative] : null;
  const capital = answers.capital;

  return (
    <div className="shell flex flex-col gap-10 pb-16 pt-10 lg:gap-14 lg:pt-14">
      <header className="grid gap-8 lg:grid-cols-12 lg:items-end">
        <div className="lg:col-span-7">
          <p className="pill-tag bg-tint-mint text-night">
            <svg width="14" height="14" viewBox="0 0 12 12" fill="none" aria-hidden>
              <path d="M2.5 6.5l2.2 2.2L9.5 3.8" stroke="var(--positive)" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
            Hotovo, tady je váš výsledek
          </p>
          <h1 className="t-display mt-5 max-w-[16ch] text-night">Vaše cesta: {path.name.toLowerCase()}</h1>
        </div>
        <div className="lg:col-span-5">
          <p className="t-lede text-ink-muted">
            {routing.reason} {path.summary}
          </p>
          {alternative ? (
            <p className="mt-4 text-[0.9375rem] text-ink-muted">
              Dává smysl zvážit i cestu{" "}
              <Link href={`/${alternative.slug}`} className="pill-tag bg-lavender text-night hover:bg-lavender-deep">
                {alternative.name} →
              </Link>
            </p>
          ) : null}
        </div>
      </header>

      <Caveats
        flags={routing.flags}
        capital={capital}
        minEntry={offerBounds().minEntry}
      />

      <div className="grid gap-3 lg:grid-cols-12 lg:items-start">
        <div className="lg:col-span-8">
          {path.hasVerifiedModel ? (
            <ResultHeadline
              model={model}
              ltvKey={ltvKey}
              onLtvChange={setLtvKey}
              isIllustrative
              price={MODEL_DEFAULTS.price}
            />
          ) : (
            <NoModelExplainer pathName={path.name} intro={path.intro} />
          )}
        </div>
        <aside className="lg:sticky lg:top-[100px] lg:col-span-4">
          <SpecialistPanel />
        </aside>
      </div>

      {capital !== null ? (
        <p className="max-w-[80ch] rounded-panel bg-sun-tint px-6 py-5 text-[1.0625rem] leading-relaxed text-ink-muted sm:px-8">
          S vašimi <strong className="font-semibold text-night">{formatCzk(capital)}</strong> dosáhnete
          na byt zhruba za{" "}
          <strong className="font-semibold text-night">
            {formatMillions(affordablePrice(capital, 0.7, MODEL_DEFAULTS.entryCostRate))}
          </strong>{" "}
          při hypotéce na 70 %, nebo{" "}
          <strong className="font-semibold text-night">
            {formatMillions(affordablePrice(capital, 0.8, MODEL_DEFAULTS.entryCostRate))}
          </strong>{" "}
          při 80 % (včetně vstupních nákladů).
        </p>
      ) : null}

      {/* Offer — shown free, before any contact details are asked for (kap. 7.1). */}
      <section aria-labelledby="nabidka-heading">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <div>
            <p className="pill-tag bg-peach text-night">
              <span aria-hidden className="h-2 w-2 rounded-full bg-coral" />
              Nabídka pro vás · {SOURCES.rl.label} a {SOURCES.cfb.label}
            </p>
            <h2 id="nabidka-heading" className="t-h2 mt-5 max-w-[18ch] text-night">
              {OFFER_COPY.heading}
            </h2>
            <p className="t-lede mt-5 max-w-[52ch] text-ink-muted">{OFFER_COPY.sub}</p>
          </div>
          <Button href="/nabidka" variant="outline">
            {OFFER_COPY.allProjects}
          </Button>
        </div>

        {CATALOG_IS_DEMO ? (
          <p className="mt-6 max-w-[80ch] rounded-card bg-lavender px-5 py-3 text-[0.875rem] leading-relaxed text-ink-muted">
            {CATALOG_DEMO_NOTICE}
          </p>
        ) : null}

        {offer.empty ? (
          <div className="mt-8 rounded-block bg-peach px-7 py-10 sm:px-10">
            <p className="t-h3 max-w-[30ch] text-night">{OFFER_COPY.empty}</p>
          </div>
        ) : (
          <div className="mt-8 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {offer.projects.map((project) => (
              <ProjectCard
                key={project.slug}
                project={project}
                chosen={flow.selection.projectSlug === project.slug}
                onChoose={(slug) => {
                  flow.chooseProject(slug);
                  track("project_click", { project: slug, source: project.source });
                }}
              />
            ))}
          </div>
        )}

        <div className="mt-10">
          <button
            type="button"
            onClick={() => flow.setNoPreference(!flow.selection.noPreference)}
            aria-pressed={flow.selection.noPreference}
            className={`inline-flex min-h-[52px] items-center gap-3 rounded-pill border-2 border-dashed px-6 text-[0.9375rem] font-bold transition-colors ${
              flow.selection.noPreference ? "border-night bg-night text-white" : "border-night/20 text-night hover:border-night/50"
            }`}
          >
            {flow.selection.noPreference ? (
              <svg width="14" height="14" viewBox="0 0 12 12" fill="none" aria-hidden>
                <path d="M2.5 6.5l2.2 2.2L9.5 3.8" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            ) : null}
            {OFFER_COPY.skip}
          </button>
        </div>
      </section>

      <div className="grid gap-3 lg:grid-cols-12 lg:items-start">
        <div className="lg:col-span-6">
          <SelectionPanel />
        </div>
        <div className="lg:sticky lg:top-[100px] lg:col-span-6">
          <LeadForm routing={routing} />
        </div>
      </div>
    </div>
  );
}

function NoModelExplainer({ pathName, intro }: { pathName: string; intro: string }) {
  return (
    <div className="rounded-panel bg-lavender p-7 sm:p-10">
      <h2 className="t-h3 text-night">Jak {pathName.toLowerCase()} funguje</h2>
      <div><p className="mt-4 max-w-[62ch] text-[1.0625rem] leading-relaxed text-ink-muted">{intro}</p>
      <p className="mt-4 max-w-[62ch] text-[0.9375rem] leading-relaxed text-ink-muted">
        Pro tuto cestu zatím neukazujeme modelový propočet — závisí na konkrétní nemovitosti a na
        tom, jak portfolio stavíte. Projdeme ho s vámi na skutečném bytě z nabídky níže.
      </p></div>
    </div>
  );
}

function Caveats({
  flags,
  capital,
  minEntry,
}: {
  flags: ReturnType<typeof routeAnswers>["flags"];
  capital: number | null;
  minEntry: number | null;
}) {
  const items: { title: string; text: string }[] = [];

  if (flags.liquidityWarning) {
    items.push({
      title: "Peníze můžete potřebovat do roka",
      text: "Nemovitost není rychle dostupná hotovost — prodej trvá týdny až měsíce. Než se pustíte do investice na deset let, projděme si, kolik peněz si potřebujete nechat po ruce.",
    });
  }

  if (flags.belowOfferEntry && capital !== null && minEntry !== null) {
    items.push({
      title: "Na byty z aktuální nabídky zatím částka nestačí",
      text: `Nejnižší vstup do současné nabídky je ${formatCzk(minEntry)} vlastních peněz při hypotéce na 80 %. Vám chybí zhruba ${formatCzk(
        minEntry - capital
      )}. Ukážeme vám, jak rozdíl pokrýt, včetně financování nad rámec hypotéky.`,
    });
  } else if (flags.smallerFlatOnly) {
    items.push({
      title: "Vyjdou spíš menší byty",
      text: "Vaše částka dosáhne na levnější část nabídky. V seznamu níže proto uvidíte menší jednotky — bývají rychleji obsazené a jsou běžným prvním krokem.",
    });
  }

  if (flags.modelWithoutLoan) {
    items.push({
      title: "Model počítáme bez úvěru",
      text: "U rekonstrukce a prodeje bez dostatku vlastních peněz na celý projekt ověří možnosti financování specialista. Modelový příklad proto ukazujeme bez hypotéky.",
    });
  }

  if (flags.wantsMaxFinancing) {
    items.push({
      title: "Zajímá vás financování až do 100 %",
      text: "Umíme zajistit financování až do výše 100 % ceny s pomocí úvěru ze stavebního spoření. Konkrétní podmínky potvrdí hypoteční specialista.",
    });
  }

  if (flags.needsFinancingExplainer) {
    items.push({
      title: "Možnosti financování si projdeme spolu",
      text: "Rozdíl mezi hypotékou na 70 a 80 % i variantu nad její rámec vysvětlíme na vašich číslech. Přehled najdete i na stránce Financování.",
    });
  }

  if (items.length === 0) return null;

  return (
    <div className="grid gap-3 md:grid-cols-2">
      {items.map((item) => (
        <div key={item.title} className="rounded-panel bg-peach px-6 py-6">
          <h2 className="flex items-start gap-3 text-[1.125rem] font-extrabold leading-snug text-night">
            <span aria-hidden className="mt-2 h-2 w-2 shrink-0 rounded-full bg-coral" />
            {item.title}
          </h2>
          <p className="mt-2 pl-5 text-[0.9375rem] leading-relaxed text-ink-muted">{item.text}</p>
        </div>
      ))}
    </div>
  );
}

/**
 * Ukázka 3's peach contact panel. It asks for nothing — it only leads to
 * the form below the offer, so the offer is always seen first (kap. 7.1).
 */
function SpecialistPanel() {
  return (
    <div className="relative overflow-hidden rounded-panel bg-peach p-3">
      <div className="relative aspect-[3/2] overflow-hidden rounded-card">
        <Image src="/photo/v5/konzultace.jpg" alt="Specialistka prochází s klienty propočet" fill sizes="(min-width:1024px) 30vw, 100vw" className="object-cover" />
        <span className="pill-tag absolute bottom-2.5 left-2.5 bg-pure/90 text-night">Ilustrační foto</span>
      </div>
      <div className="relative px-3 pb-4 pt-5 sm:px-5 sm:pb-5">
        <p className="text-[0.875rem] font-bold text-ink-muted">Specialista Výnosia</p>
        <h2 className="mt-3 max-w-[16ch] text-[1.75rem] font-extrabold leading-[1.08] tracking-[-0.025em] text-night">
          Chcete to spočítat na skutečném bytě?
        </h2>
        <p className="mt-3 text-[0.9375rem] leading-relaxed text-ink-muted">
          Projdeme s vámi nabídku, financování a co všechno zařídíme.
        </p>
        <Button href="#kontaktni-formular" className="mt-6 w-full">
          Ano, zavolejte mi
        </Button>
        <p className="mt-3 text-center text-[0.8125rem] text-ink-muted">Nejdřív si můžete projít projekty níže.</p>
      </div>
    </div>
  );
}
