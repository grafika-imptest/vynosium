import { formatCzk } from "@/lib/format";

/**
 * The monthly breakdown as one bar made of the rent: payment, costs and
 * what is left. Taken from the identity sheet (kap. 4, Ukázka 2) — it
 * says more in one line than a four-row table, and it keeps "kolik
 * zůstává" visually tied to where it comes from.
 *
 * When the remainder is negative the bar shows the shortfall hatched past
 * the rent instead of a green surplus (kap. 9.5).
 */
export function MonthlyBar({
  rent,
  payment,
  costs,
  tone = "light",
  showLegend = true,
}: {
  rent: number;
  payment: number;
  costs: number;
  tone?: "light" | "dark";
  showLegend?: boolean;
}) {
  const remainder = rent - payment - costs;
  const scale = Math.max(rent, payment + costs);
  const pct = (value: number) => `${Math.max(0, (value / scale) * 100)}%`;

  const paymentColor = tone === "dark" ? "var(--tint-lavender)" : "var(--night)";
  const costsColor = tone === "dark" ? "#6f6a9c" : "var(--tint-lavender)";
  const remainderColor = "var(--coral)";

  return (
    <div>
      <div
        className="flex h-2.5 w-full overflow-hidden rounded-pill"
        style={{ background: tone === "dark" ? "rgba(255,255,255,.12)" : "var(--lavender)" }}
        role="img"
        aria-label={`Z nájmu ${formatCzk(rent)} jde ${formatCzk(payment)} na splátku a ${formatCzk(
          costs
        )} na náklady; ${remainder >= 0 ? "zůstává" : "chybí"} ${formatCzk(Math.abs(remainder))}.`}
      >
        <span style={{ width: pct(payment), background: paymentColor }} />
        <span style={{ width: pct(costs), background: costsColor }} />
        {remainder > 0 ? <span style={{ width: pct(remainder), background: remainderColor }} /> : null}
      </div>

      {showLegend ? (
        <ul
          className={`mt-3 flex flex-col gap-1.5 text-[0.875rem] ${
            tone === "dark" ? "text-white/80" : "text-ink-muted"
          }`}
        >
          <LegendRow color={paymentColor} label="splátka" value={formatCzk(payment)} tone={tone} />
          <LegendRow color={costsColor} label="správa a rezerva" value={formatCzk(costs)} tone={tone} />
          <LegendRow
            color={remainderColor}
            label={remainder >= 0 ? "vám zůstane" : "doplácíte"}
            value={formatCzk(Math.abs(remainder))}
            strong
            tone={tone}
          />
        </ul>
      ) : null}
    </div>
  );
}

function LegendRow({
  color,
  label,
  value,
  strong = false,
  tone,
}: {
  color: string;
  label: string;
  value: string;
  strong?: boolean;
  tone: "light" | "dark";
}) {
  return (
    <li className="flex items-center gap-2">
      <span aria-hidden className="h-2.5 w-2.5 shrink-0 rounded-full" style={{ background: color }} />
      <span className={strong ? (tone === "dark" ? "font-bold text-white" : "font-bold text-night") : ""}>
        {label} <span className="tabular-nums">{value}</span>
      </span>
    </li>
  );
}
