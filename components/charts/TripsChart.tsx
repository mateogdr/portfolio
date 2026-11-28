"use client";

import { useMemo, useRef, useState } from "react";
import { motion, useInView } from "framer-motion";
import { bicimadDailyTrips, bicimadStart } from "@/lib/bicimad";
import { cn } from "@/lib/utils";

const MAX = 90000;
const fmt = new Intl.NumberFormat("en-US");

function dateAt(i: number) {
  const d = new Date(`${bicimadStart}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + i);
  return d;
}

function label(d: Date) {
  return d.toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });
}

/**
 * Real daily BiciMAD trips (973 days) from the BiciMAD project, drawn as a
 * faint daily line plus a 7-day average that animates in when visible.
 * Hover (or touch) shows the exact day.
 */
export function TripsChart({
  compact = false,
  className,
}: {
  compact?: boolean;
  className?: string;
}) {
  const W = 800;
  const H = compact ? 230 : 300;
  const pad = { l: compact ? 6 : 40, r: 10, t: 22, b: 24 };
  const data = bicimadDailyTrips;
  const n = data.length;

  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, margin: "-40px" });
  const [hover, setHover] = useState<number | null>(null);

  const x = (i: number) => pad.l + (i / (n - 1)) * (W - pad.l - pad.r);
  const y = (v: number) => pad.t + (1 - v / MAX) * (H - pad.t - pad.b);

  const { daily, avg, area, avgValues, peak, years } = useMemo(() => {
    const avgValues = data.map((_, i) => {
      const from = Math.max(0, i - 6);
      const slice = data.slice(from, i + 1);
      return slice.reduce((a, b) => a + b, 0) / slice.length;
    });
    const line = (vals: number[]) =>
      vals.map((v, i) => `${i ? "L" : "M"}${x(i).toFixed(1)},${y(v).toFixed(1)}`).join("");
    const avg = line(avgValues);
    const area = `${avg}L${x(n - 1)},${y(0)}L${x(0)},${y(0)}Z`;
    const peakIdx = data.indexOf(Math.max(...data));
    const years = data
      .map((_, i) => dateAt(i))
      .map((d, i) => ({ d, i }))
      .filter(({ d }) => d.getUTCMonth() === 0 && d.getUTCDate() === 1)
      .map(({ d, i }) => ({ i, year: d.getUTCFullYear() }));
    return { daily: line(data), avg, area, avgValues, peak: peakIdx, years };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [compact]);

  const onMove = (clientX: number) => {
    const box = ref.current?.getBoundingClientRect();
    if (!box) return;
    const px = ((clientX - box.left) / box.width) * W;
    const i = Math.round(((px - pad.l) / (W - pad.l - pad.r)) * (n - 1));
    setHover(Math.min(n - 1, Math.max(0, i)));
  };

  return (
    <div
      ref={ref}
      className={cn("relative select-none", className)}
      onMouseMove={(e) => onMove(e.clientX)}
      onMouseLeave={() => setHover(null)}
      onTouchMove={(e) => onMove(e.touches[0].clientX)}
      onTouchEnd={() => setHover(null)}
    >
      <svg
        viewBox={`0 0 ${W} ${H}`}
        className="h-auto w-full overflow-visible"
        role="img"
        aria-label="Daily BiciMAD trips from February 2024 to September 2026, rising from about 20,000 to over 60,000 a day"
      >
        <defs>
          <linearGradient id={`trips-fill-${compact}`} x1="0" x2="0" y1="0" y2="1">
            <stop offset="0%" stopColor="#5b8cff" stopOpacity="0.28" />
            <stop offset="100%" stopColor="#5b8cff" stopOpacity="0" />
          </linearGradient>
        </defs>

        {/* Gridlines */}
        {[20000, 40000, 60000, 80000].map((v) => (
          <g key={v}>
            <line x1={pad.l} x2={W - pad.r} y1={y(v)} y2={y(v)} stroke="#1d212c" strokeDasharray="2 4" />
          </g>
        ))}
        {years.map(({ i, year }) => (
          <g key={year}>
            <line x1={x(i)} x2={x(i)} y1={pad.t} y2={H - pad.b} stroke="#1d212c" />
          </g>
        ))}

        {/* Daily values */}
        <motion.path
          d={daily}
          fill="none"
          stroke="#5b8cff"
          strokeOpacity={0.22}
          strokeWidth={1}
          initial={{ pathLength: 0 }}
          animate={inView ? { pathLength: 1 } : {}}
          transition={{ duration: 2.2, ease: "easeInOut" }}
        />
        {/* 7-day average */}
        <motion.path
          d={area}
          fill={`url(#trips-fill-${compact})`}
          initial={{ opacity: 0 }}
          animate={inView ? { opacity: 1 } : {}}
          transition={{ duration: 1, delay: 1.6 }}
        />
        <motion.path
          d={avg}
          fill="none"
          stroke="#8fb0ff"
          strokeWidth={2}
          strokeLinejoin="round"
          initial={{ pathLength: 0 }}
          animate={inView ? { pathLength: 1 } : {}}
          transition={{ duration: 2.2, ease: "easeInOut" }}
        />

        {/* Peak marker */}
        <motion.g initial={{ opacity: 0 }} animate={inView ? { opacity: 1 } : {}} transition={{ delay: 2.2 }}>
          <circle cx={x(peak)} cy={y(data[peak])} r={4} fill="#07080c" stroke="#5b8cff" strokeWidth={2} />
        </motion.g>

        {/* Hover crosshair */}
        {hover !== null && (
          <g>
            <line x1={x(hover)} x2={x(hover)} y1={pad.t} y2={H - pad.b} stroke="#465066" />
            <circle cx={x(hover)} cy={y(data[hover])} r={3.5} fill="#5b8cff" />
            <circle cx={x(hover)} cy={y(avgValues[hover])} r={3} fill="#eef1f7" />
          </g>
        )}
      </svg>

      {/* Axis and peak labels (HTML so they keep a readable size) */}
      <div className="pointer-events-none absolute inset-0 font-mono text-[10px] text-mist sm:text-[11px]" aria-hidden="true">
        {!compact &&
          [20000, 40000, 60000, 80000].map((v) => (
            <span
              key={v}
              className="absolute -translate-y-1/2"
              style={{ top: `${(y(v) / H) * 100}%`, left: 0 }}
            >
              {v / 1000}k
            </span>
          ))}
        <span className="absolute bottom-0" style={{ left: `${(pad.l / W) * 100}%` }}>
          Feb 2024
        </span>
        {years.map(({ i, year }) => (
          <span key={year} className="absolute bottom-0 pl-1.5" style={{ left: `${(x(i) / W) * 100}%` }}>
            {year}
          </span>
        ))}
        <motion.span
          className="absolute -translate-x-full -translate-y-1/2 whitespace-nowrap pr-3 text-bone"
          style={{ left: `${(x(peak) / W) * 100}%`, top: `${(y(data[peak]) / H) * 100}%` }}
          initial={{ opacity: 0 }}
          animate={inView ? { opacity: 1 } : {}}
          transition={{ delay: 2.2 }}
        >
          peak {fmt.format(data[peak])}
        </motion.span>
      </div>

      {hover !== null && (
        <div
          className="pointer-events-none absolute top-0 z-10 -translate-x-1/2 rounded-md border border-line-strong bg-canvas/95 px-2.5 py-1.5 font-mono text-[11px] leading-tight text-ash shadow-lg backdrop-blur"
          style={{ left: `${Math.min(88, Math.max(12, (x(hover) / W) * 100))}%` }}
        >
          <p className="text-mist">{label(dateAt(hover))}</p>
          <p className="text-bone">{fmt.format(data[hover])} trips</p>
          <p>
            7-day avg <span className="text-signal-soft">{fmt.format(Math.round(avgValues[hover]))}</span>
          </p>
        </div>
      )}
    </div>
  );
}
