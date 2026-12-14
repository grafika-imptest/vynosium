// Static output is required by the GitHub Pages preview build.
export const dynamic = "force-static";

import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/seo";
import { PROJECTS } from "@/config/catalog";
import { PATH_LIST } from "@/config/paths";

/**
 * The personal result (/vase-cesta) and the personal offer link
 * (/vase-nabidka/[token]) are deliberately absent — brief kap. 3 keeps
 * them out of the index entirely.
 */
const STATIC_ROUTES = [
  { path: "/test", priority: 1, changeFrequency: "weekly" as const },
  { path: "/nabidka", priority: 0.9, changeFrequency: "daily" as const },
  { path: "/jak-to-funguje", priority: 0.7, changeFrequency: "monthly" as const },
  { path: "/investicni-cesty", priority: 0.8, changeFrequency: "monthly" as const },
  { path: "/financovani", priority: 0.7, changeFrequency: "monthly" as const },
  { path: "/o-vynosiu", priority: 0.6, changeFrequency: "monthly" as const },
  { path: "/ochrana-udaju", priority: 0.2, changeFrequency: "yearly" as const },
  { path: "/cookies", priority: 0.2, changeFrequency: "yearly" as const },
  { path: "/podminky", priority: 0.2, changeFrequency: "yearly" as const },
  { path: "/provozovatel", priority: 0.2, changeFrequency: "yearly" as const },
];

export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date();
  return [
    ...STATIC_ROUTES.map((route) => ({
      url: `${SITE_URL}${route.path}`,
      lastModified: now,
      changeFrequency: route.changeFrequency,
      priority: route.priority,
    })),
    ...PATH_LIST.map((path) => ({
      url: `${SITE_URL}/${path.slug}`,
      lastModified: now,
      changeFrequency: "monthly" as const,
      priority: 0.8,
    })),
    ...PROJECTS.map((project) => ({
      url: `${SITE_URL}/nabidka/${project.slug}`,
      lastModified: new Date(project.dataValidFrom),
      changeFrequency: "weekly" as const,
      priority: 0.7,
    })),
  ];
}
