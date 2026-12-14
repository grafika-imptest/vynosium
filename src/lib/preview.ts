/**
 * Static preview mode (GitHub Pages) — see next.config.ts.
 *
 * There is no server in the preview, so a submitted form keeps only the
 * first name in this browser tab, purely so the thank-you page can greet
 * the visitor. Nothing leaves the browser.
 */
export const IS_STATIC_PREVIEW = process.env.NEXT_PUBLIC_STATIC_PREVIEW === "1";

/** Token used for the personal-offer page in the preview build. */
export const PREVIEW_OFFER_TOKEN = "ukazka";

const KEY = "vynosium.previewLead.v1";

export function savePreviewLead(firstName: string) {
  try {
    window.sessionStorage.setItem(KEY, JSON.stringify({ firstName }));
  } catch {
    // Private mode: the greeting just falls back to a plain "Děkujeme!".
  }
}

export function readPreviewLead(): { firstName: string } | null {
  try {
    const raw = window.sessionStorage.getItem(KEY);
    return raw ? (JSON.parse(raw) as { firstName: string }) : null;
  } catch {
    return null;
  }
}
