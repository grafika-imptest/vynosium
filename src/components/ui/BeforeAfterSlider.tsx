"use client";

import { useCallback, useRef, useState } from "react";
import Image from "@/components/ui/Photo";

/**
 * Drag (or arrow-key) comparison of a realisation before and after the
 * work. The handle is a real slider for keyboard and screen-reader users.
 */
export function BeforeAfterSlider({
  before,
  after,
  alt,
  className = "",
}: {
  before: string;
  after: string;
  alt: string;
  className?: string;
}) {
  const box = useRef<HTMLDivElement>(null);
  const [split, setSplit] = useState(52);
  const dragging = useRef(false);

  const fromPointer = useCallback((clientX: number) => {
    const rect = box.current?.getBoundingClientRect();
    if (!rect) return;
    setSplit(Math.min(100, Math.max(0, ((clientX - rect.left) / rect.width) * 100)));
  }, []);

  return (
    <div
      ref={box}
      className={`relative aspect-[4/3] w-full touch-pan-y sm:aspect-[16/10] lg:aspect-[2/1] select-none overflow-hidden rounded-photo bg-lavender ${className}`}
      onPointerDown={(e) => {
        dragging.current = true;
        (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
        fromPointer(e.clientX);
      }}
      onPointerMove={(e) => dragging.current && fromPointer(e.clientX)}
      onPointerUp={() => (dragging.current = false)}
      onPointerCancel={() => (dragging.current = false)}
    >
      <Image src={after} alt={`${alt} — po`} fill sizes="(max-width: 1023px) 100vw, 60vw" className="object-cover" />
      <div className="absolute inset-0" style={{ clipPath: `inset(0 ${100 - split}% 0 0)` }}>
        <Image src={before} alt={`${alt} — před`} fill sizes="(max-width: 1023px) 100vw, 60vw" className="object-cover" />
      </div>

      <span className="t-label absolute left-4 top-4 rounded-pill bg-night/80 px-3 py-1.5 text-white">Před</span>
      <span className="t-label absolute right-4 top-4 rounded-pill bg-pure/90 px-3 py-1.5 text-night">Po</span>

      <div className="pointer-events-none absolute inset-y-0" style={{ left: `${split}%` }} aria-hidden>
        <div className="absolute inset-y-0 -translate-x-1/2 border-l border-white/90" />
        <div className="absolute top-1/2 flex h-12 w-12 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-pure text-night shadow-[var(--shadow-float)]">
          <svg width="20" height="12" viewBox="0 0 20 12" fill="none">
            <path d="M6 1L1 6l5 5M14 1l5 5-5 5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </div>
      </div>

      <input
        type="range"
        min={0}
        max={100}
        value={Math.round(split)}
        onChange={(e) => setSplit(Number(e.target.value))}
        aria-label={`${alt}: posunutím porovnáte stav před a po`}
        className="absolute inset-x-0 bottom-0 h-10 w-full cursor-ew-resize opacity-0"
      />
    </div>
  );
}
