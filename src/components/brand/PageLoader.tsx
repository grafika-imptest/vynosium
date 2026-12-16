"use client";

import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";

/**
 * Page-loading screen: the brand mark builds itself — the tile settles,
 * the roof is drawn, and the sun rises behind it and turns once like a
 * coin (the "výnos"). While the page is still loading the coin keeps
 * turning gently.
 *
 * Shown on every page: on a full load (server-rendered markup, plays
 * before any JS runs) and on every move to another page inside the site
 * (started on the link click, hidden once the new page is in place and
 * the intro has played).
 *
 * LOADER_BOOT_SCRIPT hides it after the first load. If JS never runs, a
 * CSS fallback fades it out after 4 s. With prefers-reduced-motion the
 * mark appears still and the screen is kept short.
 */

const MIN_MS = 1300;
const MIN_MS_REDUCED = 250;

export const LOADER_BOOT_SCRIPT = `(function(){try{
var d=document.documentElement;d.classList.add("vy-js");
var t0=Date.now(),rm=window.matchMedia&&matchMedia("(prefers-reduced-motion: reduce)").matches,min=rm?${MIN_MS_REDUCED}:${MIN_MS};
function done(){setTimeout(function(){d.classList.add("vy-loaded")},Math.max(0,min-(Date.now()-t0)))}
if(document.readyState==="complete")done();else window.addEventListener("load",done);
}catch(e){}})();`;

function minMs() {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches ? MIN_MS_REDUCED : MIN_MS;
}

export function PageLoader() {
  const pathname = usePathname();
  const [run, setRun] = useState(0);
  const shownAt = useRef(0);
  const hideTimer = useRef<number | undefined>(undefined);
  const lastPath = useRef(pathname);

  // Show the screen and restart the animation (re-keying the mark).
  function show() {
    window.clearTimeout(hideTimer.current);
    shownAt.current = Date.now();
    document.documentElement.classList.remove("vy-loaded");
    setRun((n) => n + 1);
  }

  // Start on the click, so the old page is covered before it changes.
  useEffect(() => {
    function onClick(e: MouseEvent) {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const a = (e.target as Element | null)?.closest?.("a");
      if (!a || (a.target && a.target !== "_self") || a.hasAttribute("download")) return;
      const url = new URL(a.href, location.href);
      if (url.origin !== location.origin || url.pathname === location.pathname) return;
      show();
    }
    document.addEventListener("click", onClick, true);
    return () => document.removeEventListener("click", onClick, true);
  }, []);

  // The new page is in place: hide once the intro has had its time.
  useEffect(() => {
    if (pathname === lastPath.current) return;
    lastPath.current = pathname;
    // Back/forward buttons arrive here without a click.
    if (document.documentElement.classList.contains("vy-loaded")) show();
    const wait = Math.max(0, minMs() - (Date.now() - shownAt.current));
    hideTimer.current = window.setTimeout(
      () => document.documentElement.classList.add("vy-loaded"),
      wait,
    );
  }, [pathname]);

  return (
    <div className="vy-loader" aria-hidden="true">
      <div className="vy-loader__inner" key={run}>
        <svg viewBox="0 0 48 48" width="88" height="88" fill="none" className="vy-loader__mark">
          <rect className="vy-loader__tile" width="48" height="48" rx="12.5" fill="var(--coral)" />
          <clipPath id="vy-loader-clip">
            <path d="M0 0H48V33.2L24 22.6L0 33.2Z" />
          </clipPath>
          <g clipPath="url(#vy-loader-clip)">
            <g className="vy-loader__rise">
              <circle className="vy-loader__coin" cx="24" cy="17.4" r="6.6" fill="var(--sun)" />
            </g>
          </g>
          <path
            className="vy-loader__roof"
            d="M10.6 32.6 L24 23.4 L37.4 32.6"
            stroke="var(--night)"
            strokeWidth="3.9"
            strokeLinecap="round"
            strokeLinejoin="round"
            pathLength={1}
          />
        </svg>
        <span className="vy-loader__word">výnosium</span>
      </div>
    </div>
  );
}
