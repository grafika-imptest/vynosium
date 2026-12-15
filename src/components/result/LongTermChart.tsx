"use client";

import { useEffect, useId, useMemo, useRef, useState } from "react";
import { SCENARIOS } from "@/config/model";
import type { ModelParams, ScenarioKey } from "@/lib/model/finance";
import { yearlyPath } from "@/lib/model/path";
import { formatCzkRounded } from "@/lib/format";

/**
 * Long-term development — the last step of the result hierarchy.
 *
 * One line per scenario: what the investor would hold if the flat were
 * sold at the end of each year (lib/model/path.ts; year 10 equals the
 * scenario's ten-year result). The main scenario is the bold line. The
 * others are told apart by dash pattern and direct labels, not by colour,
 * because a projection is not a gain and must not look like one (kap. 9.5).
 *
 * The year can be scrubbed with the pointer or with the slider underneath,
 * which is the keyboard and screen-reader route to the same values.
 */

const STYLE: Record<ScenarioKey, { label: string; width: number; dash?: string; opacity: number }> = {
  favourable: { label: "Cena +2 % ročně", width: 1.5, dash: "6 5", opacity: 0.75 },
  stable: { label: "Stálá cena", width: 3, opacity: 1 },
  adverse: { label: "Cena −1 % ročně", width: 1.5, dash: "3 4", opacity: 0.65 },
  stress: { label: "Horší scénář", width: 2, dash: "0.5 5", opacity: 0.7 },
};
const ORDER: ScenarioKey[] = ["favourable", "stable", "adverse", "stress"];

const PAD = { top: 24, right: 12, bottom: 36, left: 12 };

function signed(value: number) {
  return `${value >= 0 ? "+" : "−"} ${formatCzkRounded(Math.abs(value))}`;
}

