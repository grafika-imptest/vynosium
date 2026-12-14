import type { NextConfig } from "next";

/**
 * Two build modes.
 *
 * SERVER (default) — the real product. The brief needs a server: the form
 * reports success only after the lead is stored (kap. 10.3), the personal
 * link restores a result from a token that carries no data (kap. 3), and
 * personal pages are excluded from indexing by header.
 *
 * STATIC PREVIEW (VYNOSIUM_STATIC=1) — a static export for GitHub Pages,
 * where the client clicks through all versions side by side. There is no
 * server there, so the form only demonstrates the journey and says so.
 *
 * The routes that exist only in one mode are told apart by file name:
 *   page.srv.tsx / route.srv.ts  -> server build only
 *   page.pre.tsx                 -> static preview only
 * Next only treats a file as a page when the part before the extension is
 * exactly "page", so each mode simply does not see the other's files.
 */
const STATIC_PREVIEW = process.env.VYNOSIUM_STATIC === "1";
const BASE_PATH = process.env.NEXT_PUBLIC_BASE_PATH ?? "";

const shared: NextConfig = {
  eslint: {
    // eslint-config-next@15 vs eslint@9.39 is a known version mismatch in
    // this scaffold; `tsc --noEmit` is the enforced correctness gate.
    ignoreDuringBuilds: true,
  },
};

const nextConfig: NextConfig = STATIC_PREVIEW
  ? {
      ...shared,
      output: "export",
      basePath: BASE_PATH || undefined,
      trailingSlash: true,
      pageExtensions: ["tsx", "ts", "pre.tsx", "pre.ts"],
      // No image API on static hosting.
      images: { unoptimized: true },
      env: { NEXT_PUBLIC_STATIC_PREVIEW: "1" },
    }
  : {
      ...shared,
      pageExtensions: ["tsx", "ts", "srv.tsx", "srv.ts"],
      images: { formats: ["image/avif", "image/webp"] },
    };

export default nextConfig;
