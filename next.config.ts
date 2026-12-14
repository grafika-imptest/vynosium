import type { NextConfig } from "next";

/**
 * The previous proposal was a static export on GitHub Pages. The new brief
 * cannot be served that way:
 *
 *  - kap. 10.3 wants the form to report success only after the server has
 *    accepted and stored the lead, with a queue when the CRM is down.
 *  - kap. 3 wants /vase-nabidka/[token] to restore a result from a random
 *    token that "nic nevypovídá" — a token carrying no data needs storage
 *    behind it.
 *  - kap. 3 wants the personal result excluded from indexing by header.
 *
 * So this is a normal Next.js server app again. Deployment has to move off
 * GitHub Pages to any Node host; see README.
 */
const nextConfig: NextConfig = {
  images: {
    formats: ["image/avif", "image/webp"],
  },
  eslint: {
    // eslint-config-next@15 vs eslint@9.39 is a known version mismatch in
    // this scaffold; `tsc --noEmit` is the enforced correctness gate.
    ignoreDuringBuilds: true,
  },
};

export default nextConfig;
