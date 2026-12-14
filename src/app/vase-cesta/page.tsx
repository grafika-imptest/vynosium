import { CompactHeader } from "@/components/layout/CompactHeader";
import { Footer } from "@/components/layout/Footer";
import { ResultView } from "@/components/result/ResultView";
import { MobileStickyCta } from "@/components/layout/MobileStickyCta";
import { pageMetadata } from "@/lib/seo";

/** kap. 3 — the personal result is never indexed. */
export const metadata = pageMetadata({
  title: "Váš výsledek",
  description: "Doporučená investiční cesta, modelový příklad a nabídka projektů podle vašich odpovědí.",
  path: "/vase-cesta",
  noindex: true,
});

export default function ResultPage() {
  return (
    <>
      <CompactHeader />
      <main id="obsah" className="pb-24 lg:pb-0">
        <ResultView />
      </main>
      <MobileStickyCta label="Ano, zavolejte mi" targetId="kontaktni-formular" />
      <Footer />
    </>
  );
}
