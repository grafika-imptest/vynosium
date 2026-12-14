import { MAX_PROJECTS_ON_RESULT, PROJECTS, type ProjectRecord } from "@/config/catalog";
import { MODEL_DEFAULTS } from "@/config/model";
import type { Answers, RoutingResult, OfferBounds } from "@/lib/routing";

/**
 * Offer selection — brief kap. 7.2.
 *
 * Minimum own money is derived from the price with the same rule the
 * model uses (down payment + 3 % acquisition costs), so a card can never
 * promise an entry the calculator then contradicts.
 */

export function minOwnMoney(price: number, ltv: number): number {
  return price * (1 - ltv) + price * MODEL_DEFAULTS.entryCostRate;
}

/** Cheapest way into a project: the highest LTV the visitor is open to. */
export function entryForAnswers(project: ProjectRecord, answers: Answers): number {
  if (answers.financing === "own") return project.price * (1 + MODEL_DEFAULTS.entryCostRate);
  const ltv = answers.financing === "max" ? 0.8 : answers.financing === "mortgage" ? 0.8 : 0.7;
  return minOwnMoney(project.price, ltv);
}

/** Bounds across the whole published offer, used by the routing rules. */
export function offerBounds(projects: ProjectRecord[] = PROJECTS): OfferBounds {
  const entries = projects.map((p) => minOwnMoney(p.price, 0.8)).sort((a, b) => a - b);
  if (entries.length === 0) return { minEntry: null, midEntry: null };
  return {
    minEntry: entries[0],
    midEntry: entries[Math.floor(entries.length / 2)],
  };
}

const AVAILABILITY_RANK: Record<ProjectRecord["availability"], number> = {
  volny: 0,
  posledni: 1,
  pripravujeme: 2,
  rezervovano: 3,
};

export type OfferSelection = {
  projects: ProjectRecord[];
  /** True when nothing matched and the "write to us" copy applies. */
  empty: boolean;
  /** Shown when the visitor's money reaches only part of the offer. */
  affordableCount: number;
  totalMatching: number;
};

export function selectProjects(
  answers: Answers,
  routing: RoutingResult,
  projects: ProjectRecord[] = PROJECTS
): OfferSelection {
  const wanted = new Set<string>([routing.main]);
  if (routing.alternative) wanted.add(routing.alternative);

  const matching = projects.filter((p) => p.strategies.some((s) => wanted.has(s)));

  const affordable = matching.filter((p) => {
    if (answers.capital === null) return true;
    return answers.capital >= entryForAnswers(p, answers);
  });

  const pool = affordable.length > 0 ? affordable : [];

  const ranked = [...pool].sort((a, b) => {
    const availability = AVAILABILITY_RANK[a.availability] - AVAILABILITY_RANK[b.availability];
    if (availability !== 0) return availability;
    // Closest to what the visitor can actually fund, cheapest first.
    return entryForAnswers(a, answers) - entryForAnswers(b, answers);
  });

  return {
    projects: ranked.slice(0, MAX_PROJECTS_ON_RESULT),
    empty: ranked.length === 0,
    affordableCount: affordable.length,
    totalMatching: matching.length,
  };
}

export function projectBySlug(slug: string): ProjectRecord | undefined {
  return PROJECTS.find((p) => p.slug === slug);
}
