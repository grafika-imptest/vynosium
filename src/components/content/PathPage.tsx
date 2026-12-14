import Image from "@/components/ui/Photo";
import Link from "next/link";
import { PublicHeader } from "@/components/layout/PublicHeader";
import { Footer } from "@/components/layout/Footer";
import { ProjectCard } from "@/components/offer/ProjectCard";
import { Button, SectionHeading } from "@/components/ui/primitives";
import { Faq } from "@/components/content/Faq";
import { PATH_FAQ } from "@/config/faq";
import { PROJECTS } from "@/config/catalog";
import type { PathDefinition } from "@/config/paths";

/**
 * Shared template for the four path pages — brief kap. 11: what the path
 * means, what the client owns, what the team arranges, risks and exit,
 * FAQ, contact. Paths without a verified model say so instead of showing
 * a figure.
 */
export function PathPage({ path }: { path: PathDefinition }) {
  const related = PROJECTS.filter((p) => p.strategies.includes(path.key)).slice(0, 3);
  const accent =
    path.accent === "coral"
      ? "bg-coral"
      : path.accent === "sun"
        ? "bg-sun"
        : path.accent === "lavender"
          ? "bg-lavender"
          : "bg-night";
  const onDark = path.accent === "night";

  return (
    <>
      <PublicHeader />
      <main id="obsah">
        <section className={`${accent} ${onDark ? "on-night" : ""}`}>
          <div className="shell grid items-center gap-10 py-14 lg:grid-cols-2 lg:py-20">
            <div>
              <p className={`t-label ${onDark ? "text-white/60" : "text-night/60"}`}>
                Investiční cesta
              </p>
              <h1 className={`t-display mt-4 ${onDark ? "text-white" : "text-night"}`}>
                {path.name}
              </h1>
              <p
                className={`t-lede mt-5 max-w-[48ch] ${onDark ? "text-white/80" : "text-night/80"}`}
              >
                {path.intro}
              </p>
              <div className="mt-8 flex flex-wrap gap-3">
                <Button href="/test" variant={onDark ? "primary" : "night"}>
                  Spočítat si to
                </Button>
                <Button href="/nabidka" variant={onDark ? "outline" : "outline"}>
                  Prohlédnout nabídku
                </Button>
              </div>
            </div>
            <div className="relative aspect-[4/3] overflow-hidden rounded-panel">
              <Image
                src={path.photo}
                alt={`${path.name} — ilustrační fotografie`}
                fill
                priority
                sizes="(max-width: 1023px) 100vw, 46vw"
                className="object-cover"
              />
            </div>
          </div>
        </section>

        {!path.hasVerifiedModel ? (
          <section className="bg-white">
            <div className="shell pt-12">
              <p className="rounded-chip bg-tint-sun px-4 py-3 text-[0.9375rem] leading-relaxed text-night">
                U této cesty zatím neukazujeme modelový propočet. Výsledek příliš závisí na
                konkrétní nemovitosti, a vymyšlené číslo by vám k ničemu nebylo — spočítáme ho
                společně na skutečném bytě.
              </p>
            </div>
          </section>
        ) : null}

        <section className="bg-white">
          <div className="shell section-y grid gap-10 lg:grid-cols-3">
            <Column title="Co vlastníte" items={path.owns} />
            <Column title="Co zařídíme my" items={path.teamProvides} />
            <Column title="Rizika" items={path.risks} />
          </div>
        </section>

        <section className="bg-lavender">
          <div className="shell section-y">
            <SectionHeading title="Jak z investice vystoupíte" />
            <p className="t-lede mt-5 max-w-[62ch] text-ink-muted">{path.exit}</p>
            <p className="mt-4 max-w-[62ch] text-[0.9375rem] text-ink-muted">
              Příklad ukazuje: {path.exampleShows}
            </p>
          </div>
        </section>

        {related.length > 0 ? (
          <section className="bg-white">
            <div className="shell section-y">
              <SectionHeading
                eyebrow="Z nabídky"
                title={`Projekty vhodné pro cestu ${path.name.toLowerCase()}`}
              />
              <div className="mt-10 grid gap-5 md:grid-cols-2 xl:grid-cols-3">
                {related.map((project) => (
                  <ProjectCard key={project.slug} project={project} compact />
                ))}
              </div>
              <Link
                href="/nabidka"
                className="mt-8 inline-block text-[0.9375rem] font-bold text-night underline underline-offset-4"
              >
                Zobrazit celou nabídku
              </Link>
            </div>
          </section>
        ) : null}

        <Faq items={PATH_FAQ[path.key]} title="Časté otázky" />

        <section className="bg-night">
          <div className="shell flex flex-col items-start gap-6 py-16 md:flex-row md:items-center md:justify-between">
            <h2 className="t-h2 max-w-[22ch] text-white">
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

function Column({ title, items }: { title: string; items: string[] }) {
  return (
    <div>
      <h2 className="t-h3 text-night">{title}</h2>
      <ul className="mt-5 flex flex-col gap-3">
        {items.map((item) => (
          <li key={item} className="flex gap-3 text-[1rem] leading-relaxed text-ink-muted">
            <span aria-hidden className="mt-2.5 h-1.5 w-1.5 shrink-0 rounded-full bg-coral" />
            {item}
          </li>
        ))}
      </ul>
    </div>
  );
}
