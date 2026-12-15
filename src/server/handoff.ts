import { PATHS } from "@/config/paths";
import { FINANCING_INTEREST_OPTIONS, SERVICES, PROJECTS } from "@/config/catalog";
import { showcaseModel } from "@/lib/model/showcase";
import { SOURCES } from "@/config/site";
import { describeAnswers } from "@/lib/routing";
import { formatCzk } from "@/lib/format";
import type { LeadRecord } from "@/server/leadStore";

/**
 * Handoff to the sales team and to the client — brief kap. 10.2 and 10.5.
 *
 * ⚠ NOT CONNECTED. No CRM endpoint and no mail credentials were supplied,
 * so both adapters build the exact payload the brief specifies and then
 * log it instead of sending. Point CRM_WEBHOOK_URL at the CRM and add a
 * mail transport, and nothing else has to change.
 *
 * What is missing to go live:
 *   CRM_WEBHOOK_URL   — endpoint that accepts the JSON below
 *   CRM_WEBHOOK_TOKEN — bearer token for it, if required
 *   MAIL_*            — transport for the client e-mail (kap. 10.5)
 */

export type HandoffResult = { delivered: boolean; reason?: string };

/** The payload of kap. 10.2, assembled in one place so both channels agree. */
export function buildSalesPayload(record: LeadRecord) {
  const project = record.selection.projectSlug
    ? PROJECTS.find((p) => p.slug === record.selection.projectSlug)
    : null;

  return {
    kontakt: {
      jmeno: record.contact.name,
      telefon: record.contact.phone,
      email: record.contact.email,
      souhlasZpracovani: record.contact.consent,
      souhlasMarketing: record.contact.marketing,
    },
    vysledekTestu: record.routing
      ? {
          doporucenaCesta: PATHS[record.routing.main].name,
          alternativa: record.routing.alternative ? PATHS[record.routing.alternative].name : null,
          priorita: record.routing.priority,
          // kap. 10.2 — model result: main scenario, monthly remainder, 70 / 80 %.
          model: PATHS[record.routing.main].hasVerifiedModel
            ? Object.fromEntries(
                (["ltv70", "ltv80"] as const).map((key) => {
                  const m = showcaseModel(key);
                  return [
                    key,
                    {
                      vlastniPenize: Math.round(m.ownMoney),
                      mesicniZbytek: Math.round(m.monthlyRemainderFirstYear),
                      vysledek10LetStalaCena: Math.round(m.main.totalResult),
                      rocne: m.main.annualReturn,
                    },
                  ];
                })
              )
            : null,
        }
      : null,
    odpovedi: describeAnswers(record.answers),
    vyber: {
      projekt: project
        ? {
            nazev: project.name,
            zdroj: SOURCES[project.source].label,
            slug: project.slug,
            cena: formatCzk(project.price),
          }
        : null,
      bezVyberu: record.selection.noPreference,
      doplnkoveSluzby: record.selection.services.map((key) => SERVICES[key].label),
      zajemOFinancovani:
        FINANCING_INTEREST_OPTIONS.find((o) => o.value === record.selection.financingInterest)?.label ?? null,
    },
    kampan: {
      utmSource: record.campaign.utmSource,
      utmMedium: record.campaign.utmMedium,
      utmCampaign: record.campaign.utmCampaign,
      utmContent: record.campaign.utmContent,
      utmTerm: record.campaign.utmTerm,
      kreativa: record.campaign.creative,
    },
    meta: {
      token: record.token,
      vytvoreno: record.createdAt,
      verzeKonfigurace: process.env.CONFIG_VERSION ?? "dev",
    },
  };
}

export async function sendToCrm(record: LeadRecord): Promise<HandoffResult> {
  const payload = buildSalesPayload(record);
  const url = process.env.CRM_WEBHOOK_URL;

  if (!url) {
    console.info("[lead] CRM not configured — payload queued:", JSON.stringify(payload));
    return { delivered: false, reason: "CRM_WEBHOOK_URL není nastavena" };
  }

  try {
    const response = await fetch(url, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        ...(process.env.CRM_WEBHOOK_TOKEN
          ? { Authorization: `Bearer ${process.env.CRM_WEBHOOK_TOKEN}` }
          : {}),
      },
      body: JSON.stringify(payload),
    });
    if (!response.ok) return { delivered: false, reason: `CRM odpovědělo ${response.status}` };
    return { delivered: true };
  } catch (error) {
    return { delivered: false, reason: (error as Error).message };
  }
}

/** kap. 10.5 — the client's e-mail with the result and the personal link. */
export function buildClientEmail(record: LeadRecord, origin: string) {
  const path = record.routing ? PATHS[record.routing.main] : null;
  const link = `${origin}/vase-nabidka/${record.token}`;
  const firstName = record.contact.name.trim().split(/\s+/)[0];

  return {
    to: record.contact.email,
    subject: "Váš výsledek z Výnosia a nabídka projektů",
    text: [
      `Dobrý den, ${firstName},`,
      "",
      "děkujeme za váš zájem. Přijali jsme vaši poptávku a brzy se vám ozveme.",
      "",
      path ? `Co vám vyšlo v testu: doporučená cesta ${path.name}. ${path.summary}` : "",
      "Jde o modelový příklad, ne zaručený výsledek.",
      "",
      `Svou nabídku najdete zde: ${link}`,
      "Odkaz je určen jen pro vás.",
      "",
      "Jakmile se vám ozveme, projdeme společně skutečné číslo, financování a další postup.",
    ]
      .filter(Boolean)
      .join("\n"),
    personalLink: link,
  };
}

export async function sendClientEmail(record: LeadRecord, origin: string): Promise<HandoffResult> {
  const email = buildClientEmail(record, origin);
  if (!process.env.MAIL_FROM) {
    console.info("[lead] Mail not configured — e-mail not sent to", email.to);
    return { delivered: false, reason: "MAIL_FROM není nastavena" };
  }
  // A transport belongs here once credentials exist.
  console.info("[lead] Mail transport missing — would send:", email.subject);
  return { delivered: false, reason: "Chybí e-mailový transport" };
}
