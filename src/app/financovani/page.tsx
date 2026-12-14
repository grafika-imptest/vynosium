import { PublicHeader } from "@/components/layout/PublicHeader";
import { Footer } from "@/components/layout/Footer";
import { MobileStickyCta } from "@/components/layout/MobileStickyCta";
import { Button, SectionHeading } from "@/components/ui/primitives";
import { CURRENT_MORTGAGE, FINANCING_100, MODEL_DEFAULTS } from "@/config/model";
import { showcaseModel } from "@/lib/model/showcase";
import { formatCzk, formatPercent, formatSignedCzk } from "@/lib/format";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "Financování",
  description:
    "Hypotéka na 70 nebo 80 % ceny, rozdíl ve splátce i v měsíčním zbytku, a možnost financování až do 100 % ceny s úvěrem ze stavebního spoření.",
  path: "/financovani",
});

export default function FinancingPage() {
  const m70 = showcaseModel("ltv70");
  const m80 = showcaseModel("ltv80");
  const rem70 = formatSignedCzk(m70.monthlyRemainderFirstYear);
  const rem80 = formatSignedCzk(m80.monthlyRemainderFirstYear);
  const hasCurrentRates =
    CURRENT_MORTGAGE.rate70 !== null || CURRENT_MORTGAGE.rate80 !== null;

  return (
    <>
      <PublicHeader />
      <main id="obsah" className="pb-24 lg:pb-0">
        <section className="bg-white">
          <div className="shell pb-6 pt-14 lg:pt-20">
            <h1 className="t-display max-w-[16ch] text-night">
              Kolik si půjčit a co to udělá se splátkou
            </h1>
            <p className="t-lede mt-5 max-w-[58ch] text-ink-muted">
              Vyšší hypotéka znamená nižší vlastní peníze, ale vyšší splátku a nižší měsíční
              zbytek. Podmínky financování vám potvrdí hypoteční specialista.
            </p>
          </div>
        </section>

        {/* kap. 9.2 — the two variants side by side on the same flat. */}
        <section className="bg-white">
          <div className="shell section-y">
            <SectionHeading
              eyebrow="Dvě varianty"
              title="Stejný byt, dvě hypotéky"
              lede={`Modelový byt za ${formatCzk(MODEL_DEFAULTS.price)}, nájem ${formatCzk(
                MODEL_DEFAULTS.rentMonthly
              )} a náklady ${formatCzk(MODEL_DEFAULTS.costsMonthly)} měsíčně.`}
            />

            <div className="mt-10 grid gap-5 md:grid-cols-2">
              <VariantCard
                title="Hypotéka 70 %"
                own={formatCzk(m70.ownMoney)}
                payment={formatCzk(m70.monthlyPayment)}
                remainder={rem70}
                tone="lavender"
              />
              <VariantCard
                title="Hypotéka 80 %"
                own={formatCzk(m80.ownMoney)}
                payment={formatCzk(m80.monthlyPayment)}
                remainder={rem80}
                tone="peach"
              />
            </div>

            <p className="mt-6 max-w-[72ch] text-[0.875rem] leading-relaxed text-ink-muted">
              Příklady počítají se sazbou {formatPercent(MODEL_DEFAULTS.annualRate * 100)} ročně a
              splatností {MODEL_DEFAULTS.termYears} let. Po skončení fixace se splátka může změnit.
              Jde o modelový příklad, ne o nabídku financování.
            </p>
          </div>
        </section>

        {/* kap. 9.3 — current rates. Shown only when they are actually known. */}
        <section className="bg-lavender">
          <div className="shell section-y">
            <SectionHeading eyebrow="Hypotéky dnes" title="Aktuální podmínky" />
            {hasCurrentRates ? (
              <dl className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {CURRENT_MORTGAGE.rate70 !== null ? (
                  <Fact
                    label="Sazba při 70 % LTV"
                    value={`${formatPercent(CURRENT_MORTGAGE.rate70 * 100)} ročně`}
                    note={
                      CURRENT_MORTGAGE.fixation70Years
                        ? `fixace ${CURRENT_MORTGAGE.fixation70Years} let`
                        : undefined
                    }
                  />
                ) : null}
                {CURRENT_MORTGAGE.rate80 !== null ? (
                  <Fact
                    label="Sazba při 80 % LTV"
                    value={`${formatPercent(CURRENT_MORTGAGE.rate80 * 100)} ročně`}
                    note={
                      CURRENT_MORTGAGE.fixation80Years
                        ? `fixace ${CURRENT_MORTGAGE.fixation80Years} let`
                        : undefined
                    }
                  />
                ) : null}
                {CURRENT_MORTGAGE.maturityYears !== null ? (
                  <Fact label="Splatnost" value={`${CURRENT_MORTGAGE.maturityYears} let`} />
                ) : null}
              </dl>
            ) : (
              <p className="mt-6 max-w-[62ch] text-[1rem] leading-relaxed text-ink-muted">
                Aktuální sazbu, fixaci i splatnost vám potvrdí hypoteční specialista podle nabídky
                platné v den jednání. Nechceme tu mít číslo, které by za týden neplatilo.
              </p>
            )}
          </div>
        </section>

        {/* kap. 9.4 — up to 100 %, never with a figure attached. */}
        <section className="bg-white">
          <div className="shell section-y">
            <div className="rounded-panel bg-peach p-8 sm:p-10">
              <h2 className="t-h2 max-w-[20ch] text-night">{FINANCING_100.headline}</h2>
              <p className="mt-5 max-w-[62ch] text-[1.0625rem] leading-relaxed text-ink-muted">
                {FINANCING_100.text}
              </p>
              <p className="mt-4 max-w-[62ch] text-[0.9375rem] leading-relaxed text-ink-muted">
                „Umíme zajistit“ znamená zprostředkování financování — schválení úvěru vždy závisí
                na posouzení banky nebo stavební spořitelny. U této varianty proto neukazujeme
                žádnou splátku ani výnos.
              </p>
              <Button href="/test" className="mt-8">
                Spočítat si to
              </Button>
            </div>
          </div>
        </section>
      </main>
      <MobileStickyCta label="Spočítat si to" href="/test" />
      <Footer />
    </>
  );
}

