import { PathPage } from "@/components/content/PathPage";
import { PATHS } from "@/config/paths";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "Pasivní příjem",
  description: "Byt pronajímáte, správu zajistíme. Spočítejte si, kolik by vám měsíčně zbývalo a jaký by byl výsledek za deset let.",
  path: "/pasivni-prijem",
});

export default function Page() {
  return <PathPage path={PATHS.income} />;
}
