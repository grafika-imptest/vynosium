import { CompactHeader } from "@/components/layout/CompactHeader";
import { Footer } from "@/components/layout/Footer";
import { PreviewThankYou } from "@/components/preview/PreviewThankYou";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "Děkujeme",
  description: "Vaši poptávku jsme přijali.",
  path: "/dekujeme",
  noindex: true,
});

export default function ThankYouPreviewPage() {
  return (
    <>
      <CompactHeader />
      <main id="obsah">
        <PreviewThankYou />
      </main>
      <Footer />
    </>
  );
}
