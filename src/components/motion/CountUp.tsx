"use client";

import { useEffect, useRef, useState } from "react";

const fmt = new Intl.NumberFormat("cs-CZ", { maximumFractionDigits: 0 });

/**
 * A figure that counts up once, when it first scrolls into view. The final
 * value is in the server-rendered HTML, so crawlers, screen readers and
 * reduced-motion visitors always get the real number, never a zero.
 */
export function CountUp({
  value,
  prefix = "",
  suffix = "",
  duration = 1400,
  decimals = 0,
  className = "",
}: {
  value: number;
  prefix?: string;
  suffix?: string;
  duration?: number;
  decimals?: number;
  className?: string;
}) {
  const ref = useRef<HTMLSpanElement>(null);
  const [display, setDisplay] = useState<number>(value);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    let frame = 0;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        observer.disconnect();
        const start = performance.now();
        const tick = (now: number) => {
          const t = Math.min(1, (now - start) / duration);
          const eased = 1 - Math.pow(1 - t, 4);
          setDisplay(value * eased);
          if (t < 1) frame = requestAnimationFrame(tick);
        };
        setDisplay(0);
        frame = requestAnimationFrame(tick);
      },
      { threshold: 0.4 }
    );
    observer.observe(el);
    return () => {
      observer.disconnect();
      cancelAnimationFrame(frame);
    };
  }, [value, duration]);

  const text =
    decimals > 0
      ? new Intl.NumberFormat("cs-CZ", { minimumFractionDigits: decimals, maximumFractionDigits: decimals }).format(display)
      : fmt.format(Math.round(display));

  return (
    <span ref={ref} className={`nums ${className}`} aria-label={`${prefix}${decimals > 0 ? value.toFixed(decimals).replace(".", ",") : fmt.format(value)}${suffix}`}>
      <span aria-hidden>
        {prefix}
        {text}
        {suffix}
      </span>
    </span>
  );
}
