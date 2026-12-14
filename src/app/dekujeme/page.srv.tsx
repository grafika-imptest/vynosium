import { CompactHeader } from "@/components/layout/CompactHeader";
import { Footer } from "@/components/layout/Footer";
import { ThankYouBody } from "@/components/result/ThankYouBody";
import { getLead } from "@/server/leadStore";
import { pageMetadata } from "@/lib/seo";

/** kap. 10.4. Never indexed — it is reached only after a submission. */
export const metadata = pageMetadata({
  title: "Děkujeme",
  description: "Vaši poptávku jsme přijali.",
  path: "/dekujeme",
  noindex: true,
});

export default async function ThankYouPage({
  searchParams,
}: {
  searchParams: Promise<{ odkaz?: string }>;
}) {
  const { odkaz } = await searchParams;
  const lead = odkaz ? getLead(odkaz) : null;

  return (
    <>
      <CompactHeader />
      <main id="obsah">
        <ThankYouBody
          firstName={lead?.contact.name.trim().split(/\s+/)[0] ?? null}
          pathKey={lead?.routing?.main ?? null}
          projectSlug={lead?.selection.projectSlug ?? null}
          services={lead?.selection.services ?? []}
          offerHref={odkaz && lead ? `/vase-nabidka/${odkaz}` : null}
          hasSummary={Boolean(lead)}
          linkExpired={Boolean(odkaz && !lead)}
        />
      </main>
      <Footer />
    </>
  );
}