function VariantCard({
  title,
  own,
  payment,
  remainder,
  tone,
}: {
  title: string;
  own: string;
  payment: string;
  remainder: ReturnType<typeof formatSignedCzk>;
  tone: "lavender" | "peach";
}) {
  return (
    <div className={`rounded-panel p-7 ${tone === "lavender" ? "bg-lavender" : "bg-peach"}`}>
      <h3 className="t-h3 text-night">{title}</h3>
      <dl className="mt-6 flex flex-col gap-4">
        <Row label="Vlastní peníze (včetně 3 % vstupních nákladů)" value={own} />
        <Row label="Měsíční splátka" value={payment} />
        <Row label={remainder.verb} value={remainder.text} strong />
      </dl>
    </div>
  );
}

function Row({ label, value, strong = false }: { label: string; value: string; strong?: boolean }) {
  return (
    <div className="flex items-baseline justify-between gap-4 border-b border-night/10 pb-3">
      <dt className="text-[0.9375rem] text-ink-muted">{label}</dt>
      <dd
        className={`shrink-0 tabular-nums ${
          strong ? "text-[1.25rem] font-extrabold text-night" : "text-[1rem] font-bold text-night"
        }`}
      >
        {value}
      </dd>
    </div>
  );
}

function Fact({ label, value, note }: { label: string; value: string; note?: string }) {
  return (
    <div className="rounded-card bg-white p-6">
      <dt className="t-label text-ink-faint">{label}</dt>
      <dd className="t-figure mt-2 text-night">{value}</dd>
      {note ? <dd className="mt-1 text-[0.8125rem] text-ink-muted">{note}</dd> : null}
    </div>
  );
}
