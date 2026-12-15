import Image from "@/components/ui/Photo";
import Link from "next/link";
import { PublicHeader } from "@/components/layout/PublicHeader";
import { Footer } from "@/components/layout/Footer";
import { ProjectCard } from "@/components/offer/ProjectCard";
import { Button, SectionMark } from "@/components/ui/primitives";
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
 * Version 4 reads as one document: a photographic opening, then numbered
 * parts with the heading in the margin and the content in the text column.
 */
export function PathPage({ path }: { path: PathDefinition }) {
  const related = PROJECTS.filter((p) => p.strategies.includes(path.key)).slice(0, 3);
  const photo = `/photo/v4/cesta-${path.slug}.jpg`;

  const parts: { title: string; items?: string[]; text?: string; note?: string }[] = [
    { title: "Co vlastníte", items: path.owns },
    { title: "Co zařídíme my", items: path.teamProvides },
    { title: "Rizika", items: path.risks },
    { title: "Jak z investice vystoupíte", text: path.exit, note: `Příklad ukazuje: ${path.exampleShows}` },
  ];

  return (
    <>
      <PublicHeader overlay />
      <main id="obsah">
        <section className="on-night relative isolate overflow-hidden bg-night text-white">
          <div className="absolute inset-0 -z-10">
            <Image src={photo} alt="" fill priority sizes="100vw" className="scale-[1.12] object-cover" data-parallax />
            <div className="absolute inset-0 bg-[linear-gradient(90deg,rgba(29,27,54,0.9)_0%,rgba(29,27,54,0.55)_55%,rgba(29,27,54,0.25)_100%)]" />
          </div>
          <div className="shell flex min-h-[82svh] flex-col justify-end pb-16 pt-[170px] lg:pb-24">
            <p className="t-label text-white/60" data-reveal>
              Investiční cesta
            </p>
            <h1 className="t-hero mt-7 max-w-[12ch] text-white" data-reveal data-reveal-delay="1">
              {path.name}
            </h1>
            <p className="t-lede mt-8 max-w-[48ch] text-white/75" data-reveal data-reveal-delay="2">
              {path.intro}
            </p>
            <div className="mt-10 flex flex-wrap items-center gap-6" data-reveal data-reveal-delay="3">
              <Button href="/test">Spočítat si to</Button>
              <Link href="/nabidka" className="link-draw text-[0.9375rem] font-medium text-white/80 hover:text-white">
                Prohlédnout nabídku
              </Link>
            </div>
          </div>
          <span className="t-label absolute bottom-5 right-[var(--gutter)] text-white/55">Ilustrační foto</span>
        </section>

        <section className="bg-white">
          <div className="shell section-y">
            {!path.hasVerifiedModel ? (
              <p className="mb-20 max-w-[72ch] border-l-2 border-sun-deep py-1 pl-5 text-[1rem] leading-relaxed text-ink-muted">
                U této cesty zatím neukazujeme modelový propočet. Výsledek příliš závisí na konkrétní nemovitosti, a
                vymyšlené číslo by vám k ničemu nebylo — spočítáme ho společně na skutečném bytě.
              </p>
            ) : null}

            <div className="border-t border-night">
              {parts.map((part, i) => (
                <article key={part.title} className="grid gap-6 border-b border-line py-12 lg:grid-cols-12 lg:gap-10 lg:py-16">
                  <div className="lg:col-span-4">
                    <span className="nums text-[0.8125rem] text-ink-faint">{String(i + 1).padStart(2, "0")}</span>
                    <h2 className="t-h3 mt-4 max-w-[14ch] text-night" data-reveal>
                      {part.title}
                    </h2>
                  </div>
                  <div className="lg:col-span-7 lg:col-start-6">
                    {part.items ? (
                      <ul className="flex flex-col">
                        {part.items.map((item) => (
                          <li
                            key={item}
                            className="flex gap-4 border-b border-line py-4 text-[1.0625rem] leading-relaxed text-ink-muted first:pt-0 last:border-b-0 last:pb-0"
                          >
                            <span aria-hidden className="mt-3 h-px w-4 shrink-0 bg-night/40" />
                            {item}
                          </li>
                        ))}
                      </ul>
                    ) : null}
                    {part.text ? <p className="t-lede max-w-[54ch] text-night">{part.text}</p> : null}
                    {part.note ? <p className="mt-5 max-w-[60ch] text-[0.9375rem] text-ink-muted">{part.note}</p> : null}
                  </div>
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
                  <SectionMark index="05" label="Z nabídky" />
                  <h2 className="t-h2 mt-8 max-w-[20ch] text-night" data-reveal>
                    Projekty vhodné pro cestu {path.name.toLowerCase()}
                  </h2>
                </div>
                <Link href="/nabidka" className="link-draw text-[0.9375rem] font-medium text-night">
                  Zobrazit celou nabídku →
                </Link>
              </div>
              <div className="mt-14 grid gap-x-8 gap-y-14 md:grid-cols-2 xl:grid-cols-3">
                {related.map((project) => (
                  <ProjectCard key={project.slug} project={project} compact />
                ))}
              </div>
            </div>
          </section>
        ) : null}

        <Faq items={PATH_FAQ[path.key]} title="Časté otázky" />

        <section className="on-night bg-night text-white">
          <div className="shell flex flex-col items-start gap-10 py-24 md:py-32 lg:flex-row lg:items-end lg:justify-between">
            <h2 className="t-display max-w-[14ch] text-white" data-reveal>
              Spočítejte si, kolik by vám byt vynášel.
            </h2>
            <Button href="/test" className="shrink-0">
              Spustit propočet
            </Button>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
