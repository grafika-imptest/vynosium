import Link from "next/link";
import { CompactHeader } from "@/components/layout/CompactHeader";
import { Footer } from "@/components/layout/Footer";
import { Button } from "@/components/ui/primitives";
import { PATHS } from "@/config/paths";
import { SERVICES } from "@/config/catalog";
import { projectBySlug } from "@/lib/offer";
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
  const firstName = lead?.contact.name.trim().split(/\s+/)[0] ?? null;
  const path = lead?.routing ? PATHS[lead.routing.main] : null;
  const project = lead?.selection.projectSlug ? projectBySlug(lead.selection.projectSlug) : null;

  return (
    <>
      <CompactHeader />
      <main id="obsah">
        <div className="shell py-16 lg:py-24">
          <span className="inline-flex items-center rounded-pill bg-tint-mint px-4 py-2 text-[0.875rem] font-bold text-night">
            Poptávka přijata
          </span>
          <h1 className="t-display mt-5 text-night">
            Děkujeme{firstName ? `, ${firstName}` : ""}!
          </h1>
          <p className="t-lede mt-5 max-w-[56ch] text-ink-muted">
            Vaši poptávku jsme přijali a brzy se vám ozveme. Do e-mailu jsme vám poslali, co vám v
            testu vyšlo, a odkaz na nabídku.
          </p>

          {lead ? (
            <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:max-w-[58rem]">
              {path ? (
                <Summary label="Doporučená cesta" value={path.name} tone="sun" />
              ) : null}
              <Summary
                label="Vybraný projekt"
                value={project ? project.name : "Zatím bez výběru — projdeme nabídku spolu"}
                tone="lavender"
              />
              <div className="rounded-card bg-peach p-6 sm:col-span-2">
                <p className="t-label text-night/60">Doplňkové služby</p>
                {lead.selection.services.length > 0 ? (
                  <ul className="mt-3 flex flex-wrap gap-2">
                    {lead.selection.services.map((key) => (
                      <li
                        key={key}
                        className="rounded-pill bg-white px-4 py-2 text-[0.875rem] font-bold text-night"
                      >
                        {SERVICES[key].short}
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="mt-2 text-[0.9375rem] text-ink-muted">
                    Žádné jste nezaškrtli — probereme je při hovoru.
                  </p>
                )}
              </div>
            </div>
          ) : null}

          <div className="mt-10 flex flex-wrap gap-3">
            {odkaz ? (
              <Button href={`/vase-nabidka/${odkaz}`}>Zobrazit moji nabídku</Button>
            ) : null}
            <Button href="/nabidka" variant="outline">
              Projít další projekty
            </Button>
          </div>

          {!lead && odkaz ? (
            <p className="mt-8 max-w-[56ch] text-[0.9375rem] text-ink-muted">
              Odkaz na nabídku už není platný. Napište nám a pošleme vám ho znovu.
            </p>
          ) : null}

          <p className="mt-12 text-[0.875rem] text-ink-muted">
            <Link href="/test" className="underline underline-offset-4">
              Zpátky na úvod
            </Link>
          </p>
        </div>
      </main>
      <Footer />
    </>
  );
}

function Summary({
  label,
  value,
  tone,
}: {
  label: string;
  value: string;
  tone: "sun" | "lavender";
}) {
  return (
    <div className={`rounded-card p-6 ${tone === "sun" ? "bg-sun" : "bg-lavender"}`}>
      <p className="t-label text-night/60">{label}</p>
      <p className="t-h4 mt-2 text-night">{value}</p>
    </div>
  );
}
