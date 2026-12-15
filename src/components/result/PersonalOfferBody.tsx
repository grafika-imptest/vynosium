import Image from "@/components/ui/Photo";
import Link from "next/link";
import { Button, SourceBadge } from "@/components/ui/primitives";
import { ShowcaseTermSheet } from "@/components/result/ShowcaseTermSheet";
import { PATHS, type PathKey } from "@/config/paths";
import { SERVICES, CATALOG_IS_DEMO, CATALOG_DEMO_NOTICE, type ServiceKey } from "@/config/catalog";
import { projectBySlug } from "@/lib/offer";
import { formatCzk } from "@/lib/format";
import { describeAnswers, type Answers } from "@/lib/routing";

/**
 * Body of the personal offer — brief kap. 3 and kap. 10.5. Pure
 * presentation: the server build feeds it from the lead store, the static
 * preview from the visitor's own session.
 */
export function PersonalOfferBody({
  firstName,
  pathKey,
  answers,
  selection,
}: {
  firstName: string | null;
  pathKey: PathKey | null;
  answers: Answers;
  selection: { projectSlug: string | null; services: ServiceKey[] };
}) {
  const path = pathKey ? PATHS[pathKey] : null;
  const project = selection.projectSlug ? projectBySlug(selection.projectSlug) : null;

  return (
    <div className="shell flex flex-col gap-16 py-16 lg:gap-20 lg:py-24">
      <header>
        <span className="t-label inline-flex items-center gap-2.5 text-ink-faint before:h-1.5 before:w-1.5 before:rounded-full before:bg-positive before:content-['']">
          Vaše nabídka
        </span>
        <h1 className="t-display mt-7 max-w-[18ch] text-night">
          {firstName ? `${firstName}, tohle` : "Tohle"} jste si spočítali
        </h1>
        {path ? (
          <p className="t-lede mt-4 max-w-[56ch] text-ink-muted">
            Doporučená cesta: <strong className="font-semibold text-night">{path.name}</strong>.{" "}
            {path.summary}
          </p>
        ) : null}
      </header>

      {path?.hasVerifiedModel ? <ShowcaseTermSheet /> : null}

      <section>
        <h2 className="t-h3 text-night">Co jste si vybrali</h2>
        {project ? (
          <div className="mt-6 flex flex-col gap-6 border-y border-line py-6 sm:flex-row sm:items-center">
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

        {selection.services.length > 0 ? (
          <ul className="mt-4 flex flex-wrap gap-2">
            {selection.services.map((key) => (
              <li
                key={key}
                className="rounded-pill bg-peach px-4 py-2 text-[0.875rem] font-semibold text-night"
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
          {describeAnswers(answers).map((item) => (
            <div key={item.label} className="border-t border-line pt-4">
              <dt className="t-label text-ink-faint">{item.label}</dt>
              <dd className="mt-1 text-[1rem] font-semibold text-night">{item.value}</dd>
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
        <Link href="/ochrana-udaju" className="underline decoration-line underline-offset-4 hover:decoration-night">
          Ochrana údajů
        </Link>
      </p>
    </div>
  );
}
