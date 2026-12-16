/**
 * Page-loading splash: the brand mark builds itself — the tile settles,
 * the roof is drawn, and the sun rises behind it and turns once like a
 * coin (the "výnos"). While the page is still loading the coin keeps
 * turning gently.
 *
 * Plain CSS on server-rendered markup, so it shows before any JS runs.
 * LOADER_BOOT_SCRIPT hides it once the page has loaded (after the intro
 * has played), and only on the first page of a browser session. If the
 * script never runs, a CSS fallback fades it out after 4 s. With
 * prefers-reduced-motion the mark appears still and fades quickly.
 */

export const LOADER_BOOT_SCRIPT = `(function(){try{
var d=document.documentElement,k="vy-loader-seen";
if(sessionStorage.getItem(k)){d.classList.add("vy-loader-skip");return}
sessionStorage.setItem(k,"1");
var t0=Date.now(),rm=window.matchMedia&&matchMedia("(prefers-reduced-motion: reduce)").matches,min=rm?250:1500;
function done(){setTimeout(function(){d.classList.add("vy-loaded")},Math.max(0,min-(Date.now()-t0)))}
if(document.readyState==="complete")done();else window.addEventListener("load",done);
}catch(e){}})();`;

export function PageLoader() {
  return (
    <div className="vy-loader" aria-hidden="true">
      <div className="vy-loader__inner">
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
