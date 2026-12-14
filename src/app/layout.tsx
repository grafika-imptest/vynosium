import type { Metadata } from "next";
import { Figtree } from "next/font/google";
import "./globals.css";
import { TestStateProvider } from "@/components/flow/TestStateProvider";
import { jsonLdScript, organizationSchema, SITE_URL, websiteSchema } from "@/lib/seo";

/** Brief kap. 4: Figtree, ExtraBold 800 / Bold 700 / Regular 400, Czech diacritics. */
const figtree = Figtree({
  variable: "--font-figtree",
  subsets: ["latin", "latin-ext"],
  weight: ["400", "700", "800"],
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "Výnosium — nechte byt vydělávat za vás",
    template: "%s | Výnosium",
  },
  description:
    "Za minutu si spočítáte, kolik by vám investiční byt vynášel. Výběr, rekonstrukci i nájemníka zařídíme my.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="cs" className={figtree.variable}>
      <body>
        <a href="#obsah" className="sr-only focus:not-sr-only">
          Přejít na obsah
        </a>
        <TestStateProvider>{children}</TestStateProvider>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={jsonLdScript(organizationSchema())}
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={jsonLdScript(websiteSchema())}
        />
      </body>
    </html>
  );
}
