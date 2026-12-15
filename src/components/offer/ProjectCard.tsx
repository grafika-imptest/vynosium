import Image from "@/components/ui/Photo";
import Link from "next/link";
import { AVAILABILITY_LABEL, SERVICES, type ProjectRecord } from "@/config/catalog";
import { SourceBadge, StatusPill } from "@/components/ui/primitives";
import { minOwnMoney } from "@/lib/offer";
import { formatCzk, formatMillions } from "@/lib/format";

/**
 * Offer entry — brief kap. 7.3, version 5. The real photograph carries the
 * card; source and availability sit on it as pills, so the group is
 * identified before anything else is read. Below: name, location facts,
 * and the two numbers a visitor compares against what they typed in —
 * price, and own money needed at 80 % / 70 % LTV.
 */
export function ProjectCard({
  project,
  onChoose,
  chosen = false,
  compact = false,
}: {
  project: ProjectRecord;
  onChoose?: (slug: string) => void;
  chosen?: boolean;
  compact?: boolean;
}) {
  const own70 = minOwnMoney(project.price, 0.7);
  const own80 = minOwnMoney(project.price, 0.8);
  const href = `/nabidka/${project.slug}`;
  const facts = [project.flatType, project.areaM2 ? `${project.areaM2} m²` : null, project.offerType].filter(Boolean) as string[];

  return (
    <article
      className={`group flex flex-col overflow-hidden rounded-panel bg-pure ring-2 transition-[box-shadow,transform] duration-500 ${
        chosen ? "ring-night" : "ring-line hover:-translate-y-1 hover:shadow-[var(--shadow-card)]"
      }`}
    >
      <Link href={href} className="photo-zoom relative block aspect-[4/3] w-full overflow-hidden bg-peach" tabIndex={-1} aria-hidden>
        <Image
          src={project.photo}
          alt=""
          fill
          sizes="(max-width: 767px) 100vw, (max-width: 1279px) 50vw, 33vw"
          className="object-cover"
        />
        <span className="absolute inset-x-3 top-3 flex flex-wrap items-start justify-between gap-2">
          <SourceBadge source={project.source} tone="dark" />
          <StatusPill
            tone={project.availability === "volny" ? "good" : project.availability === "posledni" ? "warn" : "muted"}
          >
            {AVAILABILITY_LABEL[project.availability]}
          </StatusPill>
        </span>
        <span className="nums absolute bottom-3 left-3 rounded-pill bg-night px-4 py-2 text-[1rem] font-extrabold tracking-[-0.01em] text-white">
          {formatMillions(project.price)}
        </span>
        {chosen ? (
          <span className="pill-tag absolute bottom-3 right-3 bg-sun text-night">✓ Vybráno</span>
        ) : null}
      </Link>

      <div className="flex flex-1 flex-col p-5 sm:p-6">
        <p className="text-[0.875rem] font-bold text-ink-muted">{project.location}</p>
        <h3 className="mt-1 text-[1.375rem] font-extrabold leading-tight tracking-[-0.02em] text-night">
          <Link href={href} className="link-draw">
            {project.name}
          </Link>
        </h3>
        {facts.length > 0 ? (
          <ul className="mt-3 flex flex-wrap gap-1.5">
            {facts.map((fact) => (
              <li key={fact} className="rounded-pill bg-lavender px-3 py-1 text-[0.8125rem] font-bold text-night">
                {fact}
              </li>
            ))}
          </ul>
        ) : null}

        {!compact ? <p className="mt-3 text-[0.9375rem] leading-relaxed text-ink-muted">{project.summary}</p> : null}

        <dl className="mt-5 grid grid-cols-2 gap-2">
          <div className="rounded-card bg-sun-tint px-4 py-3">
            <dt className="text-[0.75rem] font-bold text-ink-muted">Vlastní peníze od</dt>
            <dd className="nums mt-1 text-[1.125rem] font-extrabold tracking-[-0.02em] text-night">{formatCzk(own80)}</dd>
            <dd className="text-[0.75rem] text-ink-muted">při hypotéce 80 %</dd>
          </div>
          <div className="rounded-card bg-lavender px-4 py-3">
            <dt className="text-[0.75rem] font-bold text-ink-muted">S hypotékou 70 %</dt>
            <dd className="nums mt-1 text-[1.125rem] font-extrabold tracking-[-0.02em] text-night">{formatCzk(own70)}</dd>
            <dd className="text-[0.75rem] text-ink-muted">vlastních peněz</dd>
          </div>
        </dl>

        {!compact && project.services.length > 0 ? (
          <p className="mt-4 text-[0.8125rem] text-ink-muted">
            Zajistíme: {project.services.map((key) => SERVICES[key].short.toLowerCase()).join(", ")}
          </p>
        ) : null}

        <div className="mt-auto flex flex-wrap items-center justify-between gap-x-4 gap-y-2 pt-5">
          {onChoose ? (
            <button
              type="button"
              onClick={() => onChoose(project.slug)}
              aria-pressed={chosen}
              className={`inline-flex min-h-[48px] items-center justify-center gap-2 whitespace-nowrap rounded-pill px-4 text-[0.9375rem] font-bold transition-colors duration-300 ${
                chosen ? "bg-night text-white" : "bg-coral text-night hover:bg-coral-deep"
              }`}
            >
              {chosen ? (
                <>
                  <svg width="14" height="14" viewBox="0 0 12 12" fill="none" aria-hidden>
                    <path d="M2.5 6.5l2.2 2.2L9.5 3.8" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                  Vybráno
                </>
              ) : (
                "Chci tento projekt"
              )}
            </button>
          ) : null}
          <Link
            href={href}
            className="inline-flex min-h-[44px] items-center whitespace-nowrap px-1 text-[0.9375rem] font-bold text-night underline decoration-night/25 underline-offset-4 transition-colors hover:decoration-night"
          >
            Zobrazit detail
          </Link>
        </div>
      </div>
    </article>
  );
}
