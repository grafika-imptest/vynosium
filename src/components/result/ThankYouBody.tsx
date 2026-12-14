import Link from "next/link";
import { Button } from "@/components/ui/primitives";
import { PATHS, type PathKey } from "@/config/paths";
import { SERVICES, type ServiceKey } from "@/config/catalog";
import { projectBySlug } from "@/lib/offer";

/**
 * Body of /dekujeme — brief kap. 10.4. Pure presentation, so the server
 * build (data from the lead store) and the static preview (data from the
 * visitor's session) render exactly the same page.
 */
export function ThankYouBody({
  firstName,
  pathKey,
  projectSlug,
  services,
  offerHref,
  hasSummary,
  linkExpired = false,
  previewNote = false,
}: {
  firstName: string | null;
  pathKey: PathKey | null;
  projectSlug: string | null;
  services: ServiceKey[];
  offerHref: string | null;
  hasSummary: boolean;
  linkExpired?: boolean;
  previewNote?: boolean;
}) {
  const path = pathKey ? PATHS[pathKey] : null;
  const project = projectSlug ? projectBySlug(projectSlug) : null;

  return (
    <div className="shell py-16 lg:py-24">
      <span className="inline-flex items-center rounded-pill bg-tint-mint px-4 py-2 text-[0.875rem] font-bold text-night">
        Poptávka přijata
      </span>
      <h1 className="t-display mt-5 text-night">Děkujeme{firstName ? `, ${firstName}` : ""}!</h1>
      <p className="t-lede mt-5 max-w-[56ch] text-ink-muted">
        Vaši poptávku jsme přijali a brzy se vám ozveme. Do e-mailu jsme vám poslali, co vám v testu
        vyšlo, a odkaz na nabídku.
      </p>

      {previewNote ? (
        <p className="mt-6 max-w-[64ch] rounded-chip bg-tint-sun px-4 py-3 text-[0.875rem] leading-relaxed text-night">
          Toto je náhled webu. Poptávka se nikam neodeslala a e-mail nepřišel — v ostrém provozu se
          uloží pro obchodníka a klient dostane výsledek s osobním odkazem.
        </p>
      ) : null}

      {hasSummary ? (
        <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:max-w-[58rem]">
          {path ? <Summary label="Doporučená cesta" value={path.name} tone="sun" /> : null}
          <Summary
            label="Vybraný projekt"
            value={project ? project.name : "Zatím bez výběru — projdeme nabídku spolu"}
            tone="lavender"
          />
          <div className="rounded-card bg-peach p-6 sm:col-span-2">
            <p className="t-label text-night/60">Doplňkové služby</p>
            {services.length > 0 ? (
              <ul className="mt-3 flex flex-wrap gap-2">
                {services.map((key) => (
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
        {offerHref ? <Button href={offerHref}>Zobrazit moji nabídku</Button> : null}
        <Button href="/nabidka" variant="outline">
          Projít další projekty
        </Button>
      </div>

      {linkExpired ? (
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
  );
}

function Summary({ label, value, tone }: { label: string; value: string; tone: "sun" | "lavender" }) {
  return (
    <div className={`rounded-card p-6 ${tone === "sun" ? "bg-sun" : "bg-lavender"}`}>
      <p className="t-label text-night/60">{label}</p>
      <p className="t-h4 mt-2 text-night">{value}</p>
    </div>
  );
}
