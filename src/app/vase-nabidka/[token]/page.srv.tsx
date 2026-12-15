import { CompactHeader } from "@/components/layout/CompactHeader";
import { Footer } from "@/components/layout/Footer";
import { Button } from "@/components/ui/primitives";
import { PersonalOfferBody } from "@/components/result/PersonalOfferBody";
import { getLead } from "@/server/leadStore";
import { pageMetadata } from "@/lib/seo";

/**
 * Personal offer behind a random token — brief kap. 3 and kap. 10.5.
 * Never indexed, and the URL carries nothing but the token.
 */
export const metadata = pageMetadata({
  title: "Vaše nabídka",
  description: "Osobní odkaz na váš výsledek a vybranou nabídku.",
  path: "/vase-nabidka",
  noindex: true,
});

export default async function PersonalOfferPage({
  params,
}: {
  params: Promise<{ token: string }>;
}) {
  const { token } = await params;
  const lead = getLead(token);

  return (
    <>
      <CompactHeader />
      <main id="obsah">
        {lead ? (
          <PersonalOfferBody
            firstName={lead.contact.name.trim().split(/\s+/)[0]}
            pathKey={lead.routing?.main ?? null}
            answers={lead.answers}
            selection={lead.selection}
          />
        ) : (
          <div className="shell py-20">
            <h1 className="t-display max-w-[14ch] text-night">Odkaz už není platný</h1>
            <p className="t-lede mt-4 max-w-[52ch] text-ink-muted">
              Osobní odkaz platí omezenou dobu. Spočítejte si výsledek znovu — zabere to minutu.
            </p>
            <Button href="/test" className="mt-7">
              Spustit propočet
            </Button>
          </div>
        )}
      </main>
      <Footer />
    </>
  );
}
