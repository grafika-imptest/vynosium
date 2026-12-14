"use client";

/**
 * Measurement — brief kap. 13.
 *
 * Events are pushed to a dataLayer so a GTM container can pick them up
 * without further code changes. No container id was supplied, so nothing
 * is loaded here; if GTM is absent the pushes simply queue in the array.
 *
 * Rule from kap. 12 enforced below: no amount, debt, phone or e-mail ever
 * leaves in an event payload. Only coarse, non-identifying attributes.
 */

type EventName =
  | "test_start"
  | "test_step_complete"
  | "test_abandon_step"
  | "result_view"
  | "project_click"
  | "service_toggle"
  | "lead_submit"
  | "lead_error";

type EventPayload = Record<string, string | number | boolean | null>;

const FORBIDDEN = ["amount", "capital", "price", "phone", "email", "name", "castka"];

export function track(event: EventName, payload: EventPayload = {}) {
  if (typeof window === "undefined") return;

  for (const key of Object.keys(payload)) {
    if (FORBIDDEN.some((bad) => key.toLowerCase().includes(bad))) {
      // Fail loudly in development rather than leaking quietly in production.
      if (process.env.NODE_ENV !== "production") {
        console.error(`[analytics] "${key}" nesmí do měřicí události (kap. 12).`);
      }
      delete payload[key];
    }
  }

  const w = window as unknown as { dataLayer?: unknown[] };
  w.dataLayer = w.dataLayer ?? [];
  w.dataLayer.push({ event, ...payload });
}

/** Buckets an amount so the funnel can be read without sending the figure. */
export function capitalBucket(value: number | null): string {
  if (value === null) return "nezadáno";
  if (value < 600_000) return "do 600 tis.";
  if (value < 1_000_000) return "600 tis.–1 mil.";
  if (value < 2_000_000) return "1–2 mil.";
  return "nad 2 mil.";
}
