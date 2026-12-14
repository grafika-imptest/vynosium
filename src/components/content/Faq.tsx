import type { FaqItem } from "@/config/faq";

/**
 * Plain disclosure list — native <details> so it works without JS and is
 * keyboard-operable by default (kap. 13).
 */
export function Faq({
  items,
  title = "Časté otázky",
  tone = "white",
}: {
  items: FaqItem[];
  title?: string;
  tone?: "white" | "lavender";
}) {
  if (items.length === 0) return null;
  return (
    <section className={tone === "lavender" ? "bg-lavender" : "bg-white"}>
      <div className="shell section-y">
        <h2 className="t-h2 text-night">{title}</h2>
        <div className="mt-10 max-w-[76ch] border-t border-line">
          {items.map((item) => (
            <details key={item.q} className="group border-b border-line">
              <summary className="flex min-h-[64px] cursor-pointer list-none items-center justify-between gap-6 py-5 text-[1.0625rem] font-bold text-night">
                {item.q}
                <span
                  aria-hidden
                  className="relative flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-lavender"
                >
                  <span className="absolute h-0.5 w-3.5 rounded-pill bg-night" />
                  <span className="absolute h-3.5 w-0.5 rounded-pill bg-night transition-transform duration-200 group-open:scale-y-0" />
                </span>
              </summary>
              <p className="pb-6 pr-12 text-[1rem] leading-relaxed text-ink-muted">{item.a}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}
