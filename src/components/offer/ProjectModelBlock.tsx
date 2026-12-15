"use client";

import { useState } from "react";
import { ResultHeadline } from "@/components/result/ResultHeadline";
import { DEFAULT_LTV_KEY, type LtvKey } from "@/config/model";
import { projectModel } from "@/lib/model/showcase";

/**
 * The model run on a real listing rather than the illustrative flat, so
 * the label switches from "Ilustrační model" to the project's own
 * numbers (kap. 11: "Označení příkladu").
 */
export function ProjectModelBlock({
  price,
  rentMonthly,
  costsMonthly,
  projectName,
}: {
  price: number;
  rentMonthly: number;
  costsMonthly: number;
  projectName: string;
}) {
  const [ltvKey, setLtvKey] = useState<LtvKey>(DEFAULT_LTV_KEY);
  const model = projectModel({ price, rentMonthly, costsMonthly }, ltvKey);

  return (
    <section aria-labelledby="propocet">
      <p className="t-label inline-flex items-center gap-2 text-ink-faint before:h-1.5 before:w-1.5 before:rounded-full before:bg-positive before:content-['']">
        Dostupná nabídka
      </p>
      <h2 id="propocet" className="t-h2 mt-6 max-w-[20ch] text-night">
        Propočet pro {projectName}
      </h2>
      <div className="mt-12">
        <ResultHeadline
          model={model}
          ltvKey={ltvKey}
          onLtvChange={setLtvKey}
          isIllustrative={false}
          price={price}
        />
      </div>
    </section>
  );
}
