"use client";

import { useRouter } from "next/navigation";
import { useFlow } from "@/components/flow/TestStateProvider";

/**
 * "Chci tento projekt" on a detail page. Stores the choice and sends the
 * visitor back to their result, which is where the services and the form
 * live (kap. 8) — and which still shows the same result they left
 * (kap. 3: "Návrat z detailu projektu obnoví stejný výsledek").
 */
export function ChooseProjectButton({ slug }: { slug: string }) {
  const router = useRouter();
  const flow = useFlow();
  const chosen = flow.selection.projectSlug === slug;
  const hasResult = flow.answers.goal !== null || flow.answers.capital !== null;

  return (
    <div className="flex flex-wrap gap-3">
      <button
        type="button"
        onClick={() => {
          flow.chooseProject(slug);
          router.push(hasResult ? "/vase-cesta" : "/test");
        }}
        className={`inline-flex min-h-[52px] items-center justify-center rounded-pill px-7 text-[1rem] font-semibold transition-colors ${
          chosen ? "bg-night text-white" : "bg-coral text-night hover:bg-coral-deep"
        }`}
      >
        {chosen ? "Vybráno — pokračovat" : "Chci tento projekt"}
      </button>
      {!hasResult ? (
        <span className="self-center text-[0.875rem] text-ink-muted">
          Nejdřív si projdete pět otázek, pak uvidíte propočet.
        </span>
      ) : null}
    </div>
  );
}
