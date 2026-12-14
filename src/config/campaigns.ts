/**
 * Campaign variants of the intro — brief kap. 12.
 *
 * The headline, sub-headline, photo and floating cards swap by UTM or
 * creative id without touching code. A variant only overrides what it
 * names; everything else falls back to the default, and the floating
 * figures fall back to the model so they can never contradict the
 * calculator.
 */

export type HeroFigureOverride = {
  label: string;
  value: string;
  note?: string;
};

export type HeroVariant = {
  key: string;
  headline: string;
  sub: string;
  photo: string;
  photoAlt: string;
  /** Marks AI-generated artwork, which must be labelled "Ilustrace" (kap. 12). */
  photoIsIllustration?: boolean;
  /** Optional: replace the computed figure cards for this campaign. */
  tenYearFigure?: HeroFigureOverride;
  monthlyFigure?: HeroFigureOverride;
};

export const DEFAULT_HERO: HeroVariant = {
  key: "default",
  headline: "Nechte byt vydělávat za vás.",
  sub: "Za minutu si spočítáte, kolik by vám vynášel. Výběr, rekonstrukci i nájemníka zařídíme my.",
  photo: "/photo/interiery/interier-2.jpg",
  photoAlt: "Světlý obývací pokoj investičního bytu po rekonstrukci",
};

export const HERO_VARIANTS: Record<string, HeroVariant> = {
  default: DEFAULT_HERO,
  /** kap. 5 — named campaign variant for "Zhodnotit byt". */
  "zhodnotit-byt": {
    ...DEFAULT_HERO,
    key: "zhodnotit-byt",
    headline: "Kolik se dá vydělat na rekonstrukci bytu?",
    sub: "Za minutu si spočítáte, kolik by vám byt vynesl. Výběr, rekonstrukci i prodej zařídíme my.",
    photo: "/photo/pred-po/karlin-loft-po.jpg",
    photoAlt: "Byt po kompletní rekonstrukci",
  },
  "pasivni-prijem": {
    ...DEFAULT_HERO,
    key: "pasivni-prijem",
    headline: "Byt, který vám každý měsíc něco nechá.",
    sub: "Za minutu si spočítáte, kolik by vám vynášel. Nájemníka i správu zařídíme my.",
    photo: "/photo/interiery/interier-5.jpg",
    photoAlt: "Interiér pronajímaného bytu",
  },
};

/** Picks the variant for a campaign; unknown ids fall back to the default. */
export function heroVariantFor(input: {
  creative: string | null;
  utmCampaign: string | null;
  utmContent: string | null;
}): HeroVariant {
  const candidates = [input.creative, input.utmContent, input.utmCampaign];
  for (const candidate of candidates) {
    if (candidate && HERO_VARIANTS[candidate]) return HERO_VARIANTS[candidate];
  }
  return DEFAULT_HERO;
}

export const INTRO_COPY = {
  freeResult: "Výsledek uvidíte hned, bez registrace.",
  noRegistration: "Bez registrace. Výsledek uvidíte hned po páté otázce.",
  howItWorks: {
    eyebrow: "Jak to funguje",
    title: "Tři kroky, žádné papírování předem",
    steps: [
      {
        title: "Odpovíte na pět otázek",
        text: "Zabere to minutu. Ptáme se jen na to, co potřebujeme k propočtu.",
      },
      {
        title: "Uvidíte výsledek a projekty",
        text: "Hned a zdarma. Modelový příklad i konkrétní byty z nabídky.",
      },
      {
        title: "Zanecháte kontakt a my se ozveme",
        text: "Projdeme s vámi skutečná čísla, financování a další postup.",
      },
    ],
  },
  arrange: {
    eyebrow: "Co pro vás zařídíme",
    title: "Vy rozhodnete, co má byt přinést. Zbytek je na nás.",
    items: [
      { icon: "search", title: "Výběr bytu", text: "Vybereme byt, který odpovídá vašemu cíli a rozpočtu." },
      { icon: "paint", title: "Rekonstrukce", text: "Zajistíme rekonstrukci v rozsahu, který dává ekonomicky smysl." },
      { icon: "key", title: "Nájemník", text: "Najdeme nájemníka a ošetříme nájemní smlouvu." },
      { icon: "shield", title: "Správa", text: "Postaráme se o běžnou správu i komunikaci s nájemníkem." },
      { icon: "bank", title: "Financování", text: "Ověříme a zajistíme financování včetně variant nad rámec hypotéky." },
    ],
  },
  beforeAfter: {
    eyebrow: "Před a po",
    title: "Za každým číslem je konkrétní byt. A práce, kterou nemusíte dělat sami.",
  },
  ctaBand: {
    title: "Spočítejte si, kolik by vám byt vynášel.",
    button: "Spustit propočet",
  },
} as const;
