import type { PathKey } from "@/config/paths";
import type { SourceKey } from "@/config/site";

/**
 * Offer catalogue — brief kap. 7 and kap. 8.
 *
 * ⚠ DEMO DATA. Výnosium has not supplied an export of the Real Luxembourg
 * or Český Fond Bydlení offer, so every record below is illustrative: the
 * photographs are real (reused from the previous proposal), the listing
 * details are not. `CATALOG_IS_DEMO` keeps a visible notice on every page
 * that renders them, so nothing here can be mistaken for a live offer.
 *
 * Replacing this array with the real export is the only change needed —
 * the shape mirrors kap. 7.3 field for field, and minimum own money is
 * derived from the price by the same rule the model uses, so it can never
 * drift away from the calculator.
 */

export const CATALOG_IS_DEMO = true;

export const CATALOG_DEMO_NOTICE =
  "Ukázková nabídka. Fotografie jsou ze skutečných realizací, parametry bytů jsou ilustrační — čekáme na export aktuální nabídky Real Luxembourg a Českého Fondu Bydlení.";

export type ServiceKey = "sprava" | "vybaveni" | "financovani";

export type ProjectRecord = {
  slug: string;
  name: string;
  source: SourceKey;
  /** Optional classifier from kap. 7.3. */
  offerType: string | null;
  location: string;
  region: string;
  flatType: string | null;
  areaM2: number | null;
  price: number;
  /** Paths this project suits (kap. 7.3). */
  strategies: PathKey[];
  /** Services the team actually provides here (kap. 8 — only these show). */
  services: ServiceKey[];
  /** kap. 7.3 — some offers must not show a model calculation. */
  showModelCalculation: boolean;
  /** Rent used by the model for this project, when it has one. */
  rentMonthly: number | null;
  costsMonthly: number | null;
  availability: "volny" | "posledni" | "rezervovano" | "pripravujeme";
  /** kap. 7.3 — date the record was last confirmed. */
  dataValidFrom: string;
  photo: string;
  gallery: string[];
  summary: string;
  highlights: string[];
};

export const AVAILABILITY_LABEL: Record<ProjectRecord["availability"], string> = {
  volny: "Volné",
  posledni: "Poslední jednotky",
  rezervovano: "Rezervováno",
  pripravujeme: "Připravujeme",
};

export const SERVICES: Record<
  ServiceKey,
  { key: ServiceKey; label: string; short: string; text: string }
> = {
  sprava: {
    key: "sprava",
    label: "Chci správu nájmu",
    short: "Správa nájmu",
    text: "Správa nájmu: najdeme nájemníka a postaráme se o správu.",
  },
  vybaveni: {
    key: "vybaveni",
    label: "Chci zajistit vybavení bytu",
    short: "Vybavení bytu",
    text: "Vybavení bytu: zařídíme vybavení, aby byl byt připravený k pronájmu.",
  },
  financovani: {
    key: "financovani",
    label: "Chci zajistit financování",
    short: "Financování",
    text: "Financování: ověříme a zajistíme financování.",
  },
};

