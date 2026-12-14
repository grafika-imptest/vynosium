import { PathPage } from "@/components/content/PathPage";
import { PATHS } from "@/config/paths";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "Zhodnocení kapitálu",
  description: "Držet byt a nechat peníze pracovat v čase. Vysvětlíme, kdy to dává smysl a kdy ne.",
  path: "/zhodnoceni-kapitalu",
});

export default function Page() {
  return <PathPage path={PATHS.capital} />;
}
