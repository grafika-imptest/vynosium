import { PublicHeader } from "@/components/layout/PublicHeader";
import { Footer } from "@/components/layout/Footer";
import { SITE } from "@/config/site";

export type LegalSection = { heading: string; body: string[] };

/**
 * Shell for the legal pages. The factual parts — what the form collects,
 * why, and how long the personal link lives — are described truthfully
 * because they follow from the implementation. The parts that need the
 * controller's own wording are flagged as pending rather than invented,
 * and never printed as a bracketed placeholder (kap. 14).
 */
export function LegalPage({
  title,
  intro,
  sections,
  needsOperator = true,
}: {
  title: string;
  intro: string;
  sections: LegalSection[];
  needsOperator?: boolean;
}) {
  return (
    <>
      <PublicHeader />
      <main id="obsah">
        <div className="shell grid gap-10 pb-28 pt-16 lg:grid-cols-12 lg:pt-24">
          <div className="lg:col-span-4">
          <p className="pill-tag bg-peach text-night">Dokument</p>
          <h1 className="t-h2 mt-6 text-night">{title}</h1>
          </div>
          <div className="lg:col-span-7 lg:col-start-6">
          <p className="t-lede text-ink-muted">{intro}</p>

          {needsOperator && !SITE.operator ? (
            <p className="mt-8 rounded-card bg-sun-tint px-5 py-4 text-[0.9375rem] leading-relaxed text-ink-muted">
              Znění schválené provozovatelem zatím doplňujeme. Níže popisujeme, jak web se
              zadanými údaji skutečně pracuje — tyto informace odpovídají současné implementaci.
            </p>
          ) : null}

          <div className="mt-12 flex flex-col border-t border-night">
            {sections.map((section) => (
              <section key={section.heading} className="border-b border-line py-9">
                <h2 className="t-h4 text-night">{section.heading}</h2>
                {section.body.map((paragraph) => (
                  <p
                    key={paragraph}
                    className="mt-3 text-[1rem] leading-relaxed text-ink-muted"
                  >
                    {paragraph}
                  </p>
                ))}
              </section>
            ))}
          </div>
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}
