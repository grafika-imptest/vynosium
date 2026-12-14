import { LegalPage } from "@/components/content/LegalPage";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "Provozovatel",
  description: "Kdo web Výnosium provozuje.",
  path: "/provozovatel",
});

const SECTIONS = [
  {
    "heading": "Vztah ke skupinám",
    "body": [
      "Výnosium zprostředkovává nabídku investičních bytů skupin Real Luxembourg a Český Fond Bydlení. U každého projektu je uvedeno, ze které skupiny pochází."
    ]
  }
];

export default function Page() {
  return (
    <LegalPage
      title={"Provozovatel"}
      intro={"Údaje o provozovateli webu a kontaktní spojení."}
      sections={SECTIONS}
    />
  );
}
