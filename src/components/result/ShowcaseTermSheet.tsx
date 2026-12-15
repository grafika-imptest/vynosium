"use client";

import { useState } from "react";
import { ResultHeadline } from "@/components/result/ResultHeadline";
import { DEFAULT_LTV_KEY, MODEL_DEFAULTS, type LtvKey } from "@/config/model";
import { showcaseModel } from "@/lib/model/showcase";

/** The illustrative model as a term sheet, for pages rendered on the server. */
export function ShowcaseTermSheet() {
  const [ltvKey, setLtvKey] = useState<LtvKey>(DEFAULT_LTV_KEY);
  return (
    <ResultHeadline
      model={showcaseModel(ltvKey)}
      ltvKey={ltvKey}
      onLtvChange={setLtvKey}
      isIllustrative
      price={MODEL_DEFAULTS.price}
    />
  );
}
