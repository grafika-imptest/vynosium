import type { Metadata } from "next";
import { SITE } from "@/config/site";

export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL ?? SITE.url).replace(/\/$/, "");

export function pageMetadata({
  title,
  description,
  path,
  noindex = false,
}: {
  title: string;
  description: string;
  path: string;
  noindex?: boolean;
}): Metadata {
  const url = `${SITE_URL}${path}`;
  return {
    title,
    description,
    alternates: { canonical: url },
    openGraph: {
      title,
      description,
      url,
      siteName: SITE.name,
      locale: "cs_CZ",
      type: "website",
    },
    // kap. 3 — the personal result and the personal offer are never indexed.
    robots: noindex
      ? { index: false, follow: false, nocache: true, googleBot: { index: false, follow: false } }
      : undefined,
  };
}

export function jsonLdScript(data: object) {
  return { __html: JSON.stringify(data) };
}

export function organizationSchema() {
  return {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: SITE.name,
    url: SITE_URL,
    logo: `${SITE_URL}/brand/logo-horizontal-color.svg`,
    description:
      "Výnosium zprostředkovává investiční byty ze skupin Real Luxembourg a Český Fond Bydlení.",
  };
}

export function websiteSchema() {
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: SITE.name,
    url: SITE_URL,
    inLanguage: "cs-CZ",
  };
}
