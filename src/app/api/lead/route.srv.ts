import { NextResponse } from "next/server";
import {
  fingerprint,
  findRecentDuplicate,
  markCrmStatus,
  saveLead,
  type LeadContact,
} from "@/server/leadStore";
import { sendClientEmail, sendToCrm } from "@/server/handoff";
import { EMPTY_ANSWERS } from "@/lib/routing";

/**
 * Lead intake — brief kap. 10.3.
 *
 * Validates server-side (never trusting the browser), refuses to create a
 * second record for a repeated click, and reports success only once the
 * lead is stored for the CRM. A CRM outage leaves the record queued and
 * still counts as accepted, because the data is safely held.
 */

const PHONE_RE = /^(\+?\d{1,3}[\s.-]?)?(\d[\s.-]?){8,13}$/;
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export async function POST(request: Request) {
  let body: Record<string, unknown>;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Neplatný požadavek." }, { status: 400 });
  }

  // Honeypot: a filled trap is silently accepted and dropped.
  if (typeof body.trap === "string" && body.trap.trim() !== "") {
    return NextResponse.json({ ok: true });
  }

  const contact = body.contact as Partial<LeadContact> | undefined;
  const errors: string[] = [];
  const name = (contact?.name ?? "").toString().trim();
  const phone = (contact?.phone ?? "").toString().trim();
  const email = (contact?.email ?? "").toString().trim();

  if (!name) errors.push("jméno");
  if (!phone || !PHONE_RE.test(phone)) errors.push("telefon");
  if (!email || !EMAIL_RE.test(email)) errors.push("e-mail");
  if (contact?.consent !== true) errors.push("souhlas");

  if (errors.length > 0) {
    return NextResponse.json(
      { error: `Zkontrolujte prosím: ${errors.join(", ")}.` },
      { status: 422 }
    );
  }

  const cleanContact: LeadContact = {
    name,
    phone,
    email,
    consent: true,
    marketing: contact?.marketing === true,
  };

  const answers = { ...EMPTY_ANSWERS, ...(body.answers as object | undefined) };
  const selection = (body.selection as never) ?? {
    projectSlug: null,
    services: [],
    noPreference: false,
    financingInterest: null,
  };
  const campaign = (body.campaign as never) ?? {};
  const routing = (body.routing as never) ?? null;

  const hash = fingerprint({ contact: cleanContact, selection, answers });
  const duplicate = findRecentDuplicate(hash);
  if (duplicate) {
    return NextResponse.json({ ok: true, token: duplicate, duplicate: true });
  }

  const record = saveLead(
    { contact: cleanContact, answers, selection, campaign, routing },
    hash
  );

  // Stored — the visitor can be told it went through. Delivery continues
  // behind that promise; a failure leaves the record queued, not lost.
  const origin = new URL(request.url).origin;
  const [crm] = await Promise.all([sendToCrm(record), sendClientEmail(record, origin)]);
  markCrmStatus(record.token, crm.delivered ? "delivered" : "queued");

  return NextResponse.json({ ok: true, token: record.token });
}
