import { LegalPage } from "@/components/content/LegalPage";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "Ochrana údajů",
  description: "Jaké údaje Výnosium sbírá, proč a jak dlouho je uchovává.",
  path: "/ochrana-udaju",
});

const SECTIONS = [
  {
    "heading": "Jaké údaje sbíráme",
    "body": [
      "Z kontaktního formuláře: jméno a příjmení, telefon a e-mail. Bez těchto tří údajů poptávku nelze vyřídit.",
      "Společně s nimi ukládáme vaše odpovědi z testu, výsledek, vybraný projekt a zaškrtnuté doplňkové služby, aby s vámi obchodník mohl mluvit o konkrétních číslech.",
      "Dále ukládáme parametry kampaně (UTM a identifikátor kreativy), ze které jste na web přišli."
    ]
  },
  {
    "heading": "Co neukládáme a kam neposíláme",
    "body": [
      "Do adresy stránky, do měřicích značek ani do reklamních systémů neposíláme vaše jméno, telefon, e-mail ani zadané částky.",
      "Samotné dokončení testu bez odeslání formuláře nevytváří žádný záznam o osobě."
    ]
  },
  {
    "heading": "Souhlasy",
    "body": [
      "Souhlas se zpracováním údajů je nutný k vyřízení poptávky a není předem zaškrtnutý.",
      "Souhlas se zasíláním novinek je samostatný, dobrovolný a lze jej kdykoli odvolat."
    ]
  },
  {
    "heading": "Osobní odkaz na nabídku",
    "body": [
      "Po odeslání formuláře vám vytvoříme osobní odkaz na váš výsledek. Odkaz obsahuje jen náhodný token, ze kterého nelze nic vyčíst, a platí 90 dní. Po uplynutí této doby přestane fungovat."
    ]
  },
  {
    "heading": "Vaše práva",
    "body": [
      "Máte právo na přístup ke svým údajům, jejich opravu nebo výmaz a právo vznést námitku proti zpracování. Uplatnit je můžete u provozovatele webu."
    ]
  }
];

export default function Page() {
  return (
    <LegalPage
      title={"Ochrana údajů"}
      intro={"Tato stránka popisuje, jaké údaje od vás web sbírá, k čemu je používá a jak dlouho je uchovává."}
      sections={SECTIONS}
    />
  );
}
