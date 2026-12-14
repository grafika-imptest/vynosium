import Image from "@/components/ui/Photo";
import Link from "next/link";
import { notFound } from "next/navigation";
import { PublicHeader } from "@/components/layout/PublicHeader";
import { Footer } from "@/components/layout/Footer";
import { SourceBadge, StatusPill, Disclaimer } from "@/components/ui/primitives";
import { ChooseProjectButton } from "@/components/offer/ChooseProjectButton";
import { ProjectModelBlock } from "@/components/offer/ProjectModelBlock";
import {
  AVAILABILITY_LABEL,
  PROJECTS,
  SERVICES,
  CATALOG_IS_DEMO,
  CATALOG_DEMO_NOTICE,
} from "@/config/catalog";
import { PATHS } from "@/config/paths";
import { SOURCES } from "@/config/site";
import { minOwnMoney, projectBySlug } from "@/lib/offer";
import { formatCzk } from "@/lib/format";
import { pageMetadata } from "@/lib/seo";

export function generateStaticParams() {
  return PROJECTS.map((project) => ({ nazev: project.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ nazev: string }> }) {
  const { nazev } = await params;
  const project = projectBySlug(nazev);
  if (!project) return pageMetadata({ title: "Projekt nenalezen", description: "", path: "/nabidka" });
  return pageMetadata({
    title: project.name,
    description: project.summary,
    path: `/nabidka/${project.slug}`,
  });
}

export default async function ProjectDetailPage({
  params,
}: {
  params: Promise<{ nazev: string }>;
}) {
  const { nazev } = await params;
  const project = projectBySlug(nazev);
  if (!project) notFound();

  const own70 = minOwnMoney(project.price, 0.7);
  const own80 = minOwnMoney(project.price, 0.8);
  const validFrom = new Date(project.dataValidFrom).toLocaleDateString("cs-CZ");

  return (
    <>
      <PublicHeader />
      <main id="obsah">
        <div className="shell py-10 lg:py-14">
          <Link
            href="/nabidka"
            className="text-[0.9375rem] font-bold text-night underline underline-offset-4"
          >
            ← Zpět na nabídku
          </Link>

          <div className="mt-6 grid gap-8 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)] lg:gap-12">
            <div>
              <div className="relative aspect-[16/10] w-full overflow-hidden rounded-panel bg-peach">
                <Image
                  src={project.photo}
                  alt={`${project.name} — ${project.location}`}
                  fill
                  priority
                  sizes="(max-width: 1023px) 100vw, 55vw"
                  className="object-cover"
                />
              </div>
              {project.gallery.length > 0 ? (
                <div className="mt-3 grid grid-cols-2 gap-3">
                  {project.gallery.map((src, i) => (
                    <div
                      key={src}
                      className="relative aspect-[4/3] overflow-hidden rounded-photo bg-peach"
                    >
                      <Image
                        src={src}
                        alt={`${project.name} — fotografie ${i + 2}`}
                        fill
                        sizes="(max-width: 1023px) 50vw, 27vw"
                        className="object-cover"
                      />
                    </div>
                  ))}
                </div>
              ) : null}
            </div>

            <div>
              <div className="flex flex-wrap items-center gap-2">
                <SourceBadge source={project.source} />
                <StatusPill
                  tone={
                    project.availability === "volny"
                      ? "good"
                      : project.availability === "posledni"
                        ? "warn"
                        : "muted"
                  }
                >
                  {AVAILABILITY_LABEL[project.availability]}
                </StatusPill>
              </div>

              <h1 className="t-h2 mt-4 text-night">{project.name}</h1>
              <p className="mt-2 text-[1.0625rem] text-ink-muted">
                {project.location}
                {project.flatType ? ` · ${project.flatType}` : ""}
                {project.areaM2 ? ` · ${project.areaM2} m²` : ""}
              </p>
              <p className="mt-5 max-w-[56ch] text-[1rem] leading-relaxed text-ink-muted">
                {project.summary}
              </p>

              <dl className="mt-7 grid grid-cols-2 gap-4">
                <Figure label="Cena" value={formatCzk(project.price)} tone="sun" />
                <Figure
                  label="Vlastní peníze při 80 %"
                  value={formatCzk(own80)}
                  note={`${formatCzk(own70)} při 70 %`}
                  tone="lavender"
                />
              </dl>

              <ul className="mt-6 flex flex-col gap-2">
                {project.highlights.map((item) => (
                  <li key={item} className="flex gap-2 text-[0.9375rem] text-ink-muted">
                    <span aria-hidden className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-coral" />
                    {item}
                  </li>
                ))}
              </ul>

              <div className="mt-8">
                <ChooseProjectButton slug={project.slug} />
              </div>

              <p className="mt-4 text-[0.8125rem] text-ink-faint">
                Vhodné pro cestu:{" "}
                {project.strategies.map((key, i) => (
                  <span key={key}>
                    {i > 0 ? ", " : ""}
                    <Link href={`/${PATHS[key].slug}`} className="underline underline-offset-4">
                      {PATHS[key].name}
                    </Link>
                  </span>
                ))}
                . Platnost údajů od {validFrom}. Zdroj nabídky: {SOURCES[project.source].label}.
              </p>
            </div>
          </div>

          {/* kap. 7.3 — some offers must not show a model calculation. */}
          {project.showModelCalculation && project.rentMonthly && project.costsMonthly ? (
            <div className="mt-14">
              <ProjectModelBlock
                price={project.price}
                rentMonthly={project.rentMonthly}
                costsMonthly={project.costsMonthly}
                projectName={project.name}
              />
            </div>
          ) : (
            <div className="mt-14 rounded-panel bg-lavender p-7">
              <h2 className="t-h3 text-night">Propočet u tohoto projektu neukazujeme</h2>
              <p className="mt-3 max-w-[62ch] text-[1rem] leading-relaxed text-ink-muted">
                Ekonomika se u tohoto typu nabídky odvíjí od rozsahu rekonstrukce a od ceny
                dosažené při prodeji. Spočítáme ji s vámi na konkrétních číslech.
              </p>
            </div>
          )}

          <section className="mt-14">
            <h2 className="t-h3 text-night">Co u tohoto projektu zařídíme</h2>
            <ul className="mt-6 grid gap-4 sm:grid-cols-3">
              {project.services.map((key) => (
                <li key={key} className="rounded-card bg-white p-6 ring-1 ring-line">
                  <h3 className="t-h4 text-night">{SERVICES[key].short}</h3>
                  <p className="mt-2 text-[0.9375rem] leading-relaxed text-ink-muted">
                    {SERVICES[key].text.split(": ")[1]}
                  </p>
                </li>
              ))}
            </ul>
            <p className="mt-4 text-[0.8125rem] text-ink-faint">
              Zobrazujeme jen služby, které tým u tohoto projektu skutečně poskytuje.
            </p>
          </section>

          {CATALOG_IS_DEMO ? (
            <Disclaimer className="mt-10">{CATALOG_DEMO_NOTICE}</Disclaimer>
          ) : null}
        </div>
      </main>
      <Footer />
    </>
  );
}

function Figure({
  label,
  value,
  note,
  tone,
}: {
  label: string;
  value: string;
  note?: string;
  tone: "sun" | "lavender";
}) {
  return (
    <div className={`rounded-card p-5 ${tone === "sun" ? "bg-sun" : "bg-lavender"}`}>
      <dt className="t-label text-night/60">{label}</dt>
      <dd className="t-figure mt-1.5 text-night">{value}</dd>
      {note ? <dd className="mt-1 text-[0.8125rem] text-night/60">{note}</dd> : null}
    </div>
  );
}
