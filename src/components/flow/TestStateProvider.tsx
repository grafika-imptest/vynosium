"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import type { ServiceKey } from "@/config/catalog";
import { EMPTY_ANSWERS, type Answers } from "@/lib/routing";

/**
 * The whole visitor journey lives here: answers, the chosen project and
 * services, plus the campaign parameters.
 *
 * Two rules from the brief shape this:
 *  - kap. 3: nothing personal and no answers may appear in the URL, so the
 *    state travels in sessionStorage, not in query parameters.
 *  - kap. 14: "Zpět a návrat zachovávají odpovědi" — leaving for a project
 *    detail and coming back has to restore the same result.
 */

export type Campaign = {
  utmSource: string | null;
  utmMedium: string | null;
  utmCampaign: string | null;
  utmContent: string | null;
  utmTerm: string | null;
  /** Creative id, used to pick the hero variant (kap. 12). */
  creative: string | null;
};

export type Selection = {
  projectSlug: string | null;
  services: ServiceKey[];
  /** "Nechci vybírat, ozvěte se mi" (kap. 7.2). */
  noPreference: boolean;
  /** kap. 8 — with "Chci zajistit financování" the client may say which variant interests them. */
  financingInterest: FinancingInterest | null;
};

export type FinancingInterest = "ltv70" | "ltv80" | "full" | "unsure";

type FlowState = {
  answers: Answers;
  step: number;
  selection: Selection;
  campaign: Campaign;
  /** True once the test has been completed at least once. */
  completed: boolean;
};

const EMPTY_CAMPAIGN: Campaign = {
  utmSource: null,
  utmMedium: null,
  utmCampaign: null,
  utmContent: null,
  utmTerm: null,
  creative: null,
};

const INITIAL: FlowState = {
  answers: EMPTY_ANSWERS,
  step: 1,
  selection: { projectSlug: null, services: [], noPreference: false, financingInterest: null },
  campaign: EMPTY_CAMPAIGN,
  completed: false,
};

const STORAGE_KEY = "vynosium.flow.v1";

type FlowContextValue = FlowState & {
  /** True once sessionStorage has been read, so the UI can avoid a flash. */
  hydrated: boolean;
  setAnswer: <K extends keyof Answers>(key: K, value: Answers[K]) => void;
  setStep: (step: number) => void;
  next: () => void;
  back: () => void;
  markCompleted: () => void;
  chooseProject: (slug: string | null) => void;
  toggleService: (service: ServiceKey) => void;
  setNoPreference: (value: boolean) => void;
  setFinancingInterest: (value: FinancingInterest | null) => void;
  reset: () => void;
};

const FlowContext = createContext<FlowContextValue | null>(null);

export function useFlow() {
  const ctx = useContext(FlowContext);
  if (!ctx) throw new Error("useFlow must be used inside TestStateProvider");
  return ctx;
}

function readStored(): Partial<FlowState> | null {
  try {
    const raw = window.sessionStorage.getItem(STORAGE_KEY);
    return raw ? (JSON.parse(raw) as Partial<FlowState>) : null;
  } catch {
    return null;
  }
}

export function TestStateProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<FlowState>(INITIAL);
  const [hydrated, setHydrated] = useState(false);
  const hydratedRef = useRef(false);

  // Restore, then capture campaign parameters from the landing URL.
  useEffect(() => {
    if (hydratedRef.current) return;
    hydratedRef.current = true;

    const stored = readStored();
    const params = new URLSearchParams(window.location.search);
    const fromUrl: Campaign = {
      utmSource: params.get("utm_source"),
      utmMedium: params.get("utm_medium"),
      utmCampaign: params.get("utm_campaign"),
      utmContent: params.get("utm_content"),
      utmTerm: params.get("utm_term"),
      creative: params.get("kreativa") ?? params.get("creative"),
    };
    const hasUrlCampaign = Object.values(fromUrl).some((v) => v !== null);

    setState((prev) => ({
      ...prev,
      ...stored,
      answers: { ...EMPTY_ANSWERS, ...(stored?.answers ?? {}) },
      selection: { ...INITIAL.selection, ...(stored?.selection ?? {}) },
      // A fresh campaign click wins; otherwise keep what the session knows.
      campaign: hasUrlCampaign ? fromUrl : { ...EMPTY_CAMPAIGN, ...(stored?.campaign ?? {}) },
    }));
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      window.sessionStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Private mode or a full quota: the journey still works in-memory.
    }
  }, [state, hydrated]);

  const setAnswer = useCallback<FlowContextValue["setAnswer"]>((key, value) => {
    setState((prev) => ({ ...prev, answers: { ...prev.answers, [key]: value } }));
  }, []);

  const setStep = useCallback((step: number) => {
    setState((prev) => ({ ...prev, step: Math.max(1, Math.min(5, step)) }));
  }, []);

  const next = useCallback(() => {
    setState((prev) => ({ ...prev, step: Math.min(5, prev.step + 1) }));
  }, []);

  const back = useCallback(() => {
    setState((prev) => ({ ...prev, step: Math.max(1, prev.step - 1) }));
  }, []);

  const markCompleted = useCallback(() => {
    setState((prev) => ({ ...prev, completed: true }));
  }, []);

  const chooseProject = useCallback((slug: string | null) => {
    setState((prev) => ({
      ...prev,
      selection: { ...prev.selection, projectSlug: slug, noPreference: false },
    }));
  }, []);

  const toggleService = useCallback((service: ServiceKey) => {
    setState((prev) => {
      const has = prev.selection.services.includes(service);
      return {
        ...prev,
        selection: {
          ...prev.selection,
          services: has
            ? prev.selection.services.filter((s) => s !== service)
            : [...prev.selection.services, service],
          financingInterest: has && service === "financovani" ? null : prev.selection.financingInterest,
        },
      };
    });
  }, []);

  const setNoPreference = useCallback((value: boolean) => {
    setState((prev) => ({
      ...prev,
      selection: {
        projectSlug: value ? null : prev.selection.projectSlug,
        services: value ? [] : prev.selection.services,
        noPreference: value,
        financingInterest: value ? null : prev.selection.financingInterest,
      },
    }));
  }, []);

  const setFinancingInterest = useCallback((value: FinancingInterest | null) => {
    setState((prev) => ({ ...prev, selection: { ...prev.selection, financingInterest: value } }));
  }, []);

  const reset = useCallback(() => {
    setState((prev) => ({ ...INITIAL, campaign: prev.campaign }));
  }, []);

  const value = useMemo<FlowContextValue>(
    () => ({
      ...state,
      hydrated,
      setAnswer,
      setStep,
      next,
      back,
      markCompleted,
      chooseProject,
      toggleService,
      setNoPreference,
      setFinancingInterest,
      reset,
    }),
    [
      state,
      hydrated,
      setAnswer,
      setStep,
      next,
      back,
      markCompleted,
      chooseProject,
      toggleService,
      setNoPreference,
      setFinancingInterest,
      reset,
    ]
  );

  return <FlowContext.Provider value={value}>{children}</FlowContext.Provider>;
}
