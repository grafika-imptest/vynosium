"use client";

import { useEffect, useState } from "react";
import { useFlow } from "@/components/flow/TestStateProvider";
import { ThankYouBody } from "@/components/result/ThankYouBody";
import { routeAnswers } from "@/lib/routing";
import { offerBounds } from "@/lib/offer";
import { PREVIEW_OFFER_TOKEN, readPreviewLead } from "@/lib/preview";

/** /dekujeme in the static preview: same page, data from this browser tab. */
export function PreviewThankYou() {
  const flow = useFlow();
  const [firstName, setFirstName] = useState<string | null>(null);

  useEffect(() => {
    setFirstName(readPreviewLead()?.firstName ?? null);
  }, []);

  if (!flow.hydrated) return <div className="shell py-24" aria-busy="true" />;

  const hasAnswers = flow.answers.goal !== null || flow.answers.capital !== null;
  const routing = hasAnswers ? routeAnswers(flow.answers, offerBounds()) : null;

  return (
    <ThankYouBody
      firstName={firstName}
      pathKey={routing?.main ?? null}
      projectSlug={flow.selection.projectSlug}
      services={flow.selection.services}
      offerHref={hasAnswers ? `/vase-nabidka/${PREVIEW_OFFER_TOKEN}` : null}
      hasSummary={hasAnswers}
      previewNote
    />
  );
}
