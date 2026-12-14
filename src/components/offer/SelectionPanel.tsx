"use client";

import Image from "@/components/ui/Photo";
import { useFlow } from "@/components/flow/TestStateProvider";
import { SERVICES, type ServiceKey } from "@/config/catalog";
import { SourceBadge } from "@/components/ui/primitives";
import { projectBySlug } from "@/lib/offer";
import { formatCzk } from "@/lib/format";
import { track } from "@/lib/analytics";

/**
 * "Váš výběr" — brief kap. 8. Appears once a project is chosen, lists only
 * the services that team actually provides for that project, and nothing
 * is pre-ticked.
 */
export function SelectionPanel() {
  const flow = useFlow();
  const project = flow.selection.projectSlug ? projectBySlug(flow.selection.projectSlug) : null;

  if (!project) {
    return (
      <section className="rounded-panel bg-lavender p-6 sm:p-8">
        <h2 className="t-h3 text-night">Váš výběr</h2>
        <p className="mt-3 max-w-[48ch] text-[0.9375rem] leading-relaxed text-ink-muted">
          {flow.selection.noPreference
            ? "Nevybíráte konkrétní projekt — ozveme se vám a projdeme nabídku společně."
            : "Vyberte projekt tlačítkem „Chci tento projekt“ a zaškrtněte služby, které vás zajímají. Nebo nám napište i bez výběru."}
        </p>
      </section>
    );
  }

  return (
    <section className="rounded-panel bg-lavender p-6 sm:p-8">
      <h2 className="t-h3 text-night">Váš výběr</h2>

      <div className="mt-5 flex gap-4 rounded-card bg-white p-4">
        <div className="relative h-20 w-24 shrink-0 overflow-hidden rounded-chip bg-peach">
          <Image
            src={project.photo}
            alt=""
            fill
            sizes="96px"
            className="object-cover"
          />
        </div>
        <div className="min-w-0">
          <SourceBadge source={project.source} />
          <p className="mt-2 text-[1rem] font-bold leading-snug text-night">{project.name}</p>
          <p className="text-[0.875rem] text-ink-muted">
            {project.location} · {formatCzk(project.price)}
          </p>
        </div>
      </div>

      <fieldset className="mt-6">
        <legend className="text-[1rem] font-bold text-night">Doplňkové služby</legend>
        <p className="mt-1 text-[0.875rem] text-ink-muted">
          Zaškrtněte, co vás zajímá. Nic není předvybrané.
        </p>
        <ul className="mt-4 flex flex-col gap-3">
          {project.services.map((key: ServiceKey) => {
            const service = SERVICES[key];
            const checked = flow.selection.services.includes(key);
            return (
              <li key={key}>
                <label
                  className={`flex cursor-pointer items-start gap-3 rounded-card bg-white p-4 outline outline-[2.5px] transition-colors ${
                    checked ? "outline-night" : "outline-transparent hover:outline-night/20"
                  }`}
                >
                  <input
                    type="checkbox"
                    checked={checked}
                    onChange={() => {
                      flow.toggleService(key);
                      track("service_toggle", { service: key, selected: !checked });
                    }}
                    className="mt-0.5 h-6 w-6 shrink-0 cursor-pointer accent-[var(--night)]"
                  />
                  <span>
                    <span className="block text-[0.9375rem] font-bold text-night">
                      {service.label}
                    </span>
                    <span className="mt-0.5 block text-[0.875rem] leading-snug text-ink-muted">
                      {service.text}
                    </span>
                  </span>
                </label>
              </li>
            );
          })}
        </ul>
      </fieldset>

      <button
        type="button"
        onClick={() => flow.chooseProject(null)}
        className="mt-5 min-h-[44px] text-[0.875rem] font-bold text-night underline underline-offset-4 hover:text-coral-deep"
      >
        Zrušit výběr projektu
      </button>
    </section>
  );
}
