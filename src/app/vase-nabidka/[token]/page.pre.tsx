import { CompactHeader } from "@/components/layout/CompactHeader";
import { Footer } from "@/components/layout/Footer";
import { PreviewOffer } from "@/components/preview/PreviewOffer";
import { PREVIEW_OFFER_TOKEN } from "@/lib/preview";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "Vaše nabídka",
  description: "Osobní odkaz na váš výsledek a vybranou nabídku.",
  path: "/vase-nabidka",
  noindex: true,
});

/** One fixed token: a static host cannot resolve arbitrary ones. */
export function generateStaticParams() {
  return [{ token: PREVIEW_OFFER_TOKEN }];
}

export default function PersonalOfferPreviewPage() {
  return (
    <>
      <CompactHeader />
      <main id="obsah">
        <PreviewOffer />
      </main>
      <Footer />
    </>
  );
}