export function LongTermChart({ params, tone = "night" }: { params: ModelParams; tone?: "night" | "paper" }) {
  const sliderId = useId();
  const svgRef = useRef<SVGSVGElement>(null);
  const boxRef = useRef<HTMLDivElement>(null);
  const [year, setYear] = useState(params.horizonYears);
  // Drawn at the container's real width, so labels stay at a legible
  // 11 px on a phone instead of being scaled down with the whole chart.
  const [W, setW] = useState(760);
  useEffect(() => {
    const el = boxRef.current;
    if (!el) return;
    const ro = new ResizeObserver(([entry]) => setW(Math.max(280, Math.round(entry.contentRect.width))));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  const H = W < 520 ? 240 : 340;
  const narrow = W < 520;
  const [drawn, setDrawn] = useState(false);

  const series = useMemo(
    () =>
      Object.fromEntries(SCENARIOS.map((s) => [s.key, yearlyPath(params, s)])) as Record<ScenarioKey, number[]>,
    [params]
  );

  const years = params.horizonYears;
  const all = Object.values(series).flat();
  const min = Math.min(0, ...all);
  const max = Math.max(0, ...all);
  const span = max - min || 1;
  const x = (k: number) => PAD.left + (k / years) * (W - PAD.left - PAD.right);
  const y = (v: number) => PAD.top + ((max - v) / span) * (H - PAD.top - PAD.bottom);

  // Draw the lines in once, when the chart scrolls into view.
  useEffect(() => {
    const el = svgRef.current;
    if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setDrawn(true);
      return;
    }
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setDrawn(true);
          io.disconnect();
        }
      },
      { threshold: 0.35 }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const onPointer = (clientX: number) => {
    const rect = svgRef.current?.getBoundingClientRect();
    if (!rect) return;
    const rel = ((clientX - rect.left) / rect.width) * W;
    const k = Math.round(((rel - PAD.left) / (W - PAD.left - PAD.right)) * years);
    setYear(Math.min(years, Math.max(0, k)));
  };

  const dark = tone === "night";
  const ink = dark ? "#f7f3ec" : "#1d1b36";
  const faint = dark ? "rgba(247,243,236,0.18)" : "rgba(29,27,54,0.14)";
  const label = dark ? "rgba(247,243,236,0.55)" : "rgba(29,27,54,0.55)";

  return (
    <figure className="m-0">
      <div ref={boxRef} className="relative">
        <svg
          ref={svgRef}
          viewBox={`0 0 ${W} ${H}`}
          className="block h-auto w-full touch-pan-y"
          role="img"
          aria-labelledby={`${sliderId}-desc`}
          onPointerMove={(e) => onPointer(e.clientX)}
          onPointerDown={(e) => onPointer(e.clientX)}
        >
          {/* Year grid */}
          {Array.from({ length: years + 1 }, (_, k) => (
            <g key={k}>
              <line x1={x(k)} x2={x(k)} y1={PAD.top} y2={H - PAD.bottom} stroke={faint} strokeWidth={k === 0 || k === years ? 1 : 0.5} />
              {narrow && k % 2 === 1 ? null : (
              <text x={x(k)} y={H - 12} textAnchor={k === 0 ? "start" : k === years ? "end" : "middle"} fontSize="11" fill={label} className="nums">
                {k === 0 ? "nákup" : k}
              </text>
              )}
            </g>
          ))}
          {/* Zero line */}
          <line x1={PAD.left} x2={W - PAD.right} y1={y(0)} y2={y(0)} stroke={ink} strokeOpacity={0.45} strokeWidth={1} />
          <text x={PAD.left + 4} y={y(0) - 8} fontSize="11" fill={label}>
            0 Kč
          </text>

          {ORDER.map((key) => {
            const values = series[key];
            const d = values.map((v, k) => `${k === 0 ? "M" : "L"}${x(k).toFixed(1)},${y(v).toFixed(1)}`).join(" ");
            const style = STYLE[key];
            return (
              <path
                key={key}
                d={d}
                fill="none"
                stroke={ink}
                strokeOpacity={style.opacity}
                strokeWidth={style.width}
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeDasharray={style.dash}
                pathLength={style.dash ? undefined : 1}
                style={
                  style.dash
                    ? { opacity: drawn ? 1 : 0, transition: "opacity 900ms 600ms var(--ease-out)" }
                    : {
                        strokeDasharray: 1,
                        strokeDashoffset: drawn ? 0 : 1,
                        transition: "stroke-dashoffset 1600ms var(--ease-out)",
                      }
                }
              />
            );
          })}

          {/* Scrubber */}
          <line x1={x(year)} x2={x(year)} y1={PAD.top - 8} y2={H - PAD.bottom} stroke={ink} strokeOpacity={0.6} strokeWidth={1} />
          {ORDER.map((key) => (
            <circle
              key={key}
              cx={x(year)}
              cy={y(series[key][year])}
              r={key === "stable" ? 5.5 : 3.5}
              fill={key === "stable" ? "var(--sun)" : ink}
              stroke={dark ? "#1d1b36" : "#f7f3ec"}
              strokeWidth={2}
            />
          ))}
        </svg>
      </div>

      <div className="mt-5 flex items-center gap-4">
        <label htmlFor={sliderId} className="t-label shrink-0" style={{ color: label }}>
          Rok
        </label>
        <input
          id={sliderId}
          type="range"
          min={0}
          max={years}
          step={1}
          value={year}
          onChange={(e) => setYear(Number(e.target.value))}
          aria-valuetext={year === 0 ? "v den nákupu" : `po ${year}. roce`}
          className={`v4-range w-full ${dark ? "v4-range-dark" : ""}`}
        />
        <span className="nums w-16 shrink-0 text-right text-[0.9375rem] font-medium" style={{ color: ink }}>
          {year === 0 ? "nákup" : `${year}. rok`}
        </span>
      </div>

      <figcaption id={`${sliderId}-desc`} className="mt-6">
        <p className="sr-only">
          Vývoj výsledku při prodeji bytu na konci každého roku, pro čtyři scénáře vývoje ceny.
        </p>
        <dl className="grid grid-cols-2 gap-px overflow-hidden sm:grid-cols-4" style={{ background: faint }}>
          {ORDER.map((key) => {
            const style = STYLE[key];
            const value = series[key][year];
            return (
              <div key={key} className={dark ? "bg-night px-4 py-4" : "bg-white px-4 py-4"}>
                <dt className="flex items-center gap-2.5 text-[0.75rem]" style={{ color: label }}>
                  <svg width="22" height="6" aria-hidden>
                    <line x1="1" x2="21" y1="3" y2="3" stroke={ink} strokeOpacity={style.opacity} strokeWidth={Math.max(1.5, style.width)} strokeDasharray={style.dash} strokeLinecap="round" />
                  </svg>
                  {style.label}
                </dt>
                <dd
                  className={`nums mt-2 text-[1.125rem] tracking-[-0.02em] ${key === "stable" ? "font-semibold" : "font-normal"}`}
                  style={{ color: key === "stable" && dark ? "var(--sun)" : ink }}
                >
                  {signed(value)}
                </dd>
              </div>
            );
          })}
        </dl>
        <p className="mt-4 text-[0.75rem] leading-relaxed" style={{ color: label }}>
          Hodnota při prodeji na konci zvoleného roku: nájmy po splátkách a nákladech, plus čistý výnos z prodeje,
          minus zůstatek hypotéky a vaše vložené peníze. V den nákupu je výsledek záporný o vstupní a prodejní náklady.
        </p>
      </figcaption>

      <style jsx>{`
        .v4-range {
          appearance: none;
          height: 24px;
          background: transparent;
          cursor: pointer;
        }
        .v4-range::-webkit-slider-runnable-track {
          height: 1px;
          background: ${faint};
        }
        .v4-range::-moz-range-track {
          height: 1px;
          background: ${faint};
        }
        .v4-range::-webkit-slider-thumb {
          appearance: none;
          width: 18px;
          height: 18px;
          margin-top: -9px;
          border-radius: 999px;
          background: ${ink};
          border: 3px solid ${dark ? "#1d1b36" : "#f7f3ec"};
          box-shadow: 0 0 0 1px ${ink};
        }
        .v4-range::-moz-range-thumb {
          width: 14px;
          height: 14px;
          border-radius: 999px;
          background: ${ink};
          border: 3px solid ${dark ? "#1d1b36" : "#f7f3ec"};
        }
      `}</style>
    </figure>
  );
}
