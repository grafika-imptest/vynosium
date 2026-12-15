import { PublicHeader } from "@/components/layout/PublicHeader";
import Image from "@/components/ui/Photo";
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
          <div className="shell grid gap-10 pb-6 pt-16 lg:grid-cols-12 lg:items-end lg:pt-24">
            <div className="lg:col-span-8">
            <p className="pill-tag bg-peach text-night">Financování</p>
            <h1 className="t-hero mt-7 max-w-[13ch] text-night">
              Kolik si půjčit a co to udělá se splátkou
            </h1>
            </div>
            <p className="t-lede text-ink-muted lg:col-span-4">
              Vyšší hypotéka znamená nižší vlastní peníze, ale vyšší splátku a nižší měsíční
              zbytek. Podmínky financování vám potvrdí hypoteční specialista.
            </p>
          </div>
          <div className="shell pt-6">
            <div className="relative overflow-hidden rounded-block bg-peach p-3 sm:p-4">
              <span aria-hidden className="absolute -right-10 -top-10 h-40 w-40 rounded-full bg-sun" />
              <div className="relative aspect-[16/9] overflow-hidden rounded-photo sm:aspect-[21/8]">
                <Image src="/photo/v5/financovani.jpg" alt="Pár prochází podklady k hypotéce" fill priority sizes="100vw" className="object-cover object-[center_35%]" />
                <span className="pill-tag absolute bottom-3 left-3 bg-pure/90 text-night">Ilustrační foto</span>
              </div>
            </div>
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

            <div className="mt-14 overflow-x-auto">
              <table className="w-full min-w-[34rem] border-collapse text-left">
                <caption className="sr-only">Srovnání hypotéky na 70 a 80 % ceny modelového bytu</caption>
                <thead>
                  <tr className="border-b border-night">
                    <th scope="col" className="w-[44%] pb-5 font-normal" />
                    <th scope="col" className="pb-5 text-[clamp(1.5rem,2.4vw,2.25rem)] font-medium tracking-[-0.03em] text-night">Hypotéka 70 %</th>
                    <th scope="col" className="pb-5 text-[clamp(1.5rem,2.4vw,2.25rem)] font-medium tracking-[-0.03em] text-night">Hypotéka 80 %</th>
                  </tr>
                </thead>
                <tbody>
                  <CompareRow label="Vlastní peníze (včetně 3 % vstupních nákladů)" a={formatCzk(m70.ownMoney)} b={formatCzk(m80.ownMoney)} />
                  <CompareRow label="Výše hypotéky" a={formatCzk(m70.loan)} b={formatCzk(m80.loan)} />
                  <CompareRow label="Měsíční splátka" a={formatCzk(m70.monthlyPayment)} b={formatCzk(m80.monthlyPayment)} />
                  <CompareRow label="Měsíčně po splátce a nákladech" a={rem70} b={rem80} strong />
                </tbody>
              </table>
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
              <dl className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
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
            <div className="grid gap-10 rounded-block bg-coral-tint p-7 sm:p-12 lg:grid-cols-12">
              <h2 className="t-h2 max-w-[16ch] text-night lg:col-span-5">{FINANCING_100.headline}</h2>
              <div className="lg:col-span-6 lg:col-start-7">
              <p className="t-lede max-w-[54ch] text-ink-muted">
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
          </div>
        </section>
      </main>
      <MobileStickyCta label="Spočítat si to" href="/test" />
      <Footer />
    </>
  );
}

function CompareRow({
  label,
  a,
  b,
  strong = false,
}: {
  label: string;
  a: string | ReturnType<typeof formatSignedCzk>;
  b: string | ReturnType<typeof formatSignedCzk>;
  strong?: boolean;
}) {
  const cell = (v: string | ReturnType<typeof formatSignedCzk>) =>
    typeof v === "string" ? (
      v
    ) : (
      <>
        <span className="block text-[0.8125rem] font-normal tracking-normal text-ink-muted">{v.verb}</span>
        <span style={{ color: v.positive ? "var(--positive)" : undefined }}>{v.text}</span>
      </>
    );
  return (
    <tr className="border-b border-line">
      <th scope="row" className="py-5 pr-6 text-[0.9375rem] font-normal text-ink-muted">
        {label}
      </th>
      <td className={`nums py-5 pr-4 tracking-[-0.02em] text-night ${strong ? "text-[1.5rem] font-medium" : "text-[1.125rem] font-medium"}`}>{cell(a)}</td>
      <td className={`nums py-5 tracking-[-0.02em] text-night ${strong ? "text-[1.5rem] font-medium" : "text-[1.125rem] font-medium"}`}>{cell(b)}</td>
    </tr>
  );
}

function Fact({ label, value, note }: { label: string; value: string; note?: string }) {
  return (
    <div className="rounded-card bg-pure p-6">
      <dt className="text-[0.875rem] font-bold text-ink-muted">{label}</dt>
      <dd className="t-figure mt-2 text-night">{value}</dd>
      {note ? <dd className="mt-1 text-[0.8125rem] text-ink-muted">{note}</dd> : null}
    </div>
  );
}
