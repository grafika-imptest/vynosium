import Image from "@/components/ui/Photo";
import { withBasePath } from "@/lib/basePath";
import { PublicHeader } from "@/components/layout/PublicHeader";
import { Footer } from "@/components/layout/Footer";
import { MobileStickyCta } from "@/components/layout/MobileStickyCta";
import { Button, SectionHeading } from "@/components/ui/primitives";
import { SITE, SOURCES } from "@/config/site";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "O Výnosiu",
  description:
    "Výnosium zprostředkovává investiční byty ze skupin Real Luxembourg a Český Fond Bydlení. Vy rozhodnete, co má byt přinést — my vybereme, spočítáme, opravíme a pronajmeme.",
  path: "/o-vynosiu",
});

export default function AboutPage() {
  return (
    <>
      <PublicHeader />
      <main id="obsah" className="pb-24 lg:pb-0">
        <section className="bg-white">
          <div className="shell grid items-end gap-12 pb-6 pt-16 lg:grid-cols-12 lg:gap-10 lg:pt-24">
            <div className="lg:col-span-6">
              <p className="pill-tag bg-peach text-night">O Výnosiu</p>
              <h1 className="t-hero mt-7 max-w-[12ch] text-night">
                Vy rozhodnete, co má byt přinést.
              </h1>
              <p className="t-lede mt-8 max-w-[46ch] text-ink-muted">
                My vybereme, spočítáme, opravíme, najdeme nájemníka a postaráme se o správu.
                Investiční byt tak nevyžaduje, abyste se stali odborníkem na rekonstrukce ani na
                nájemní právo.
              </p>
              <Button href="/test" className="mt-8">
                Spočítat si to
              </Button>
            </div>
            <div className="relative aspect-[4/5] overflow-hidden rounded-photo bg-peach lg:col-span-5 lg:col-start-8">
              <Image
                src="/photo/v4/loft-schodiste.jpg"
                alt="Interiér bytu po přestavbě"
                fill
                priority
                sizes="(max-width: 1023px) 100vw, 40vw"
                className="object-cover"
              />
            </div>
          </div>
        </section>

        {/* kap. 11 — Výnosium does not present itself as an independent market comparison. */}
        <section className="mt-[var(--section-y)] bg-lavender">
          <div className="shell section-y">
            <SectionHeading
              eyebrow="Jak to máme nastavené"
              title="Zprostředkováváme nabídku dvou skupin"
              lede="Výnosium není nezávislé srovnání celého trhu. Nabízíme projekty skupin, se kterými spolupracujeme — a říkáme to rovnou, abyste věděli, co od nás čekat."
            />
            <div className="mt-10 grid gap-4 md:grid-cols-2">
              <GroupCard
                logo={SOURCES.rl.logo}
                logoRatio={SOURCES.rl.logoRatio}
                title={SOURCES.rl.label}
                text="Projekty zaměřené na byty k rekonstrukci i na jednotky připravené k pronájmu."
                accent="coral"
              />
              <GroupCard
                logo={SOURCES.cfb.logo}
                logoRatio={SOURCES.cfb.logoRatio}
                title={SOURCES.cfb.label}
                text="Nabídka bytů a portfolií určených především k dlouhodobému pronájmu."
                accent="sun"
              />
            </div>
            <p className="mt-10 max-w-[68ch] text-[0.9375rem] leading-relaxed text-ink-muted">
              U každého projektu v nabídce je vždy uvedeno, ze které skupiny pochází. Služby, které
              u něj nabízíme, se liší podle toho, co tým u dané nabídky skutečně poskytuje.
            </p>
          </div>
        </section>

        <section className="bg-white">
          <div className="shell section-y">
            <SectionHeading title="Co od nás můžete čekat" />
            <ol className="mt-10 grid gap-4 md:grid-cols-3">
              <Principle
                title="Čísla s předpoklady"
                text="U každého propočtu uvádíme, z čeho vychází. Výsledek není zaručený a říkáme to i tam, kde vypadá dobře."
              />
              <Principle
                title="Jen to, co opravdu zařídíme"
                text="Služby u projektu zobrazujeme jen tehdy, když je tým u dané nabídky skutečně poskytuje."
              />
              <Principle
                title="Žádný tlak před výsledkem"
                text="Test i výsledek jsou zdarma a bez registrace. Kontakt necháváte, až když chcete jednat o konkrétním bytě."
              />
            </ol>
          </div>
        </section>

        {SITE.operator ? (
          <section className="bg-white">
            <div className="shell pb-16">
              <p className="text-[0.9375rem] text-ink-muted">Provozovatel: {SITE.operator}</p>
            </div>
          </section>
        ) : null}
      </main>
      <MobileStickyCta label="Spočítat si to" href="/test" />
      <Footer />
    </>
  );
}

function GroupCard({
  logo,
  logoRatio,
  title,
  text,
  accent,
}: {
  title: string;
  text: string;
  accent: "coral" | "sun";
  logo: string;
  logoRatio: number;
}) {
  return (
    <div className={`rounded-panel p-7 sm:p-10 ${accent === "coral" ? "bg-coral-tint" : "bg-peach"}`}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={withBasePath(logo)} alt="" width={Math.round(56 * logoRatio)} height={56} className="h-12 w-auto sm:h-14" />
      <h3 className="mt-6 text-[clamp(1.5rem,2.2vw,2rem)] font-extrabold leading-tight tracking-[-0.03em] text-night">{title}</h3>
      <p className="mt-3 text-[1rem] leading-relaxed text-ink-muted">{text}</p>
    </div>
  );
}

function Principle({ title, text }: { title: string; text: string }) {
  return (
    <li className="rounded-panel bg-sun-tint p-7 odd:bg-lavender sm:p-9">
      <h3 className="t-h3 text-night">{title}</h3>
      <p className="mt-4 text-[1.0625rem] leading-relaxed text-ink-muted">{text}</p>
    </li>
  );
}
