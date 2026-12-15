import Link from "next/link";
import { BrandLogo } from "@/components/brand/BrandLogo";

/**
 * Compact header for the test and the result — brief kap. 3: the brand and
 * a way back to the answers, nothing else competing with the result.
 */
export function CompactHeader({ editHref = "/test" }: { editHref?: string }) {
  return (
    <header className="sticky top-0 z-40 border-b border-line bg-white/92 backdrop-blur-md">
      <div className="shell flex h-[72px] items-center justify-between gap-6">
        <BrandLogo size={32} />
        <Link
          href={editHref}
          className="link-draw inline-flex min-h-[44px] items-center text-[0.875rem] font-medium text-night"
        >
          Upravit odpovědi
        </Link>
      </div>
    </header>
  );
}
