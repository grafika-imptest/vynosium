"use client";

import Link from "next/link";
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
    <div className="shell flex flex-col gap-16 pb-24 pt-14 lg:gap-24 lg:pt-20">
      <header className="grid gap-10 lg:grid-cols-12">
        <div className="lg:col-span-8">
        <p className="t-label flex items-center gap-3 text-ink-faint">
          <span aria-hidden className="h-1.5 w-1.5 rounded-full bg-positive" />
          Hotovo, tady je váš výsledek
        </p>
        <h1 className="t-display mt-7 max-w-[16ch] text-night">
          Vaše cesta: {path.name.toLowerCase()}
        </h1>
        </div>
        <div className="lg:col-span-4 lg:pt-14">
        <p className="t-lede text-ink-muted">
          {routing.reason} {path.summary}
        </p>

        {alternative ? (
          <p className="mt-5 border-t border-line pt-5 text-[0.9375rem] text-ink-muted">
            Dává smysl zvážit i cestu{" "}
            <Link
              href={`/${alternative.slug}`}
              className="font-medium text-night underline decoration-line underline-offset-4 hover:decoration-night"
            >
              {alternative.name}
            </Link>
            .
          </p>
        ) : null}
        </div>
      </header>

      <Caveats
        flags={routing.flags}
        capital={capital}
        minEntry={offerBounds().minEntry}
      />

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

      {capital !== null ? (
        <p className="max-w-[70ch] border-l-2 border-night pl-5 text-[1.0625rem] leading-relaxed text-ink-muted">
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
        <div className="flex flex-wrap items-end justify-between gap-6 border-t border-line pt-10">
          <div>
            <p className="t-label text-ink-faint">Nabídka pro vás</p>
            <h2 id="nabidka-heading" className="t-h2 mt-6 max-w-[18ch] text-night">
              {OFFER_COPY.heading}
            </h2>
            <p className="t-lede mt-5 max-w-[52ch] text-ink-muted">{OFFER_COPY.sub}</p>
          </div>
          <Link
            href="/nabidka"
            className="link-draw min-h-[44px] content-center text-[0.9375rem] font-medium text-night"
          >
            {OFFER_COPY.allProjects} →
          </Link>
        </div>

        {CATALOG_IS_DEMO ? (
          <p className="mt-8 max-w-[80ch] border-l-2 border-sun-deep py-1 pl-4 text-[0.875rem] leading-relaxed text-ink-muted">
            {CATALOG_DEMO_NOTICE}
          </p>
        ) : null}

        {offer.empty ? (
          <div className="mt-10 border-y border-line py-10">
            <p className="t-h3 max-w-[30ch] text-night">{OFFER_COPY.empty}</p>
          </div>
        ) : (
          <div className="mt-12 grid gap-x-8 gap-y-14 md:grid-cols-2 xl:grid-cols-3">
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
            className={`inline-flex min-h-[48px] items-center gap-3 text-[0.9375rem] font-medium ${
              flow.selection.noPreference ? "text-night" : "text-ink-muted hover:text-night"
            }`}
          >
            <span aria-hidden className={`h-2 w-2 rounded-full border ${flow.selection.noPreference ? "border-night bg-night" : "border-ink-faint"}`} />
            <span className="link-draw">{OFFER_COPY.skip}</span>
          </button>
        </div>
      </section>

      <div className="grid gap-14 lg:grid-cols-12 lg:items-start lg:gap-10">
        <div className="lg:col-span-6">
        <SelectionPanel />
        </div>
        <div className="lg:col-span-5 lg:col-start-8 lg:sticky lg:top-[110px]">
        <LeadForm routing={routing} />
        </div>
      </div>
    </div>
  );
}

function NoModelExplainer({ pathName, intro }: { pathName: string; intro: string }) {
  return (
    <div className="border-y border-line py-10 lg:grid lg:grid-cols-12 lg:gap-10">
      <h2 className="t-h3 text-night lg:col-span-4">Jak {pathName.toLowerCase()} funguje</h2>
      <div className="lg:col-span-7 lg:col-start-6"><p className="mt-4 max-w-[62ch] text-[1.0625rem] leading-relaxed text-ink-muted lg:mt-0">{intro}</p>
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
    <div className="grid gap-x-10 border-t border-line md:grid-cols-2">
      {items.map((item) => (
        <div key={item.title} className="border-b border-line py-7">
          <h2 className="flex items-start gap-3 text-[1.125rem] font-semibold leading-snug text-night">
            <span aria-hidden className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-coral" />
            {item.title}
          </h2>
          <p className="mt-2 pl-[1.125rem] text-[0.9375rem] leading-relaxed text-ink-muted">{item.text}</p>
        </div>
      ))}
    </div>
  );
}
