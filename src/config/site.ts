/**
 * Brand, operator and trust configuration.
 *
 * Rule from the brief (kap. 14): nothing bracketed may ever reach the
 * public site. Anything Výnosium has not supplied is therefore `null`,
 * and the components that read it omit the element instead of printing a
 * placeholder. Fill these in and the UI lights up on its own.
 */

export const SITE = {
  name: "Výnosium",
  /** Shown in the header next to the brand — kap. 5 asks for the group relationship to be visible there, not only in the footer. */
  groupLine: "Nabídka skupin Real Luxembourg a Český Fond Bydlení",
  url: "https://www.vynosium.cz",
  /** Operator shown under the form and in the legal pages (kap. 10.1). */
  operator: null as string | null,
  operatorId: null as string | null,
  phone: null as string | null,
  email: null as string | null,
  address: null as { street: string; city: string; zip: string } | null,
} as const;

/** The two offer sources — kap. 7. Both rank equally. */
export const SOURCES = {
  rl: {
    key: "rl",
    label: "Real Luxembourg",
    short: "RL",
    /** Official logo from real-luxembourg.cz, single colour (Night / white). */
    logo: "/brand/skupiny/real-luxembourg.svg",
    logoWhite: "/brand/skupiny/real-luxembourg-white.svg",
    logoRatio: 928.508 / 215.827,
  },
  cfb: {
    key: "cfb",
    label: "Český Fond Bydlení",
    short: "ČFB",
    /** Official logo from ceskyfondbydleni.cz, single colour (Night / white). */
    logo: "/brand/skupiny/cesky-fond-bydleni.svg",
    logoWhite: "/brand/skupiny/cesky-fond-bydleni-white.svg",
    logoRatio: 337.459 / 86.646,
  },
} as const;

export type SourceKey = keyof typeof SOURCES;

/**
 * kap. 5 — three group figures under the answers, each with its period and
 * subject. Unknown for now: the brief says that when a value is missing the
 * component is replaced by a realisation or a specialist's name, and that
 * invented counts must never be shown.
 */
export const TRUST_FIGURES: {
  value: string;
  label: string;
  basis: string;
}[] = [];

/**
 * Fallback for the trust strip while TRUST_FIGURES is empty, so the slot
 * carries something true instead of a fabricated number.
 */
export const TRUST_FALLBACK = {
  title: "Za každým číslem je konkrétní byt",
  text: "Projekty vybíráme, rekonstruujeme a pronajímáme ve skupinách Real Luxembourg a Český Fond Bydlení. Konkrétní realizace najdete v sekci Před a po.",
  cta: { label: "Prohlédnout realizace", href: "/jak-to-funguje#pred-po" },
} as const;

/** Public navigation — kap. 3. The test and result use a compact header instead. */
export const NAV_LINKS = [
  { href: "/jak-to-funguje", label: "Jak to funguje" },
  { href: "/investicni-cesty", label: "Investiční cesty" },
  { href: "/nabidka", label: "Nabídka" },
  { href: "/financovani", label: "Financování" },
  { href: "/o-vynosiu", label: "O Výnosiu" },
] as const;

export const LEGAL_LINKS = [
  { href: "/ochrana-udaju", label: "Ochrana údajů" },
  { href: "/cookies", label: "Cookies" },
  { href: "/podminky", label: "Podmínky" },
  { href: "/provozovatel", label: "Provozovatel" },
] as const;

/** kap. 10.1 — consent texts live in configuration. */
export const CONSENT = {
  processing:
    "Souhlasím se zpracováním svých údajů za účelem vyřízení této poptávky.",
  processingLinkLabel: "Zásady ochrany údajů",
  processingLinkHref: "/ochrana-udaju",
  marketing: "Chci dostávat novinky o investičních příležitostech.",
  /** Brief: the marketing consent can be switched off entirely. */
  marketingEnabled: true,
  footnote:
    "Údaje použijeme pouze k vyřízení vaší poptávky. Více v zásadách ochrany údajů.",
  /** Appended to the footnote once SITE.operator is filled in. */
  controllerPrefix: "Správcem je",
} as const;
