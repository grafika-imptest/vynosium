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
      <div className="flex flex-wrap items-center gap-3">
        <h2 id="propocet" className="t-h3 text-night">
          Propočet pro {projectName}
        </h2>
        <span className="rounded-pill bg-tint-mint px-3 py-1.5 text-[0.75rem] font-bold text-night">
          Dostupná nabídka
        </span>
      </div>
      <div className="mt-6">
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
