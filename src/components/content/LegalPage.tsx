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
        <div className="shell max-w-[var(--max-w-text)] py-14 lg:py-20">
          <h1 className="t-h2 text-night">{title}</h1>
          <p className="t-lede mt-5 text-ink-muted">{intro}</p>

          {needsOperator && !SITE.operator ? (
            <p className="mt-8 rounded-chip bg-tint-sun px-4 py-3 text-[0.9375rem] leading-relaxed text-night">
              Znění schválené provozovatelem zatím doplňujeme. Níže popisujeme, jak web se
              zadanými údaji skutečně pracuje — tyto informace odpovídají současné implementaci.
            </p>
          ) : null}

          <div className="mt-10 flex flex-col gap-9">
            {sections.map((section) => (
              <section key={section.heading}>
                <h2 className="t-h3 text-night">{section.heading}</h2>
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
      </main>
      <Footer />
    </>
  );
}
