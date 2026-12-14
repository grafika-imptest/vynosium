import Image from "next/image";
import Link from "next/link";
import { CompactHeader } from "@/components/layout/CompactHeader";
import { Footer } from "@/components/layout/Footer";
import { Button, SourceBadge } from "@/components/ui/primitives";
import { ScenarioChart } from "@/components/result/ScenarioChart";
import { MonthlyBar } from "@/components/result/MonthlyBar";
import { PATHS } from "@/config/paths";
import { SERVICES, CATALOG_IS_DEMO, CATALOG_DEMO_NOTICE } from "@/config/catalog";
import { MODEL_DEFAULTS, MODEL_DISCLAIMER } from "@/config/model";
import { projectBySlug } from "@/lib/offer";
import { showcaseModel } from "@/lib/model/showcase";
import { getLead } from "@/server/leadStore";
import { formatCzk, formatCzkRounded, formatPercent, formatSignedCzk } from "@/lib/format";
import { describeAnswers } from "@/lib/routing";
import { pageMetadata } from "@/lib/seo";

/**
 * Personal offer behind a random token — brief kap. 3 and kap. 10.5.
 * Never indexed, and the URL carries nothing but the token.
 */
export const metadata = pageMetadata({
  title: "Vaše nabídka",
  description: "Osobní odkaz na váš výsledek a vybranou nabídku.",
  path: "/vase-nabidka",
  noindex: true,
});

