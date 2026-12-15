"use client";

import Image from "@/components/ui/Photo";
import { useFlow } from "@/components/flow/TestStateProvider";
import { FINANCING_INTEREST_OPTIONS, SERVICES, type ServiceKey } from "@/config/catalog";
import { FINANCING_100 } from "@/config/model";
import { SourceBadge } from "@/components/ui/primitives";
import { Icon, type IconName } from "@/components/ui/Icon";
import { projectBySlug } from "@/lib/offer";
import { formatCzk } from "@/lib/format";
import { track } from "@/lib/analytics";

const SERVICE_STYLE: Record<ServiceKey, { icon: IconName; tint: string }> = {
  sprava: { icon: "key", tint: "bg-tint-sun" },
  vybaveni: { icon: "paint", tint: "bg-tint-peach" },
  financovani: { icon: "bank", tint: "bg-tint-lavender" },
};

/**
 * "Váš výběr" — brief kap. 8. Appears once a project is chosen, lists only
 * the services the team actually provides for that project, and nothing
 * is pre-ticked. With "Chci zajistit financování" the client may say which
 * variant interests them, and the "až do 100 %" text appears (kap. 9.4).
 */
export function SelectionPanel() {
  const flow = useFlow();
  const project = flow.selection.projectSlug ? projectBySlug(flow.selection.projectSlug) : null;

  if (!project) {
    return (
      <section className="rounded-panel bg-lavender p-6 sm:p-9">
        <p className="pill-tag bg-pure text-night">Váš výběr</p>
        <h2 className="t-h3 mt-5 max-w-[20ch] text-night">
          {flow.selection.noPreference ? "Projdeme nabídku společně." : "Zatím jste nevybrali projekt."}
        </h2>
        <p className="mt-3 max-w-[48ch] text-[1rem] leading-relaxed text-ink-muted">
          {flow.selection.noPreference
            ? "Nevybíráte konkrétní projekt — ozveme se vám a projdeme nabídku společně."
            : "Vyberte projekt tlačítkem „Chci tento projekt“ a zaškrtněte služby, které vás zajímají. Nebo nám napište i bez výběru."}
        </p>
      </section>
    );
  }


  return (
    <section className="rounded-panel bg-lavender p-5 sm:p-8">
      <p className="pill-tag bg-pure text-night">Váš výběr</p>

      <div className="mt-5 flex gap-4 rounded-card bg-pure p-3">
        <div className="relative h-24 w-28 shrink-0 overflow-hidden rounded-chip bg-peach sm:w-36">
          <Image src={project.photo} alt="" fill sizes="144px" className="object-cover" />
        </div>
        <div className="min-w-0 py-1">
          <SourceBadge source={project.source} />
          <p className="mt-2 text-[1.25rem] font-extrabold leading-tight tracking-[-0.02em] text-night">{project.name}</p>
          <p className="nums mt-1 text-[0.875rem] text-ink-muted">
            {project.location} · {formatCzk(project.price)}
          </p>
        </div>
      </div>

      <fieldset className="mt-7">
        <legend className="text-[1.125rem] font-extrabold text-night">Doplňkové služby</legend>
        <p className="mt-1 text-[0.875rem] text-ink-muted">Zaškrtněte, co vás zajímá. Nic není předvybrané.</p>
        <ul className="mt-4 flex flex-col gap-2">
          {project.services.map((key: ServiceKey) => {
            const service = SERVICES[key];
            const style = SERVICE_STYLE[key];
            const checked = flow.selection.services.includes(key);
            return (
              <li key={key}>
                <label
                  className={`group flex cursor-pointer items-center gap-4 rounded-card bg-pure p-4 ring-2 transition-[box-shadow] duration-300 has-[:focus-visible]:outline has-[:focus-visible]:outline-3 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-plum ${
                    checked ? "ring-night" : "ring-transparent hover:shadow-[0_10px_24px_-16px_rgba(29,27,54,0.45)]"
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
                  <span aria-hidden className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-night ${style.tint}`}>
                    <Icon name={style.icon} size={20} />
                  </span>
                  <span className="flex-1">
                    <span className="block text-[1rem] font-bold text-night">{service.label}</span>
                    <span className="mt-0.5 block text-[0.875rem] leading-snug text-ink-muted">{service.text}</span>
                  </span>
                  <span
                    aria-hidden
                    className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-chip border-2 transition-colors duration-300 ${
                      checked ? "border-night bg-night text-white" : "border-night/20 group-hover:border-night"
                    }`}
                  >
                    {checked ? (
                      <svg width="13" height="13" viewBox="0 0 12 12" fill="none">
                        <path d="M2.5 6.5l2.2 2.2L9.5 3.8" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" />
                      </svg>
                    ) : null}
                  </span>
                </label>

                {key === "financovani" && checked ? (
                  <div className="mt-2 rounded-card bg-pure/70 p-4">
                    <p id="financing-interest" className="text-[0.875rem] font-bold text-night">
                      Která varianta vás zajímá?
                    </p>
                    <div className="mt-2.5 flex flex-wrap gap-2" role="radiogroup" aria-labelledby="financing-interest">
                      {FINANCING_INTEREST_OPTIONS.map((option) => {
                        const active = flow.selection.financingInterest === option.value;
                        return (
                          <button
                            key={option.value}
                            type="button"
                            role="radio"
                            aria-checked={active}
                            onClick={() => flow.setFinancingInterest(active ? null : option.value)}
                            className={`min-h-[44px] rounded-pill px-4 text-[0.875rem] font-bold transition-colors ${
                              active ? "bg-night text-white" : "bg-pure text-night ring-1 ring-line hover:ring-night/40"
                            }`}
                          >
                            {option.label}
                          </button>
                        );
                      })}
                    </div>
                    <p className="mt-3 text-[0.8125rem] leading-relaxed text-ink-muted">
                      <strong className="font-bold text-night">{FINANCING_100.headline}</strong> {FINANCING_100.text}
                    </p>
                  </div>
                ) : null}
              </li>
            );
          })}
        </ul>
      </fieldset>


      <button
        type="button"
        onClick={() => flow.chooseProject(null)}
        className="mt-4 min-h-[44px] text-[0.875rem] font-bold text-ink-muted hover:text-night"
      >
        <span className="link-draw">Zrušit výběr projektu</span>
      </button>
    </section>
  );
}
