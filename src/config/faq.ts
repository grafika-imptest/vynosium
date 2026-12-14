import type { PathKey } from "@/config/paths";

/**
 * Frequently asked questions per path — brief kap. 11 ("časté otázky" in
 * the path/project template). Answers stay factual and never promise a
 * return or an approved loan.
 */

export type FaqItem = { q: string; a: string };

export const PATH_FAQ: Record<PathKey, FaqItem[]> = {
  income: [
    {
      q: "Kolik vlastních peněz potřebuji?",
      a: "Záleží na ceně bytu a na tom, jakou část pokryje hypotéka. U hypotéky na 80 % jde o pětinu ceny plus zhruba 3 % na vstupní náklady. Konkrétní částku uvidíte u každého projektu v nabídce.",
    },
    {
      q: "Co když byt zrovna nikdo nepronajímá?",
      a: "Neobsazenost je běžné riziko, proto s ní počítá zátěžový scénář — jeden měsíc bez nájemníka každý rok. Po tu dobu splátku hradíte z vlastních zdrojů.",
    },
    {
      q: "Kdo se stará o nájemníka?",
      a: "Pokud si zvolíte správu nájmu, hledáme nájemníka, řešíme smlouvu i běžnou komunikaci a údržbu. Služba je volitelná a u každého projektu uvidíte, zda ji nabízíme.",
    },
    {
      q: "Musím byt držet deset let?",
      a: "Nemusíte. Deset let je v modelu proto, že po této době je příjem z prodeje osvobozen od daně z příjmu u nemovitostí nabytých od roku 2021. Při kratším držení je nutné zdanění započítat.",
    },
    {
      q: "Co se stane po skončení fixace hypotéky?",
      a: "Splátka se může změnit podle sazby platné v té době. Model počítá s jednou sazbou po celou dobu, proto je to modelový, ne zaručený výsledek.",
    },
  ],
  flip: [
    {
      q: "Jak dlouho projekt trvá?",
      a: "Od nákupu po prodej obvykle měsíce, ne roky. Konkrétní dobu určuje rozsah rekonstrukce a stav bytu; u každého projektu ji uvádíme předem.",
    },
    {
      q: "Kdo rekonstrukci řídí?",
      a: "Rekonstrukci koordinujeme s prověřenými dodavateli, včetně rozpočtu a harmonogramu. Vy schvalujete rozsah.",
    },
    {
      q: "Co když se rozpočet překročí?",
      a: "Rozpočet může být překročen, například kvůli skrytým vadám. Proto jej stanovujeme po prověření bytu a odchylky s vámi řešíme dřív, než vzniknou.",
    },
    {
      q: "Platí se z prodeje daň?",
      a: "Pokud nemovitost držíte kratší dobu než deset let a nejde o vlastní bydlení, příjem z prodeje podléhá dani z příjmu. U této cesty s tím počítejte.",
    },
    {
      q: "Dá se projekt financovat hypotékou?",
      a: "Možnosti financování u projektů na rekonstrukci ověřuje specialista individuálně — podmínky se liší od běžné hypotéky na bydlení.",
    },
  ],
  capital: [
    {
      q: "Proč u této cesty neukazujete propočet?",
      a: "Výsledek se odvíjí od konkrétní nemovitosti, doby držení a vývoje ceny. Dokud nemáme konkrétní byt, nechceme ukazovat číslo, které by vypadalo přesně, ale nic neznamenalo.",
    },
    {
      q: "Je to bezpečnější než pronájem?",
      a: "Není. Bez nájmu nemovitost negeneruje příjem, ze kterého by se hradily náklady a případná splátka. Riziko poklesu ceny zůstává stejné.",
    },
    {
      q: "Jak dlouho mám nemovitost držet?",
      a: "Kratší držení zvyšuje vliv krátkodobých výkyvů ceny a u prodeje do deseti let vstupuje do hry daň z příjmu.",
    },
  ],
  wealth: [
    {
      q: "Čím začít?",
      a: "Obvykle jedním bytem, který se zaplatí z nájmu, a teprve podle jeho výsledku se rozhoduje o dalším nákupu.",
    },
    {
      q: "Kolik nemovitostí dává smysl?",
      a: "Nemáme na to univerzální číslo. Rozhoduje váš příjem, výše dluhu a to, kolik času chcete správě věnovat — s tou vám umíme pomoct.",
    },
    {
      q: "Jaké je hlavní riziko?",
      a: "Více nemovitostí znamená i více dluhu. Když klesnou příjmy z nájmu nebo vzrostou sazby, tlak na splátky roste napříč celým portfoliem.",
    },
  ],
};

export const GENERAL_FAQ: FaqItem[] = [
  {
    q: "Je test a výsledek zdarma?",
    a: "Ano. Pět otázek, výsledek i nabídku projektů uvidíte bez registrace a bez poplatku.",
  },
  {
    q: "Musím nechat kontakt, abych viděl výsledek?",
    a: "Ne. Výsledek i projekty se zobrazí hned po páté otázce. Kontakt necháváte, jen když chcete propočet na konkrétním bytě.",
  },
  {
    q: "Je výsledek zaručený?",
    a: "Není. Jde o modelový příklad založený na zveřejněných předpokladech. Skutečný výsledek může být horší i lepší.",
  },
  {
    q: "Kdo za Výnosiem stojí?",
    a: "Výnosium zprostředkovává nabídku skupin Real Luxembourg a Český Fond Bydlení. Nejsme nezávislé srovnání celého trhu.",
  },
];
