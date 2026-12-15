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
      <div className="shell section-y grid gap-10 lg:grid-cols-12">
        <h2 className="t-h2 text-night lg:col-span-4">{title}</h2>
        <div className="border-t border-night lg:col-span-7 lg:col-start-6">
          {items.map((item) => (
            <details key={item.q} className="group border-b border-line">
              <summary className="flex min-h-[72px] cursor-pointer list-none items-center justify-between gap-6 py-6 text-[1.1875rem] font-medium tracking-[-0.015em] text-night transition-colors hover:text-ink-muted">
                {item.q}
                <span
                  aria-hidden
                  className="relative flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-line transition-colors group-open:border-night"
                >
                  <span className="absolute h-px w-3 bg-night" />
                  <span className="absolute h-3 w-px bg-night transition-transform duration-300 group-open:scale-y-0" />
                </span>
              </summary>
              <p className="max-w-[60ch] pb-7 pr-12 text-[1.0625rem] leading-relaxed text-ink-muted">{item.a}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}
