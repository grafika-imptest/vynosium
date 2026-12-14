import { LegalPage } from "@/components/content/LegalPage";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "Podmínky použití",
  description: "Za jakých podmínek jsou informace na webu Výnosium poskytovány.",
  path: "/podminky",
});

const SECTIONS = [
  {
    "heading": "Modelové propočty",
    "body": [
      "Všechny propočty na webu jsou modelové. Vycházejí z předpokladů, které jsou u každého výsledku uvedené — zejména z ceny, nájmu, nákladů, úrokové sazby a vývoje ceny nemovitosti.",
      "Skutečný výsledek se může lišit a může být horší. Výsledek je uváděn před zdaněním příjmu z nájmu, bez inflace a bez mimořádných oprav."
    ]
  },
  {
    "heading": "Financování",
    "body": [
      "Zprostředkováváme financování, neschvalujeme úvěry. Konkrétní podmínky posuzuje banka nebo stavební spořitelna a potvrzuje je hypoteční specialista."
    ]
  },
  {
    "heading": "Nabídka projektů",
    "body": [
      "Nabídka projektů se mění. U každého projektu uvádíme datum platnosti údajů a zdroj nabídky.",
      "Výnosium zprostředkovává nabídku skupin, se kterými spolupracuje, a nepředstavuje nezávislé srovnání trhu."
    ]
  }
];

export default function Page() {
  return (
    <LegalPage
      title={"Podmínky použití"}
      intro={"Informace na tomto webu slouží k orientaci. Nejsou nabídkou k uzavření smlouvy ani investičním doporučením."}
      sections={SECTIONS}
    />
  );
}
