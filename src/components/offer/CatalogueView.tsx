"use client";

import { useMemo, useState } from "react";
import { useFlow } from "@/components/flow/TestStateProvider";
import { ProjectCard } from "@/components/offer/ProjectCard";
import { Button } from "@/components/ui/primitives";
import {
  CATALOG_DEMO_NOTICE,
  CATALOG_IS_DEMO,
  PROJECTS,
  type ProjectRecord,
} from "@/config/catalog";
import { PATH_LIST, type PathKey } from "@/config/paths";
import { SOURCES, type SourceKey } from "@/config/site";
import { minOwnMoney } from "@/lib/offer";
import { formatCzk } from "@/lib/format";

/** Full catalogue with filters — brief kap. 3 (/nabidka) and kap. 7. */
export function CatalogueView() {
  const flow = useFlow();
  const [source, setSource] = useState<SourceKey | "all">("all");
  const [strategy, setStrategy] = useState<PathKey | "all">("all");
  const [maxOwn, setMaxOwn] = useState<number | "all">("all");

  const budgets = useMemo(() => {
    const entries = PROJECTS.map((p) => minOwnMoney(p.price, 0.8)).sort((a, b) => a - b);
    const unique = [500_000, 1_000_000, 1_500_000, 2_500_000].filter(
      (value) => value >= entries[0]
    );
    return unique;
  }, []);

  const filtered = useMemo(
    () =>
      PROJECTS.filter((project: ProjectRecord) => {
        if (source !== "all" && project.source !== source) return false;
        if (strategy !== "all" && !project.strategies.includes(strategy)) return false;
        if (maxOwn !== "all" && minOwnMoney(project.price, 0.8) > maxOwn) return false;
        return true;
      }),
    [source, strategy, maxOwn]
  );

  return (
    <div className="shell pb-28 pt-16 lg:pt-24">
      <header className="grid gap-8 lg:grid-cols-12 lg:items-end">
        <div className="lg:col-span-7">
          <p className="pill-tag bg-peach text-night">Nabídka Real Luxembourg a Český Fond Bydlení</p>
          <h1 className="t-hero mt-7 max-w-[12ch] text-night">Investiční byty</h1>
        </div>
        <p className="t-lede text-ink-muted lg:col-span-4 lg:col-start-9">
          Projekty skupin {SOURCES.rl.label} a {SOURCES.cfb.label}. U každého vidíte cenu i to,
          kolik potřebujete vlastních peněz.
        </p>
      </header>

      {CATALOG_IS_DEMO ? (
        <p className="mt-10 max-w-[80ch] rounded-card bg-sun-tint px-5 py-4 text-[0.875rem] leading-relaxed text-ink-muted">
          {CATALOG_DEMO_NOTICE}
        </p>
      ) : null}

      <div className="mt-8 flex flex-col gap-5 rounded-panel bg-lavender p-5 sm:p-7">
        <FilterRow label="Zdroj nabídky">
          <Chip active={source === "all"} onClick={() => setSource("all")}>
            Vše
          </Chip>
          {(Object.keys(SOURCES) as SourceKey[]).map((key) => (
            <Chip key={key} active={source === key} onClick={() => setSource(key)}>
              {SOURCES[key].label}
            </Chip>
          ))}
        </FilterRow>

        <FilterRow label="Investiční cesta">
          <Chip active={strategy === "all"} onClick={() => setStrategy("all")}>
            Vše
          </Chip>
          {PATH_LIST.map((path) => (
            <Chip key={path.key} active={strategy === path.key} onClick={() => setStrategy(path.key)}>
              {path.name}
            </Chip>
          ))}
        </FilterRow>

        <FilterRow label="Vlastní peníze do">
          <Chip active={maxOwn === "all"} onClick={() => setMaxOwn("all")}>
            Bez omezení
          </Chip>
          {budgets.map((value) => (
            <Chip key={value} active={maxOwn === value} onClick={() => setMaxOwn(value)}>
              {formatCzk(value)}
            </Chip>
          ))}
        </FilterRow>
      </div>

      <p className="nums mt-8 text-[0.875rem] text-ink-faint" aria-live="polite">
        {filtered.length === 0
          ? "Žádný projekt neodpovídá zvolenému filtru."
          : `Zobrazeno ${filtered.length} z ${PROJECTS.length} projektů.`}
      </p>

      {filtered.length === 0 ? (
        <div className="mt-8 rounded-panel bg-peach p-7 sm:p-10">
          <h2 className="t-h3 text-night">Pro vaše zadání teď nemáme vhodný projekt.</h2>
          <p className="mt-3 max-w-[56ch] text-[1rem] text-ink-muted">
            Napište nám a poradíme, co s tím. Nabídka se průběžně mění.
          </p>
          <Button href="/test" className="mt-6">
            Spustit propočet
          </Button>
        </div>
      ) : (
        <div className="mt-6 grid gap-5 md:grid-cols-2 xl:grid-cols-3">
          {filtered.map((project) => (
            <ProjectCard
              key={project.slug}
              project={project}
              chosen={flow.selection.projectSlug === project.slug}
              onChoose={(slug) => flow.chooseProject(slug)}
            />
          ))}
        </div>
      )}
    </div>
  );
}

function FilterRow({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div role="group" aria-label={label} className="flex flex-col gap-2.5 md:flex-row md:items-center md:gap-6">
      <span className="w-40 shrink-0 text-[0.875rem] font-bold text-night">{label}</span>
      <div className="flex flex-wrap gap-2">{children}</div>
    </div>
  );
}

function Chip({
  active,
  onClick,
  children,
}: {
  active: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={`nums min-h-[44px] rounded-pill px-4 text-[0.9375rem] font-bold transition-colors duration-300 ${
        active ? "bg-night text-white" : "bg-pure text-night hover:bg-sun"
      }`}
    >
      {children}
    </button>
  );
}
