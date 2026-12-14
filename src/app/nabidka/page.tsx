import { PublicHeader } from "@/components/layout/PublicHeader";
import { Footer } from "@/components/layout/Footer";
import { MobileStickyCta } from "@/components/layout/MobileStickyCta";
import { CatalogueView } from "@/components/offer/CatalogueView";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "Nabídka investičních bytů",
  description:
    "Investiční byty ze skupin Real Luxembourg a Český Fond Bydlení. Cena, potřebné vlastní peníze a dostupné služby u každého projektu.",
  path: "/nabidka",
});

export default function CataloguePage() {
  return (
    <>
      <PublicHeader />
      <main id="obsah" className="pb-24 lg:pb-0">
        <CatalogueView />
      </main>
      <MobileStickyCta label="Spočítat si to" href="/test" />
      <Footer />
    </>
  );
}
