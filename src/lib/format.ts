/**
 * cs-CZ number formatting. Non-breaking thousands separator, decimal
 * comma, always Intl.NumberFormat('cs-CZ') — never a manual string.
 */

const czFormatter = new Intl.NumberFormat("cs-CZ", { maximumFractionDigits: 0 });
const czDecimalFormatter = new Intl.NumberFormat("cs-CZ", { maximumFractionDigits: 1 });

export function formatCzk(value: number): string {
  return `${czFormatter.format(Math.round(value))} Kč`;
}

/**
 * Headline model figures are shown to the nearest thousand, the way the
 * brief's own mockups do ("+ 408 000 Kč"). The exact value stays in the
 * engine and in the assumptions, so precision is never lost — only the
 * false impression that a ten-year projection is accurate to the crown.
 */
export function formatCzkRounded(value: number, step = 1_000): string {
  return formatCzk(Math.round(value / step) * step);
}

/** For very large sums, e.g. "2,4 mld. Kč" */
export function formatCzkBillions(value: number): string {
  const billions = value / 1_000_000_000;
  return `${czDecimalFormatter.format(billions)} mld. Kč`;
}

export function formatPercent(value: number, decimals = 1): string {
  const formatter = new Intl.NumberFormat("cs-CZ", {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  });
  return `${formatter.format(value)} %`;
}

export function formatNumber(value: number): string {
  return czFormatter.format(Math.round(value));
}

export function formatYears(value: number): string {
  const rem10 = value % 10;
  const rem100 = value % 100;
  let unit = "let";
  if (rem10 === 1 && rem100 !== 11) unit = "rok";
  else if (rem10 >= 2 && rem10 <= 4 && (rem100 < 12 || rem100 > 14)) unit = "roky";
  return `${value} ${unit}`;
}

/**
 * Monthly remainder — brief kap. 9.5. A positive amount keeps the "+" and
 * may be shown in green; a negative one is phrased as topping up, carries
 * the minus sign and must stay neutral in colour.
 */
export function formatSignedCzk(value: number): {
  text: string;
  positive: boolean;
  /** "Měsíčně vám zbývá" vs "Měsíčně doplácíte". */
  verb: string;
} {
  const rounded = Math.round(value);
  const positive = rounded >= 0;
  return {
    // Space after the sign, to match how the headline figures are set.
    text: `${positive ? "+" : "−"} ${czFormatter.format(Math.abs(rounded))} Kč`,
    positive,
    verb: positive ? "Měsíčně vám zbývá" : "Měsíčně doplácíte",
  };
}

/** Compact millions for the live recalculation under question 2. */
export function formatMillions(value: number): string {
  return `${czDecimalFormatter.format(value / 1_000_000)} mil. Kč`;
}

export function formatMonths(value: number): string {
  const rem10 = value % 10;
  const rem100 = value % 100;
  let unit = "měsíců";
  if (rem10 === 1 && rem100 !== 11) unit = "měsíc";
  else if (rem10 >= 2 && rem10 <= 4 && (rem100 < 12 || rem100 > 14)) unit = "měsíce";
  return `${value} ${unit}`;
}
