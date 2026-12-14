import Image from "@/components/ui/Photo";
import Link from "next/link";
import { AVAILABILITY_LABEL, type ProjectRecord } from "@/config/catalog";
import { SourceBadge, StatusPill } from "@/components/ui/primitives";
import { minOwnMoney } from "@/lib/offer";
import { formatCzk } from "@/lib/format";

/**
 * Offer card — brief kap. 7.3. Carries the source badge, the price and the
 * own money needed at both LTV variants, because that is the number a
 * visitor actually compares against the amount they typed into the test.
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

  return (
    <article
      className={`flex flex-col overflow-hidden rounded-panel bg-white ring-1 transition-shadow ${
        chosen ? "ring-[2.5px] ring-night" : "ring-line"
      }`}
    >
      <div className="relative aspect-[16/10] w-full bg-peach">
        <Image
          src={project.photo}
          alt={`${project.name} — ${project.location}`}
          fill
          sizes="(max-width: 767px) 100vw, (max-width: 1279px) 50vw, 33vw"
          className="object-cover"
        />
        <span className="absolute left-3 top-3">
          <SourceBadge source={project.source} />
        </span>
        <span className="absolute right-3 top-3">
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
        </span>
      </div>

      <div className="flex flex-1 flex-col p-6">
        <h3 className="t-h4 text-night">{project.name}</h3>
        <p className="mt-1 text-[0.9375rem] text-ink-muted">
          {project.location}
          {project.flatType ? ` · ${project.flatType}` : ""}
          {project.areaM2 ? ` · ${project.areaM2} m²` : ""}
        </p>

        {!compact ? (
          <p className="mt-3 text-[0.9375rem] leading-relaxed text-ink-muted">{project.summary}</p>
        ) : null}

        <dl className="mt-5 grid grid-cols-2 gap-x-4 gap-y-3 border-t border-line pt-5">
          <div>
            <dt className="t-label text-ink-faint">Cena</dt>
            <dd className="mt-1 text-[1.0625rem] font-extrabold tabular-nums text-night">
              {formatCzk(project.price)}
            </dd>
          </div>
          <div>
            <dt className="t-label text-ink-faint">Vlastní peníze</dt>
            <dd className="mt-1 text-[1.0625rem] font-extrabold tabular-nums text-night">
              {formatCzk(own80)}
            </dd>
            <dd className="text-[0.75rem] text-ink-faint">
              při 80 % · {formatCzk(own70)} při 70 %
            </dd>
          </div>
        </dl>

        <div className="mt-6 flex flex-wrap gap-3 pt-0">
          {onChoose ? (
            <button
              type="button"
              onClick={() => onChoose(project.slug)}
              aria-pressed={chosen}
              className={`inline-flex min-h-[48px] flex-1 items-center justify-center rounded-pill px-5 text-[0.9375rem] font-bold transition-colors ${
                chosen ? "bg-night text-white" : "bg-coral text-night hover:bg-coral-deep"
              }`}
            >
              {chosen ? "Vybráno" : "Chci tento projekt"}
            </button>
          ) : null}
          <Link
            href={`/nabidka/${project.slug}`}
            className="inline-flex min-h-[48px] items-center justify-center rounded-pill border-2 border-night px-5 text-[0.9375rem] font-bold text-night transition-colors hover:bg-night hover:text-white"
          >
            Zobrazit detail
          </Link>
        </div>
      </div>
    </article>
  );
}
