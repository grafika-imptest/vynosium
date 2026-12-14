import { PathPage } from "@/components/content/PathPage";
import { PATHS } from "@/config/paths";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "Zhodnotit byt",
  description: "Koupit byt, zrekonstruovat a prodat. Výběr, rozpočet i realizaci zajistíme.",
  path: "/zhodnotit-byt",
});

export default function Page() {
  return <PathPage path={PATHS.flip} />;
}
