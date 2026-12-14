import Image from "@/components/ui/Photo";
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
          <div className="shell grid items-center gap-10 pb-6 pt-14 lg:grid-cols-2 lg:pt-20">
            <div>
              <h1 className="t-display max-w-[16ch] text-night">
                Vy rozhodnete, co má byt přinést.
              </h1>
              <p className="t-lede mt-5 max-w-[50ch] text-ink-muted">
                My vybereme, spočítáme, opravíme, najdeme nájemníka a postaráme se o správu.
                Investiční byt tak nevyžaduje, abyste se stali odborníkem na rekonstrukce ani na
                nájemní právo.
              </p>
              <Button href="/test" className="mt-8">
                Spočítat si to
              </Button>
            </div>
            <div className="relative aspect-[4/3] overflow-hidden rounded-panel bg-peach">
              <Image
                src="/photo/rozhovor.jpg"
                alt="Konzultace nad investičním propočtem"
                fill
                priority
                sizes="(max-width: 1023px) 100vw, 46vw"
                className="object-cover"
              />
            </div>
          </div>
        </section>

        {/* kap. 11 — Výnosium does not present itself as an independent market comparison. */}
        <section className="bg-lavender">
          <div className="shell section-y">
            <SectionHeading
              eyebrow="Jak to máme nastavené"
              title="Zprostředkováváme nabídku dvou skupin"
              lede="Výnosium není nezávislé srovnání celého trhu. Nabízíme projekty skupin, se kterými spolupracujeme — a říkáme to rovnou, abyste věděli, co od nás čekat."
            />
            <div className="mt-10 grid gap-5 md:grid-cols-2">
              <GroupCard
                title={SOURCES.rl.label}
                text="Projekty zaměřené na byty k rekonstrukci i na jednotky připravené k pronájmu."
                accent="coral"
              />
              <GroupCard
                title={SOURCES.cfb.label}
                text="Nabídka bytů a portfolií určených především k dlouhodobému pronájmu."
                accent="sun"
              />
            </div>
            <p className="mt-8 max-w-[68ch] text-[0.9375rem] leading-relaxed text-ink-muted">
              U každého projektu v nabídce je vždy uvedeno, ze které skupiny pochází. Služby, které
              u něj nabízíme, se liší podle toho, co tým u dané nabídky skutečně poskytuje.
            </p>
          </div>
        </section>

        <section className="bg-white">
          <div className="shell section-y">
            <SectionHeading title="Co od nás můžete čekat" />
            <ul className="mt-10 grid gap-6 md:grid-cols-3">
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
            </ul>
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
  title,
  text,
  accent,
}: {
  title: string;
  text: string;
  accent: "coral" | "sun";
}) {
  return (
    <div className="rounded-panel bg-white p-7">
      <span
        aria-hidden
        className={`inline-block h-2.5 w-10 rounded-pill ${accent === "coral" ? "bg-coral" : "bg-sun"}`}
      />
      <h3 className="t-h3 mt-4 text-night">{title}</h3>
      <p className="mt-3 text-[1rem] leading-relaxed text-ink-muted">{text}</p>
    </div>
  );
}

function Principle({ title, text }: { title: string; text: string }) {
  return (
    <li>
      <h3 className="t-h4 text-night">{title}</h3>
      <p className="mt-2 text-[1rem] leading-relaxed text-ink-muted">{text}</p>
    </li>
  );
}