export const PROJECTS: ProjectRecord[] = [
  {
    slug: "zabovresky-2kk",
    name: "Žabovřesky — byt 2+kk",
    source: "rl",
    offerType: "Byt k pronájmu",
    location: "Brno-Žabovřesky",
    region: "Brno",
    flatType: "2+kk",
    areaM2: 48,
    price: 2_700_000,
    strategies: ["income", "capital"],
    services: ["sprava", "vybaveni", "financovani"],
    showModelCalculation: true,
    rentMonthly: 15_000,
    costsMonthly: 3_800,
    availability: "volny",
    dataValidFrom: "2026-12-01",
    photo: "/photo/projekty/brno-kralovo-pole.jpg",
    gallery: ["/photo/interiery/interier-1.jpg", "/photo/interiery/interier-2.jpg"],
    summary:
      "Byt po rekonstrukci v zavedené brněnské čtvrti s dlouhodobou poptávkou po nájemním bydlení.",
    highlights: [
      "Připravený k okamžitému pronájmu",
      "Tramvaj do centra do 12 minut",
      "Správu nájmu zajistíme",
    ],
  },
  {
    slug: "poruba-1kk",
    name: "Poruba — byt 1+kk",
    source: "cfb",
    offerType: "Byt k pronájmu",
    location: "Ostrava-Poruba",
    region: "Ostrava",
    flatType: "1+kk",
    areaM2: 33,
    price: 2_180_000,
    strategies: ["income", "wealth"],
    services: ["sprava", "financovani"],
    showModelCalculation: true,
    rentMonthly: 11_500,
    costsMonthly: 3_100,
    availability: "volny",
    dataValidFrom: "2026-12-01",
    photo: "/photo/projekty/ostrava-poruba-1kk.jpg",
    gallery: ["/photo/interiery/interier-3.jpg"],
    summary:
      "Nejnižší vstupní investice v nabídce. Malá jednotka s rychlou obsaditelností, vhodná jako první byt v portfoliu.",
    highlights: [
      "Nejnižší vstup do nabídky",
      "Vysoká poptávka po malých bytech",
      "Vhodné jako první investiční byt",
    ],
  },
  {
    slug: "smichov-2kk",
    name: "Smíchov — investiční byt 2+kk",
    source: "rl",
    offerType: "Byt k pronájmu",
    location: "Praha 5, Smíchov",
    region: "Praha",
    flatType: "2+kk",
    areaM2: 52,
    price: 5_400_000,
    strategies: ["income", "capital"],
    services: ["sprava", "vybaveni", "financovani"],
    showModelCalculation: true,
    rentMonthly: 22_000,
    costsMonthly: 5_200,
    availability: "posledni",
    dataValidFrom: "2026-12-01",
    photo: "/photo/projekty/smichov-investicni-byt.jpg",
    gallery: ["/photo/interiery/interier-4.jpg", "/photo/interiery/interier-5.jpg"],
    summary:
      "Byt v docházkové vzdálenosti od metra. Nájemní poptávka v lokalitě dlouhodobě převyšuje nabídku srovnatelných bytů.",
    highlights: ["6 minut na metro", "Po kompletní rekonstrukci", "Nájemník do 30 dnů"],
  },
  {
    slug: "karlin-loft-2kk",
    name: "Karlín — loftový byt 2+kk",
    source: "rl",
    offerType: "Byt k rekonstrukci",
    location: "Praha 8, Karlín",
    region: "Praha",
    flatType: "2+kk",
    areaM2: 61,
    price: 6_400_000,
    strategies: ["flip", "capital"],
    services: ["financovani"],
    showModelCalculation: false,
    rentMonthly: null,
    costsMonthly: null,
    availability: "volny",
    dataValidFrom: "2026-12-01",
    photo: "/photo/projekty/karlin-loft-2kk.jpg",
    gallery: ["/photo/interiery/interier-6.jpg"],
    summary:
      "Prostor v původním stavu určený k přestavbě. Projekt na zhodnocení rekonstrukcí a následný prodej.",
    highlights: [
      "Projekt na rekonstrukci a prodej",
      "Rozpočet rekonstrukce potvrdí specialista",
      "Lokalita s krátkou dobou inzerce",
    ],
  },
  {
    slug: "vinohrady-3kk",
    name: "Vinohrady — byt 3+kk",
    source: "rl",
    offerType: "Byt k rekonstrukci",
    location: "Praha 2, Vinohrady",
    region: "Praha",
    flatType: "3+kk",
    areaM2: 78,
    price: 9_850_000,
    strategies: ["flip"],
    services: ["financovani"],
    showModelCalculation: false,
    rentMonthly: null,
    costsMonthly: null,
    availability: "rezervovano",
    dataValidFrom: "2026-12-01",
    photo: "/photo/projekty/vinohrady-byt-3kk.jpg",
    gallery: ["/photo/interiery/interier-7.jpg"],
    summary:
      "Cihlový dům z roku 1928, byt v původním stavu. Rekonstrukce v rozsahu jádra, rozvodů a povrchů.",
    highlights: ["Dům po rekonstrukci střechy a stoupaček", "Bez zásahu do nosných konstrukcí"],
  },
  {
    slug: "plzen-portfolio",
    name: "Plzeň — portfolio 3 jednotek",
    source: "cfb",
    offerType: "Portfolio",
    location: "Plzeň",
    region: "Plzeň",
    flatType: "3× 1+kk",
    areaM2: 96,
    price: 6_900_000,
    strategies: ["wealth", "income"],
    services: ["sprava", "financovani"],
    showModelCalculation: true,
    rentMonthly: 31_000,
    costsMonthly: 8_400,
    availability: "volny",
    dataValidFrom: "2026-12-01",
    photo: "/photo/projekty/plzen-portfolio-3-byty.jpg",
    gallery: ["/photo/interiery/interier-8.jpg"],
    summary:
      "Tři menší jednotky ve stejném domě. Riziko se rozkládá mezi tři nájemníky místo jednoho.",
    highlights: ["Tři nájemníci místo jednoho", "Lze financovat po jednotkách", "Správa celého portfolia"],
  },
];

/** kap. 7.2 — how many projects the result page may show. */
export const MAX_PROJECTS_ON_RESULT = 4;

export const OFFER_COPY = {
  heading: "Projekty, které vám sedí",
  sub: "Vybrali jsme je podle vašich odpovědí. Ke každému zaškrtněte služby, které vás zajímají.",
  choose: "Chci tento projekt",
  detail: "Zobrazit detail",
  skip: "Nechci vybírat, ozvěte se mi",
  empty:
    "Pro vaše zadání teď nemáme vhodný projekt. Napište nám a poradíme, co s tím.",
  allProjects: "Zobrazit celou nabídku",
} as const;

/** kap. 8 / 9 — variants the client can say they are interested in, with "Chci zajistit financování". */
export const FINANCING_INTEREST_OPTIONS = [
  { value: "ltv70", label: "Hypotéka 70 %" },
  { value: "ltv80", label: "Hypotéka 80 %" },
  { value: "full", label: "Až do 100 % ceny" },
  { value: "unsure", label: "Zatím nevím" },
] as const;
