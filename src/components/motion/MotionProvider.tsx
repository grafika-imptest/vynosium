"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";
import { ensureGsapRegistered, gsap, prefersReducedMotion, ScrollTrigger } from "@/lib/motion";

/**
 * Site-wide scroll motion, deliberately small:
 *
 *  [data-reveal]          fades and lifts in once, when it enters the view
 *  [data-reveal-delay=n]  staggers it by n × 80 ms
 *  [data-parallax]        drifts an image a few percent against the scroll
 *
 * The hidden starting state only applies once <html> carries `js-motion`,
 * which an inline script in the layout sets before first paint — and takes
 * back after three seconds if this component never reports ready. So a
 * failed script or reduced motion can never leave content invisible.
 */
export function MotionProvider() {
  const pathname = usePathname();

  useEffect(() => {
    const html = document.documentElement;
    if (prefersReducedMotion()) {
      html.classList.remove("js-motion");
      return;
    }
    ensureGsapRegistered();
    html.classList.add("motion-ready");

    const ctx = gsap.context(() => {
      const items = gsap.utils.toArray<HTMLElement>("[data-reveal]:not([data-revealed])");
      items.forEach((el) => {
        el.setAttribute("data-revealed", "");
        const delay = Number(el.dataset.revealDelay ?? 0) * 0.08;
        gsap.to(el, {
          opacity: 1,
          y: 0,
          duration: 1.1,
          delay,
          ease: "expo.out",
          scrollTrigger: { trigger: el, start: "top 88%", once: true },
        });
      });

      gsap.utils.toArray<HTMLElement>("[data-parallax]").forEach((el) => {
        gsap.fromTo(
          el,
          { yPercent: -6 },
          {
            yPercent: 6,
            ease: "none",
            scrollTrigger: { trigger: el.parentElement ?? el, start: "top bottom", end: "bottom top", scrub: true },
          }
        );
      });
    });

    // Layout may still shift as images and fonts land.
    const refresh = window.setTimeout(() => ScrollTrigger.refresh(), 400);
    return () => {
      window.clearTimeout(refresh);
      ctx.revert();
    };
  }, [pathname]);

  return null;
}

/** Inline, before paint: arm the reveal state, with a safety release. */
export const MOTION_BOOT_SCRIPT = `(function(){try{if(window.matchMedia('(prefers-reduced-motion: reduce)').matches)return;var h=document.documentElement;h.classList.add('js-motion');setTimeout(function(){if(!h.classList.contains('motion-ready'))h.classList.remove('js-motion');},3000);}catch(e){}})();`;
