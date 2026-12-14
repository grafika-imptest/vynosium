import Link from "next/link";
import { BrandLogo } from "@/components/brand/BrandLogo";

/**
 * Compact header for the test and the result — brief kap. 3: the brand and
 * a way back to the answers, nothing else competing with the result.
 */
export function CompactHeader({ editHref = "/test" }: { editHref?: string }) {
  return (
    <header className="border-b border-line/70 bg-white">
      <div className="shell flex h-[72px] items-center justify-between gap-6">
        <BrandLogo size={36} />
        <Link
          href={editHref}
          className="min-h-[44px] rounded-pill px-3 text-[0.9375rem] font-bold text-night underline underline-offset-4 hover:text-coral-deep"
        >
          Upravit odpovědi
        </Link>
      </div>
    </header>
  );
}
