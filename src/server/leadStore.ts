import { randomBytes, createHash } from "node:crypto";
import type { Answers } from "@/lib/routing";
import type { Selection, Campaign } from "@/components/flow/TestStateProvider";
import type { PathKey } from "@/config/paths";

/**
 * Lead storage and personal-offer tokens — brief kap. 3 and kap. 10.
 *
 * ⚠ IN-MEMORY implementation. It satisfies the behaviour the brief
 * describes (random token carrying no data, 90-day validity, no
 * duplicates from a double click) but it does not survive a restart and
 * does not work across more than one server instance.
 *
 * Swap `store` for a database or KV table before launch — the exported
 * functions are the whole contract, nothing else in the app touches it.
 */

export const TOKEN_TTL_DAYS = 90;

export type LeadContact = {
  name: string;
  phone: string;
  email: string;
  consent: boolean;
  marketing: boolean;
};

export type LeadRecord = {
  token: string;
  createdAt: string;
  expiresAt: string;
  contact: LeadContact;
  answers: Answers;
  selection: Selection;
  campaign: Campaign;
  routing: { main: PathKey; alternative: PathKey | null; priority: string } | null;
  crmStatus: "queued" | "delivered" | "failed";
};

/**
 * Held on globalThis, not in module scope: Next bundles route handlers and
 * server components separately, so a plain module-level Map gives the API
 * route and the page that reads the token two different stores, and the
 * personal link never resolves. The same pin also survives dev HMR.
 */
const globalStore = globalThis as unknown as {
  __vynosiumLeads?: Map<string, LeadRecord>;
  __vynosiumFingerprints?: Map<string, { token: string; at: number }>;
};

const store = (globalStore.__vynosiumLeads ??= new Map<string, LeadRecord>());
/** Maps a payload fingerprint to a token, so a double click reuses the lead. */
const fingerprints = (globalStore.__vynosiumFingerprints ??= new Map<
  string,
  { token: string; at: number }
>());
const DEDUPE_WINDOW_MS = 10 * 60 * 1000;

/** Random, meaningless, URL-safe (kap. 3: "Token je náhodný a nic nevypovídá"). */
export function createToken(): string {
  return randomBytes(18).toString("base64url");
}

export function fingerprint(input: {
  contact: LeadContact;
  selection: Selection;
  answers: Answers;
}): string {
  return createHash("sha256")
    .update(
      JSON.stringify({
        email: input.contact.email.trim().toLowerCase(),
        phone: input.contact.phone.replace(/\D/g, ""),
        project: input.selection.projectSlug,
        services: [...input.selection.services].sort(),
        answers: input.answers,
      })
    )
    .digest("hex");
}

export function findRecentDuplicate(hash: string): string | null {
  const hit = fingerprints.get(hash);
  if (!hit) return null;
  if (Date.now() - hit.at > DEDUPE_WINDOW_MS) {
    fingerprints.delete(hash);
    return null;
  }
  return hit.token;
}

export function saveLead(
  input: Omit<LeadRecord, "token" | "createdAt" | "expiresAt" | "crmStatus">,
  hash: string
): LeadRecord {
  const token = createToken();
  const now = new Date();
  const expires = new Date(now.getTime() + TOKEN_TTL_DAYS * 24 * 60 * 60 * 1000);

  const record: LeadRecord = {
    ...input,
    token,
    createdAt: now.toISOString(),
    expiresAt: expires.toISOString(),
    crmStatus: "queued",
  };

  store.set(token, record);
  fingerprints.set(hash, { token, at: Date.now() });
  return record;
}

export function getLead(token: string): LeadRecord | null {
  const record = store.get(token);
  if (!record) return null;
  if (new Date(record.expiresAt).getTime() < Date.now()) {
    store.delete(token);
    return null;
  }
  return record;
}

export function markCrmStatus(token: string, status: LeadRecord["crmStatus"]) {
  const record = store.get(token);
  if (record) store.set(token, { ...record, crmStatus: status });
}
