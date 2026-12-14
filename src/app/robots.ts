// Static output is required by the GitHub Pages preview build.
export const dynamic = "force-static";

import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/seo";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      // kap. 3 — the personal result and the personal offer are never indexed.
      disallow: ["/vase-cesta", "/vase-nabidka/", "/dekujeme"],
    },
    sitemap: `${SITE_URL}/sitemap.xml`,
  };
}
