"use client";

import { useMemo, useRef, useState } from "react";
import { motion, useInView, useMotionValue, useTransform, type MotionValue } from "framer-motion";
import { usePrefersReducedMotion } from "@/lib/useReducedMotion";
import { bicimadDailyTrips, bicimadStart } from "@/lib/bicimad";
import { cn } from "@/lib/utils";

const MAX = 90000;
// Up to the top of the scale so the 85,882 peak sits inside the axis.
const TICKS = [30000, 60000, 90000];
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
 * Real daily BiciMAD trips (973 days): a faint daily line plus a 7-day
 * average. It draws itself either when scrolled into view or, if `progress`
 * is given (0–1), in step with the scroll. Hover shows the exact day.
 */
export function TripsChart({
  progress,
  showYAxis = true,
  interactive = true,
  className,
}: {
  progress?: MotionValue<number>;
  showYAxis?: boolean;
  interactive?: boolean;
  className?: string;
}) {
  const W = 800;
  const H = 320;
  const pad = { l: showYAxis ? 36 : 4, r: 8, t: 24, b: 26 };
  const data = bicimadDailyTrips;
  const n = data.length;

  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, margin: "-60px" });
  // With reduced motion the chart is shown fully drawn, without scroll-driven drawing.
  const reduce = usePrefersReducedMotion();
  const prog = reduce ? undefined : progress;
  const shown = inView || !!reduce;
  const [hover, setHover] = useState<number | null>(null);

  const x = (i: number) => pad.l + (i / (n - 1)) * (W - pad.l - pad.r);
  const y = (v: number) => pad.t + (1 - v / MAX) * (H - pad.t - pad.b);

  const { daily, avg, area, avgValues, peak, years } = useMemo(() => {
    const avgValues = data.map((_, i) => {
      const slice = data.slice(Math.max(0, i - 6), i + 1);
      return slice.reduce((a, b) => a + b, 0) / slice.length;
    });
    const line = (vals: number[]) =>
      vals.map((v, i) => `${i ? "L" : "M"}${x(i).toFixed(1)},${y(v).toFixed(1)}`).join("");
    const avg = line(avgValues);
    const area = `${avg}L${x(n - 1)},${y(0)}L${x(0)},${y(0)}Z`;
    const years = data
      .map((_, i) => ({ i, d: dateAt(i) }))
      .filter(({ d }) => d.getUTCMonth() === 0 && d.getUTCDate() === 1)
      .map(({ i, d }) => ({ i, year: d.getUTCFullYear() }));
    return { daily: line(data), avg, area, avgValues, peak: data.indexOf(Math.max(...data)), years };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [showYAxis]);

  // Scroll-driven values (fall back to a constant when not scroll-driven).
  const fallback = useMotionValue(1);
  const drive = prog ?? fallback;
  const peakOpacity = useTransform(drive, [0.9, 1], [0, 1]);
  const areaOpacity = useTransform(drive, [0.6, 1], [0, 1]);

  const draw = prog
    ? { style: { pathLength: prog } }
    : {
        initial: reduce ? false : { pathLength: 0 },
        animate: shown ? { pathLength: 1 } : {},
        transition: reduce ? { duration: 0 } : { duration: 2.2, ease: "easeInOut" as const },
      };

  const onMove = (clientX: number) => {
    if (!interactive) return;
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
          <linearGradient id="trips-fill" x1="0" x2="0" y1="0" y2="1">
            <stop offset="0%" stopColor="#533afd" stopOpacity="0.16" />
            <stop offset="100%" stopColor="#533afd" stopOpacity="0" />
          </linearGradient>
        </defs>

        {TICKS.map((v) => (
          <line key={v} x1={pad.l} x2={W - pad.r} y1={y(v)} y2={y(v)} stroke="#e8e8ed" />
        ))}
        {years.map(({ i, year }) => (
          <line key={year} x1={x(i)} x2={x(i)} y1={pad.t} y2={H - pad.b} stroke="#e8e8ed" />
        ))}

        <motion.path d={daily} fill="none" stroke="#8b7bff" strokeOpacity={0.28} strokeWidth={1} {...draw} />
        {prog ? (
          <motion.path d={area} fill="url(#trips-fill)" style={{ opacity: areaOpacity }} />
        ) : (
          <motion.path
            d={area}
            fill="url(#trips-fill)"
            initial={reduce ? false : { opacity: 0 }}
            animate={shown ? { opacity: 1 } : {}}
            transition={reduce ? { duration: 0 } : { duration: 1, delay: 1.6 }}
          />
        )}
        <motion.path d={avg} fill="none" stroke="#533afd" strokeWidth={2.25} strokeLinejoin="round" {...draw} />

        <motion.g
          style={prog ? { opacity: peakOpacity } : undefined}
          initial={prog || reduce ? false : { opacity: 0 }}
          animate={prog ? undefined : shown ? { opacity: 1 } : {}}
          transition={reduce ? { duration: 0 } : { delay: 2.2 }}
        >
          <circle cx={x(peak)} cy={y(data[peak])} r={4.5} fill="#ffffff" stroke="#533afd" strokeWidth={2} />
        </motion.g>

        {hover !== null && (
          <g>
            <line x1={x(hover)} x2={x(hover)} y1={pad.t} y2={H - pad.b} stroke="#86868b" strokeDasharray="3 3" />
            <circle cx={x(hover)} cy={y(data[hover])} r={3.5} fill="#8b7bff" />
            <circle cx={x(hover)} cy={y(avgValues[hover])} r={3.5} fill="#533afd" />
          </g>
        )}
      </svg>

      {/* Labels in HTML so they keep a readable size at any width. */}
      <div className="pointer-events-none absolute inset-0 text-[11px] text-subtle sm:text-xs" aria-hidden="true">
        {showYAxis &&
          TICKS.map((v) => (
            <span key={v} className="absolute left-0 -translate-y-1/2" style={{ top: `${(y(v) / H) * 100}%` }}>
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
          className="absolute -translate-x-full -translate-y-1/2 whitespace-nowrap pr-3 font-medium text-ink"
          style={{
            left: `${(x(peak) / W) * 100}%`,
            top: `${(y(data[peak]) / H) * 100}%`,
            ...(prog ? { opacity: peakOpacity } : {}),
          }}
          initial={prog || reduce ? false : { opacity: 0 }}
          animate={prog ? undefined : shown ? { opacity: 1 } : {}}
          transition={reduce ? { duration: 0 } : { delay: 2.2 }}
        >
          Peak {fmt.format(data[peak])}
        </motion.span>
      </div>

      {hover !== null && (
        <div
          className="pointer-events-none absolute top-0 z-10 -translate-x-1/2 rounded-xl border border-line bg-white/95 px-3 py-2 text-xs leading-snug text-muted shadow-product backdrop-blur"
          style={{ left: `${Math.min(86, Math.max(14, (x(hover) / W) * 100))}%` }}
        >
          <p>{label(dateAt(hover))}</p>
          <p className="font-medium text-ink">{fmt.format(data[hover])} trips</p>
          <p>
            7-day avg <span className="text-accent">{fmt.format(Math.round(avgValues[hover]))}</span>
          </p>
        </div>
      )}
    </div>
  );
}
