import Link from "next/link";
import Image from "@/components/ui/Photo";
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
    <div className="shell grid gap-14 py-20 lg:grid-cols-12 lg:gap-10 lg:py-28">
      <div className="lg:col-span-6">
      <span className="pill-tag bg-tint-mint text-night">
        Poptávka přijata
      </span>
      <h1 className="t-display mt-7 text-night">Děkujeme{firstName ? `, ${firstName}` : ""}!</h1>
      <p className="t-lede mt-5 max-w-[56ch] text-ink-muted">
        Vaši poptávku jsme přijali a brzy se vám ozveme. Do e-mailu jsme vám poslali, co vám v testu
        vyšlo, a odkaz na nabídku.
      </p>

      {previewNote ? (
        <p className="mt-8 max-w-[64ch] rounded-card bg-sun-tint px-5 py-4 text-[0.875rem] leading-relaxed text-ink-muted">
          Toto je náhled webu. Poptávka se nikam neodeslala a e-mail nepřišel — v ostrém provozu se
          uloží pro obchodníka a klient dostane výsledek s osobním odkazem.
        </p>
      ) : null}

      <div className="mt-12 flex flex-wrap items-center gap-6">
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
      </div>

      <div className="lg:col-span-5 lg:col-start-8 lg:pt-16">
      <div className="relative mb-3 aspect-[4/3] overflow-hidden rounded-panel bg-peach">
        <Image src="/photo/v5/klice.jpg" alt="Předání klíčů od bytu" fill sizes="(min-width:1024px) 40vw, 100vw" className="object-cover object-[center_40%]" />
        <span className="pill-tag absolute bottom-3 left-3 bg-pure/90 text-night">Ilustrační foto</span>
      </div>
      {hasSummary ? (
        <dl className="flex flex-col gap-3 rounded-panel bg-lavender p-5 sm:p-7">
          {path ? <Summary label="Doporučená cesta" value={path.name} tone="sun" /> : null}
          <Summary
            label="Vybraný projekt"
            value={project ? project.name : "Zatím bez výběru — projdeme nabídku spolu"}
            tone="lavender"
          />
          <div className="rounded-card bg-pure p-5">
            <dt className="text-[0.875rem] font-bold text-ink-muted">Doplňkové služby</dt>
            <dd>
            {services.length > 0 ? (
              <ul className="mt-3 flex flex-wrap gap-2">
                {services.map((key) => (
                  <li
                    key={key}
                    className="rounded-pill bg-sun px-4 py-2 text-[0.875rem] font-bold text-night"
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
            </dd>
          </div>
        </dl>
      ) : null}

      <p className="mt-10 text-[0.875rem] text-ink-muted">
        <Link href="/test" className="underline decoration-line underline-offset-4 hover:decoration-night">
          Zpátky na úvod
        </Link>
      </p>
      </div>
    </div>
  );
}

function Summary({ label, value }: { label: string; value: string; tone?: "sun" | "lavender" }) {
  return (
    <div className="rounded-card bg-pure p-5">
      <dt className="text-[0.875rem] font-bold text-ink-muted">{label}</dt>
      <dd className="mt-2 text-[1.5rem] font-extrabold leading-tight tracking-[-0.025em] text-night">{value}</dd>
    </div>
  );
}
