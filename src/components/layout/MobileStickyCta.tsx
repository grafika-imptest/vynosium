"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

/**
 * Sticky bottom action on mobile — brief kap. 4 ("na mobilu stále
 * viditelné hlavní tlačítko") and kap. 13 ("Tlačítko u spodního okraje na
 * mobilu"). Respects the home-indicator safe area.
 *
 * It appears only after the visitor has scrolled past the first screen,
 * so it never covers the hero's own call to action.
 */
export function MobileStickyCta({
  label,
  href,
  targetId,
  note,
}: {
  label: string;
  /** Either a link target… */
  href?: string;
  /** …or an element on this page to scroll to. */
  targetId?: string;
  note?: string;
}) {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const onScroll = () => setVisible(window.scrollY > window.innerHeight * 0.6);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const classes =
    "flex min-h-[52px] w-full items-center justify-center rounded-pill bg-coral px-6 text-[1rem] font-semibold text-night";

  return (
    <div
      aria-hidden={!visible}
      className={`fixed inset-x-0 bottom-0 z-40 border-t border-line bg-white/95 backdrop-blur-sm transition-transform duration-300 lg:hidden ${
        visible ? "translate-y-0" : "translate-y-full"
      }`}
      style={{ paddingBottom: "max(env(safe-area-inset-bottom), 0.75rem)" }}
    >
      <div className="shell flex flex-col gap-1 pt-3">
        {href ? (
          <Link href={href} className={classes} tabIndex={visible ? 0 : -1}>
            {label}
          </Link>
        ) : (
          <button
            type="button"
            tabIndex={visible ? 0 : -1}
            onClick={() => {
              const target = targetId ? document.getElementById(targetId) : null;
              target?.scrollIntoView({ behavior: "smooth", block: "start" });
            }}
            className={classes}
          >
            {label}
          </button>
        )}
        {note ? <p className="text-center text-[0.75rem] text-ink-muted">{note}</p> : null}
      </div>
    </div>
  );
}
