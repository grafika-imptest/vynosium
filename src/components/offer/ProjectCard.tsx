import Image from "@/components/ui/Photo";
import Link from "next/link";
import { AVAILABILITY_LABEL, type ProjectRecord } from "@/config/catalog";
import { SourceBadge, StatusPill } from "@/components/ui/primitives";
import { minOwnMoney } from "@/lib/offer";
import { formatCzk } from "@/lib/format";

/**
 * Offer entry — brief kap. 7.3. Version 4 drops the boxed card: a large
 * photograph, the name set like a listing in a property catalogue, and a
 * two-line ledger with the price and the own money needed at both LTV
 * variants — the number a visitor compares against what they typed in.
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

  return (
    <article className="group flex flex-col">
      <Link href={href} className="photo-zoom relative block aspect-[4/3] w-full overflow-hidden rounded-photo bg-peach" tabIndex={-1} aria-hidden>
        <Image
          src={project.photo}
          alt=""
          fill
          sizes="(max-width: 767px) 100vw, (max-width: 1279px) 50vw, 33vw"
          className="object-cover"
        />
        <span className="absolute left-3 top-3">
          <StatusPill
            tone={project.availability === "volny" ? "good" : project.availability === "posledni" ? "warn" : "muted"}
          >
            {AVAILABILITY_LABEL[project.availability]}
          </StatusPill>
        </span>
        {chosen ? (
          <span className="t-label absolute inset-x-0 bottom-0 bg-night py-2.5 text-center text-white">Vybráno</span>
        ) : null}
      </Link>

      <div className="flex flex-1 flex-col pt-5">
        <SourceBadge source={project.source} />
        <h3 className="mt-3 text-[1.5rem] font-medium leading-tight tracking-[-0.025em] text-night">
          <Link href={href} className="link-draw">
            {project.name}
          </Link>
        </h3>
        <p className="mt-1.5 text-[0.9375rem] text-ink-muted">
          {project.location}
          {project.flatType ? ` · ${project.flatType}` : ""}
          {project.areaM2 ? ` · ${project.areaM2} m²` : ""}
        </p>

        {!compact ? <p className="mt-3 text-[0.9375rem] leading-relaxed text-ink-muted">{project.summary}</p> : null}

        <dl className="mt-5 border-t border-line">
          <div className="flex items-baseline justify-between gap-4 border-b border-line py-3">
            <dt className="text-[0.875rem] text-ink-muted">Cena</dt>
            <dd className="nums text-[1.0625rem] font-semibold text-night">{formatCzk(project.price)}</dd>
          </div>
          <div className="flex items-baseline justify-between gap-4 border-b border-line py-3">
            <dt className="text-[0.875rem] text-ink-muted">Vlastní peníze od</dt>
            <dd className="text-right">
              <span className="nums block text-[1.0625rem] font-semibold text-night">{formatCzk(own80)}</span>
              <span className="nums block text-[0.75rem] text-ink-faint">při 80 % · {formatCzk(own70)} při 70 %</span>
            </dd>
          </div>
        </dl>

        <div className="mt-auto flex items-center justify-between gap-4 pt-5">
          {onChoose ? (
            <button
              type="button"
              onClick={() => onChoose(project.slug)}
              aria-pressed={chosen}
              className={`inline-flex min-h-[46px] items-center justify-center gap-2 rounded-pill px-5 text-[0.875rem] font-semibold transition-colors duration-300 ${
                chosen ? "bg-night text-white" : "bg-coral text-night hover:bg-coral-deep"
              }`}
            >
              {chosen ? (
                <>
                  <svg width="14" height="14" viewBox="0 0 12 12" fill="none" aria-hidden>
                    <path d="M2.5 6.5l2.2 2.2L9.5 3.8" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                  Vybráno
                </>
              ) : (
                "Chci tento projekt"
              )}
            </button>
          ) : null}
          <Link href={href} className="link-draw min-h-[44px] content-center text-[0.875rem] font-medium text-night">
            Zobrazit detail
          </Link>
        </div>
      </div>
    </article>
  );
}
