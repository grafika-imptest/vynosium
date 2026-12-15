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
      <section className="border-t border-night pt-8">
        <p className="t-label text-ink-faint">Váš výběr</p>
        <h2 className="t-h3 mt-5 max-w-[20ch] text-night">
          {flow.selection.noPreference ? "Projdeme nabídku společně." : "Zatím jste nevybrali projekt."}
        </h2>
        <p className="mt-4 max-w-[48ch] text-[1rem] leading-relaxed text-ink-muted">
          {flow.selection.noPreference
            ? "Nevybíráte konkrétní projekt — ozveme se vám a projdeme nabídku společně."
            : "Vyberte projekt tlačítkem „Chci tento projekt“ a zaškrtněte služby, které vás zajímají. Nebo nám napište i bez výběru."}
        </p>
      </section>
    );
  }

  return (
    <section className="border-t border-night pt-8">
      <p className="t-label text-ink-faint">Váš výběr</p>

      <div className="mt-6 flex gap-5">
        <div className="relative h-24 w-32 shrink-0 overflow-hidden rounded-photo bg-peach">
          <Image src={project.photo} alt="" fill sizes="128px" className="object-cover" />
        </div>
        <div className="min-w-0">
          <SourceBadge source={project.source} />
          <p className="mt-2 text-[1.375rem] font-medium leading-tight tracking-[-0.02em] text-night">{project.name}</p>
          <p className="nums mt-1 text-[0.9375rem] text-ink-muted">
            {project.location} · {formatCzk(project.price)}
          </p>
        </div>
      </div>

      <fieldset className="mt-10">
        <legend className="text-[1.0625rem] font-semibold text-night">Doplňkové služby</legend>
        <p className="mt-1 text-[0.875rem] text-ink-muted">Zaškrtněte, co vás zajímá. Nic není předvybrané.</p>
        <ul className="mt-5 border-t border-line">
          {project.services.map((key: ServiceKey) => {
            const service = SERVICES[key];
            const checked = flow.selection.services.includes(key);
            return (
              <li key={key}>
                <label
                  className={`group flex cursor-pointer items-start gap-4 border-b border-line py-4 pl-3 pr-2 transition-colors duration-300 has-[:focus-visible]:outline has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-night ${
                    checked ? "bg-lavender" : "hover:bg-pure"
                  }`}
                >
                  <input
                    type="checkbox"
                    checked={checked}
                    onChange={() => {
                      flow.toggleService(key);
                      track("service_toggle", { service: key, selected: !checked });
                    }}
                    className="sr-only"
                  />
                  <span
                    aria-hidden
                    className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-[4px] border transition-colors duration-300 ${
                      checked ? "border-night bg-night text-white" : "border-ink-faint/60 group-hover:border-night"
                    }`}
                  >
                    {checked ? (
                      <svg width="11" height="11" viewBox="0 0 12 12" fill="none">
                        <path d="M2.5 6.5l2.2 2.2L9.5 3.8" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
                      </svg>
                    ) : null}
                  </span>
                  <span>
                    <span className="block text-[1rem] font-medium text-night">{service.label}</span>
                    <span className="mt-0.5 block text-[0.875rem] leading-snug text-ink-muted">{service.text}</span>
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
        className="mt-5 min-h-[44px] text-[0.875rem] font-medium text-ink-muted hover:text-night"
      >
        <span className="link-draw">Zrušit výběr projektu</span>
      </button>
    </section>
  );
}
