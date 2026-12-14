import { PathPage } from "@/components/content/PathPage";
import { PATHS } from "@/config/paths";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "Budování majetku",
  description: "Postupně vlastnit víc nemovitostí. Plán, financování i správu portfolia vezmeme na sebe.",
  path: "/budovani-majetku",
});

export default function Page() {
  return <PathPage path={PATHS.wealth} />;
}
