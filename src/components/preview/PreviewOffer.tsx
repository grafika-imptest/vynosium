"use client";

import { useEffect, useState } from "react";
import { useFlow } from "@/components/flow/TestStateProvider";
import { PersonalOfferBody } from "@/components/result/PersonalOfferBody";
import { Button } from "@/components/ui/primitives";
import { routeAnswers } from "@/lib/routing";
import { offerBounds } from "@/lib/offer";
import { readPreviewLead } from "@/lib/preview";

/**
 * Personal offer in the static preview. With no server there is no stored
 * lead behind a token, so the page shows what this browser tab answered.
 */
export function PreviewOffer() {
  const flow = useFlow();
  const [firstName, setFirstName] = useState<string | null>(null);

  useEffect(() => {
    setFirstName(readPreviewLead()?.firstName ?? null);
  }, []);

  if (!flow.hydrated) return <div className="shell py-24" aria-busy="true" />;

  const hasAnswers = flow.answers.goal !== null || flow.answers.capital !== null;
  if (!hasAnswers) {
    return (
      <div className="shell py-20">
        <h1 className="t-display max-w-[14ch] text-night">Nejdřív pět krátkých otázek</h1>
        <p className="t-lede mt-4 max-w-[52ch] text-ink-muted">
          V náhledu se osobní nabídka skládá z odpovědí v tomto okně prohlížeče.
        </p>
        <Button href="/test" className="mt-7">
          Spustit propočet
        </Button>
      </div>
    );
  }

  const routing = routeAnswers(flow.answers, offerBounds());
  return (
    <>
      <div className="shell pt-8">
        <p className="max-w-[72ch] border-l-2 border-sun-deep py-1 pl-4 text-[0.875rem] leading-relaxed text-ink-muted">
          Náhled osobního odkazu. V ostrém provozu klient dostane odkaz e-mailem a stránka obnoví jeho
          uložený výsledek a výběr.
        </p>
      </div>
      <PersonalOfferBody
        firstName={firstName}
        pathKey={routing.main}
        answers={flow.answers}
        selection={flow.selection}
      />
    </>
  );
}
