/**
 * The four investment paths — brief kap. 11. Names are identical in the
 * test, the result, the detail page and the CRM handoff, which is why they
 * live here and nowhere else.
 *
 * `hasVerifiedModel` marks the two paths that have a model in MVP. The
 * other two show an explanation and matching projects, never a made-up
 * figure (kap. 6 and kap. 11).
 */

export type PathKey = "income" | "flip" | "capital" | "wealth";

export type PathDefinition = {
  key: PathKey;
  /** Name used everywhere, including CRM. */
  name: string;
  slug: string;
  /** One line for the visitor (kap. 11 table). */
  summary: string;
  /** What the example has to show (kap. 11 table). */
  exampleShows: string;
  hasVerifiedModel: boolean;
  /** Hero photo reused from the previous proposal. */
  photo: string;
  /** Accent used for the path's chip and section blocks. */
  accent: "coral" | "sun" | "night" | "lavender";
  intro: string;
  owns: string[];
  teamProvides: string[];
  risks: string[];
  exit: string;
};

export const PATHS: Record<PathKey, PathDefinition> = {
  income: {
    key: "income",
    name: "Pasivní příjem",
    slug: "pasivni-prijem",
    summary: "Byt pronajímáte, správu zajistíme.",
    exampleShows: "Nájem, náklady a splátka; kolik měsíčně zbývá; výsledek za 10 let.",
    hasVerifiedModel: true,
    photo: "/photo/cesty/pasivni-prijem.jpg",
    accent: "coral",
    intro:
      "Koupíte byt, my najdeme nájemníka a postaráme se o správu. Nájem splácí část hypotéky, vy držíte nemovitost a po deseti letech ji můžete prodat bez daně z příjmu.",
    owns: [
      "Byt zapsaný na vaše jméno v katastru nemovitostí.",
      "Nájemní smlouvu a příjem z nájmu.",
      "Rozhodnutí, kdy nemovitost prodat.",
    ],
    teamProvides: [
      "Výběr bytu a prověření jeho stavu.",
      "Rekonstrukci v rozsahu potřebném pro pronájem.",
      "Nájemníka a správu nájmu.",
      "Zajištění financování.",
    ],
    risks: [
      "Byt nemusí být obsazený celý rok. Zátěžový scénář počítá s jedním měsícem bez nájemníka ročně.",
      "Po skončení fixace se splátka hypotéky může změnit.",
      "Hodnota nemovitosti může klesnout. Model proto ukazuje i scénáře s poklesem ceny.",
    ],
    exit: "Prodej nemovitosti, nejčastěji po deseti letech, kdy je příjem z prodeje osvobozen od daně z příjmu.",
  },
  flip: {
    key: "flip",
    name: "Zhodnotit byt",
    slug: "zhodnotit-byt",
    summary: "Koupit byt, zrekonstruovat a prodat.",
    exampleShows:
      "Kupní cena, rekonstrukce, náklady, doba projektu a výsledek po prodeji a dani.",
    hasVerifiedModel: true,
    photo: "/photo/cesty/zhodnotit-byt.jpg",
    accent: "sun",
    intro:
      "Koupíte byt v horším stavu, my ho zrekonstruujeme a prodáme. Výsledek se neodvíjí od čekání na růst trhu, ale od práce, která se na bytě odvede.",
    owns: [
      "Byt po dobu projektu, zapsaný na vaše jméno.",
      "Rozhodnutí o rozsahu rekonstrukce a o prodejní ceně.",
    ],
    teamProvides: [
      "Vyhledání bytu pod cenou srovnatelných jednotek.",
      "Prověření technického a právního stavu.",
      "Rekonstrukci a její rozpočet.",
      "Prodej po dokončení.",
    ],
    risks: [
      "Rekonstrukce může trvat déle nebo stát víc, než rozpočet předpokládá.",
      "Prodej při držení kratším než deset let podléhá dani z příjmu, pokud nejde o vlastní bydlení.",
      "Prodejní cena závisí na stavu trhu v době dokončení.",
    ],
    exit: "Prodej bytu po dokončení rekonstrukce, obvykle v řádu měsíců od nákupu.",
  },
  capital: {
    key: "capital",
    name: "Zhodnocení kapitálu",
    slug: "zhodnoceni-kapitalu",
    summary: "Držet byt a nechat peníze pracovat v čase.",
    exampleShows: "Výsledek držení a prodeje, vlastní kapitál, úvěr a čas.",
    hasVerifiedModel: false,
    photo: "/photo/cesty/zhodnoceni-kapitalu.jpg",
    accent: "lavender",
    intro:
      "Volné peníze vložíte do nemovitosti a necháte je pracovat. Cílem není měsíční příjem, ale hodnota, kterou má byt na konci období.",
    owns: [
      "Nemovitost po celou dobu držení.",
      "Rozhodnutí o okamžiku prodeje.",
    ],
    teamProvides: [
      "Výběr nemovitosti podle lokality a stavu.",
      "Prověření a zajištění nákupu.",
      "Správu po dobu držení, pokud o ni máte zájem.",
    ],
    risks: [
      "Hodnota nemovitosti může klesnout, zejména v kratším horizontu.",
      "Bez pronájmu nemovitost negeneruje příjem, ze kterého by se hradily náklady.",
    ],
    exit: "Prodej nemovitosti po uplynutí zvoleného období.",
  },
  wealth: {
    key: "wealth",
    name: "Budování majetku",
    slug: "budovani-majetku",
    summary: "Postupně vlastnit víc nemovitostí.",
    exampleShows: "Plán dalších nákupů, hodnota, dluh a čistý majetek.",
    hasVerifiedModel: false,
    photo: "/photo/cesty/budovani-majetku.jpg",
    accent: "night",
    intro:
      "Nezůstanete u jednoho bytu. Příjem z prvního bytu a jeho zhodnocení použijete na pořízení dalšího a postupně budujete portfolio.",
    owns: [
      "Postupně rostoucí počet nemovitostí.",
      "Rozhodnutí, kdy přikoupit další jednotku.",
    ],
    teamProvides: [
      "Plán postupného rozšiřování portfolia.",
      "Výběr a prověření každé další nemovitosti.",
      "Správu celého portfolia.",
      "Zajištění financování pro další nákupy.",
    ],
    risks: [
      "Víc nemovitostí znamená i víc dluhu. Při poklesu příjmů roste tlak na splátky.",
      "Portfolio se buduje roky; výsledek se projeví až v delším horizontu.",
    ],
    exit: "Prodej jednotlivých nemovitostí, nebo portfolia jako celku.",
  },
};

export const PATH_LIST: PathDefinition[] = [
  PATHS.income,
  PATHS.flip,
  PATHS.capital,
  PATHS.wealth,
];

export function pathBySlug(slug: string): PathDefinition | undefined {
  return PATH_LIST.find((p) => p.slug === slug);
}
