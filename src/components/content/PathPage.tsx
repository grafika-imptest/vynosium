import Image from "@/components/ui/Photo";
import { PublicHeader } from "@/components/layout/PublicHeader";
import { Footer } from "@/components/layout/Footer";
import { ProjectCard } from "@/components/offer/ProjectCard";
import { Button } from "@/components/ui/primitives";
import { Icon } from "@/components/ui/Icon";
import { Faq } from "@/components/content/Faq";
import { PATH_FAQ } from "@/config/faq";
import { PROJECTS } from "@/config/catalog";
import type { PathDefinition } from "@/config/paths";

/**
 * Shared template for the four path pages — brief kap. 11: what the path
 * means, what the client owns, what the team arranges, risks and exit,
 * FAQ, contact. Paths without a verified model say so instead of showing
 * a figure.
 *
 * Version 5: a split opening (copy + matted photo in the path's colour),
 * then the four parts as colour cards, related projects, FAQ and a CTA block.
 */
const MAT: Record<PathDefinition["accent"], string> = {
  coral: "bg-coral-tint",
  sun: "bg-sun-tint",
  night: "bg-lavender-deep",
  lavender: "bg-lavender",
};
const DISC: Record<PathDefinition["accent"], string> = {
  coral: "bg-coral",
  sun: "bg-sun",
  night: "bg-night",
  lavender: "bg-lilac",
};

export function PathPage({ path }: { path: PathDefinition }) {
  const related = PROJECTS.filter((p) => p.strategies.includes(path.key)).slice(0, 3);
  const photo = `/photo/v4/cesta-${path.slug}.jpg`;

  const cards: { title: string; items?: string[]; text?: string; note?: string; tone: string; dark?: boolean }[] = [
    { title: "Co vlastníte", items: path.owns, tone: "bg-sun-tint" },
    { title: "Co zařídíme my", items: path.teamProvides, tone: "bg-lavender" },
    { title: "Rizika", items: path.risks, tone: "bg-peach" },
    {
      title: "Jak z investice vystoupíte",
      text: path.exit,
      note: `Příklad ukazuje: ${path.exampleShows}`,
      tone: "bg-night",
      dark: true,
    },
  ];

  return (
    <>
      <PublicHeader overlay />
      <main id="obsah">
        <section className="bg-white">
          <div className="shell grid gap-10 pb-16 pt-[112px] lg:grid-cols-12 lg:items-center lg:gap-12 lg:pb-16 lg:pt-[140px]">
            <div className="lg:col-span-6">
              <p className="pill-tag bg-peach text-night" data-reveal>
                Investiční cesta
              </p>
              <h1 className="t-hero mt-6 max-w-[11ch] text-night" data-reveal data-reveal-delay="1">
                {path.name}
              </h1>
              <p className="t-lede mt-6 max-w-[46ch] text-ink-muted" data-reveal data-reveal-delay="2">
                {path.intro}
              </p>
              <div className="mt-9 flex flex-wrap items-center gap-3" data-reveal data-reveal-delay="3">
                <Button href="/test#propocet">Spočítat si to</Button>
                <Button href="/nabidka" variant="outline">
                  Prohlédnout nabídku
                </Button>
              </div>
            </div>
            <div className="relative lg:col-span-6">
              <div className={`relative overflow-hidden rounded-block p-3 sm:p-4 ${MAT[path.accent]}`}>
                <span aria-hidden className={`absolute -right-8 -top-8 h-28 w-28 rounded-full ${DISC[path.accent]}`} />
                <div className="relative aspect-[5/4] overflow-hidden rounded-photo">
                  <Image src={photo} alt="" fill priority sizes="(min-width: 1024px) 50vw, 100vw" className="object-cover" />
                  <span className="pill-tag absolute bottom-3 left-3 bg-pure/90 text-night">Ilustrační foto</span>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section className="bg-white">
          <div className="shell pb-14 lg:pb-20">
            {!path.hasVerifiedModel ? (
              <p className="mb-6 max-w-[80ch] rounded-card bg-sun-tint px-5 py-4 text-[1rem] leading-relaxed text-ink-muted">
                U této cesty zatím neukazujeme modelový propočet. Výsledek příliš závisí na konkrétní nemovitosti, a
                vymyšlené číslo by vám k ničemu nebylo — spočítáme ho společně na skutečném bytě.
              </p>
            ) : null}

            <div className="grid gap-4 md:grid-cols-2">
              {cards.map((card, i) => (
                <article
                  key={card.title}
                  className={`rounded-panel p-6 sm:p-9 ${card.tone} ${card.dark ? "on-night text-white" : "text-night"}`}
                  data-reveal
                >
                  <span
                    aria-hidden
                    className={`nums flex h-10 w-10 items-center justify-center rounded-full text-[0.9375rem] font-extrabold ${
                      card.dark ? "bg-sun text-night" : "bg-pure text-night"
                    }`}
                  >
                    {i + 1}
                  </span>
                  <h2 className={`t-h3 mt-5 max-w-[16ch] ${card.dark ? "text-white" : "text-night"}`}>{card.title}</h2>
                  {card.items ? (
                    <ul className="mt-5 flex flex-col gap-3">
                      {card.items.map((item) => (
                        <li key={item} className="flex gap-3 text-[1rem] leading-relaxed text-ink-muted">
                          <span aria-hidden className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-pure text-night">
                            <Icon name="check" size={13} />
                          </span>
                          {item}
                        </li>
                      ))}
                    </ul>
                  ) : null}
                  {card.text ? <p className="mt-5 max-w-[50ch] text-[1.125rem] leading-relaxed text-white">{card.text}</p> : null}
                  {card.note ? <p className="mt-4 max-w-[56ch] text-[0.9375rem] text-white/80">{card.note}</p> : null}
                </article>
              ))}
            </div>
          </div>
        </section>

        {related.length > 0 ? (
          <section className="bg-lavender">
            <div className="shell section-y">
              <div className="flex flex-wrap items-end justify-between gap-6">
                <div>
                  <p className="pill-tag bg-pure text-night">Z nabídky</p>
                  <h2 className="t-h2 mt-6 max-w-[20ch] text-night" data-reveal>
                    Projekty vhodné pro cestu {path.name.toLowerCase()}
                  </h2>
                </div>
                <Button href="/nabidka" variant="light">
                  Celá nabídka
                </Button>
              </div>
              <div className="mt-10 grid gap-5 md:grid-cols-2 xl:grid-cols-3">
                {related.map((project) => (
                  <ProjectCard key={project.slug} project={project} compact />
                ))}
              </div>
            </div>
          </section>
        ) : null}

        <Faq items={PATH_FAQ[path.key]} title="Časté otázky" />

        <section className="bg-white">
          <div className="shell pb-14 lg:pb-20">
            <div className="on-night relative overflow-hidden rounded-block bg-night px-6 py-14 text-white sm:px-12 md:py-20">
              <span aria-hidden className="absolute -right-12 -top-12 h-44 w-44 rounded-full bg-sun" />
              <span aria-hidden className="absolute -bottom-16 right-32 h-32 w-32 rounded-full bg-coral" />
              <div className="relative flex flex-col items-start gap-8 lg:flex-row lg:items-end lg:justify-between">
                <h2 className="t-display max-w-[14ch] text-white" data-reveal>
                  Spočítejte si, kolik by vám byt vynášel.
                </h2>
                <Button href="/test#propocet" className="shrink-0">
                  Spustit propočet
                </Button>
              </div>
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