export default async function PersonalOfferPage({
  params,
}: {
  params: Promise<{ token: string }>;
}) {
  const { token } = await params;
  const lead = getLead(token);

  if (!lead) {
    return (
      <>
        <CompactHeader />
        <main id="obsah">
          <div className="shell py-20">
            <h1 className="t-h2 text-night">Odkaz už není platný</h1>
            <p className="t-lede mt-4 max-w-[52ch] text-ink-muted">
              Osobní odkaz platí omezenou dobu. Spočítejte si výsledek znovu — zabere to minutu.
            </p>
            <Button href="/test" className="mt-7">
              Spustit propočet
            </Button>
          </div>
        </main>
        <Footer />
      </>
    );
  }

  const path = lead.routing ? PATHS[lead.routing.main] : null;
  const project = lead.selection.projectSlug ? projectBySlug(lead.selection.projectSlug) : null;
  const model = showcaseModel("ltv70");
  const monthly = formatSignedCzk(model.monthlyRemainderFirstYear);
  const annual = model.main.annualReturn;
  const firstName = lead.contact.name.trim().split(/\s+/)[0];

  return (
    <>
      <CompactHeader />
      <main id="obsah">
        <div className="shell flex flex-col gap-10 py-12 lg:py-16">
          <header>
            <span className="inline-flex items-center rounded-pill bg-tint-mint px-4 py-2 text-[0.875rem] font-bold text-night">
              Vaše nabídka
            </span>
            <h1 className="t-display mt-5 max-w-[20ch] text-night">
              {firstName}, tohle jste si spočítali
            </h1>
            {path ? (
              <p className="t-lede mt-4 max-w-[56ch] text-ink-muted">
                Doporučená cesta: <strong className="font-extrabold text-night">{path.name}</strong>.{" "}
                {path.summary}
              </p>
            ) : null}
          </header>

          {path?.hasVerifiedModel ? (
            <>
              <div className="grid gap-5 md:grid-cols-2">
                <div className="rounded-panel bg-sun p-7">
                  <p className="text-[0.9375rem] font-bold text-night/70">
                    Za 10 let, když cena bytu neporoste
                  </p>
                  <p className="t-figure-xl mt-3 text-night">
                    + {formatCzkRounded(model.main.totalResult)}
                  </p>
                  <p className="mt-3 text-[0.9375rem] text-night/80">
                    z vašich {formatCzk(model.ownMoney)}
                    {annual !== null ? `, tedy ≈ ${formatPercent(annual * 100)} ročně` : ""}
                  </p>
                </div>
                <div className="on-night rounded-panel bg-night p-7 text-white">
                  <p className="text-[0.9375rem] font-bold text-white/70">{monthly.verb}</p>
                  <p
                    className="t-figure-xl mt-3"
                    style={{ color: monthly.positive ? "var(--coral)" : "#ffffff" }}
                  >
                    {monthly.text}
                  </p>
                  <div className="mt-5">
                    <MonthlyBar
                      rent={model.rentMonthly}
                      payment={model.monthlyPayment}
                      costs={model.costsMonthly}
                      tone="dark"
                      showLegend={false}
                    />
                  </div>
                </div>
              </div>

              <ScenarioChart model={model} />

              <p className="text-[0.875rem] leading-relaxed text-ink-muted">
                <strong className="font-bold text-night">Ilustrační model, ne aktuální nabídka.</strong>{" "}
                Model bytu za {formatCzk(MODEL_DEFAULTS.price)}, hypotéka 70 % na 5,2 % na 30 let.{" "}
                {MODEL_DISCLAIMER}
              </p>
            </>
          ) : null}

          <section>
            <h2 className="t-h3 text-night">Co jste si vybrali</h2>
            {project ? (
              <div className="mt-5 flex flex-col gap-4 rounded-panel bg-lavender p-6 sm:flex-row sm:items-center">
                <div className="relative h-28 w-full shrink-0 overflow-hidden rounded-photo bg-peach sm:w-44">
                  <Image
                    src={project.photo}
                    alt=""
                    fill
                    sizes="176px"
                    className="object-cover"
                  />
                </div>
                <div className="min-w-0 flex-1">
                  <SourceBadge source={project.source} />
                  <p className="t-h4 mt-2 text-night">{project.name}</p>
                  <p className="text-[0.9375rem] text-ink-muted">
                    {project.location} · {formatCzk(project.price)}
                  </p>
                </div>
                <Button href={`/nabidka/${project.slug}`} variant="outline">
                  Detail projektu
                </Button>
              </div>
            ) : (
              <p className="mt-4 max-w-[56ch] text-[1rem] text-ink-muted">
                Konkrétní projekt jste zatím nevybrali — projdeme nabídku společně.
              </p>
            )}

            {lead.selection.services.length > 0 ? (
              <ul className="mt-4 flex flex-wrap gap-2">
                {lead.selection.services.map((key) => (
                  <li
                    key={key}
                    className="rounded-pill bg-peach px-4 py-2 text-[0.875rem] font-bold text-night"
                  >
                    {SERVICES[key].short}
                  </li>
                ))}
              </ul>
            ) : null}
          </section>

          <section>
            <h2 className="t-h3 text-night">Vaše odpovědi</h2>
            <dl className="mt-5 grid gap-3 sm:grid-cols-2">
              {describeAnswers(lead.answers).map((item) => (
                <div key={item.label} className="rounded-card bg-white p-4 ring-1 ring-line">
                  <dt className="t-label text-ink-faint">{item.label}</dt>
                  <dd className="mt-1 text-[1rem] font-bold text-night">{item.value}</dd>
                </div>
              ))}
            </dl>
          </section>

          <div className="flex flex-wrap gap-3">
            <Button href="/nabidka">Projít celou nabídku</Button>
            <Button href="/test" variant="outline">
              Spočítat znovu
            </Button>
          </div>

          {CATALOG_IS_DEMO ? (
            <p className="text-[0.8125rem] leading-relaxed text-ink-faint">{CATALOG_DEMO_NOTICE}</p>
          ) : null}

          <p className="text-[0.8125rem] text-ink-faint">
            Tento odkaz je určen jen pro vás a platí omezenou dobu.{" "}
            <Link href="/ochrana-udaju" className="underline underline-offset-4">
              Ochrana údajů
            </Link>
          </p>
        </div>
      </main>
      <Footer />
    </>
  );
}
