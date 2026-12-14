import { LegalPage } from "@/components/content/LegalPage";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "Cookies",
  description: "Jak Výnosium pracuje s cookies a měřicími nástroji.",
  path: "/cookies",
});

const SECTIONS = [
  {
    "heading": "Nezbytné úložiště",
    "body": [
      "Vaše odpovědi z testu a výběr projektu si web pamatuje po dobu návštěvy v úložišti prohlížeče (sessionStorage), abyste se mohli vracet zpět bez ztráty odpovědí. Tyto údaje se neodesílají nikam dál, dokud neodešlete formulář."
    ]
  },
  {
    "heading": "Měření a reklama",
    "body": [
      "Remarketingové značky a měřicí cookies se aktivují pouze s odpovídajícím souhlasem.",
      "Do měřicích a reklamních systémů neodesíláme částky, výši dluhu, telefon ani e-mail."
    ]
  }
];

export default function Page() {
  return (
    <LegalPage
      title={"Cookies"}
      intro={"Web používá jen to, co potřebuje k provozu, a měřicí nástroje spouští až po vašem souhlasu."}
      sections={SECTIONS}
    />
  );
}
