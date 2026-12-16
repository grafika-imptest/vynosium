import type { Metadata } from "next";
import { Figtree } from "next/font/google";
import "./globals.css";
import { TestStateProvider } from "@/components/flow/TestStateProvider";
import { MotionProvider, MOTION_BOOT_SCRIPT } from "@/components/motion/MotionProvider";
import { LOADER_BOOT_SCRIPT, PageLoader } from "@/components/brand/PageLoader";
import { jsonLdScript, organizationSchema, SITE_URL, websiteSchema } from "@/lib/seo";

/**
 * Figtree stays the only typeface (brief kap. 4). Version 4 adds the
 * medium weights: large headlines at 500 carry more authority than 800.
 */
const figtree = Figtree({
  variable: "--font-figtree",
  subsets: ["latin", "latin-ext"],
  // 800 only for the wordmark in the logo.
  weight: ["400", "500", "600", "700", "800"],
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
    // The boot script adds a class to <html> before hydration.
    <html lang="cs" className={figtree.variable} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: MOTION_BOOT_SCRIPT }} />
        <script dangerouslySetInnerHTML={{ __html: LOADER_BOOT_SCRIPT }} />
      </head>
      <body>
        <PageLoader />
        <a href="#obsah" className="sr-only focus:not-sr-only">
          Přejít na obsah
        </a>
        <TestStateProvider>{children}</TestStateProvider>
        <MotionProvider />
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
