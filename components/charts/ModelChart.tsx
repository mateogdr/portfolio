"use client";

import { useRef } from "react";
import { motion, useInView } from "framer-motion";
import { usePrefersReducedMotion } from "@/lib/useReducedMotion";
import { bicimadModels } from "@/lib/bicimad";
import { cn } from "@/lib/utils";

const SCALE = 14; // % MAPE at full bar width

/** Test-set MAPE of each BiciMAD model (lower is better), animated bars. */
export function ModelChart({ className }: { className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, margin: "-40px" });
  const reduce = usePrefersReducedMotion(); // bars appear at full width, no growth animation

  return (
    <div ref={ref} className={cn("space-y-4", className)}>
      {bicimadModels.map((m, i) => (
        <div key={m.name}>
          <div className="mb-1.5 flex items-baseline justify-between gap-3 text-[17px]">
            <span className={m.best ? "font-medium text-ink" : "text-muted"}>{m.name}</span>
            <span className={m.best ? "font-medium text-accent" : "text-muted"}>{m.mape.toFixed(1)}%</span>
          </div>
          <div className="h-3 rounded-full bg-ground shadow-inset">
            <motion.div
              className={cn("h-full rounded-full", m.best ? "bg-gradient-to-r from-accent to-accent-soft" : "bg-[#c4c9de]")}
              initial={reduce ? false : { width: 0 }}
              animate={inView || reduce ? { width: `${(m.mape / SCALE) * 100}%` } : {}}
              transition={reduce ? { duration: 0 } : { duration: 0.9, delay: 0.15 * i, ease: [0.21, 0.47, 0.32, 0.98] }}
            />
          </div>
        </div>
      ))}
      <p className="pt-1 text-[15px] text-muted">
        Mean absolute percentage error (MAPE) from April to September 2026, given each day&apos;s observed weather. Lower is better.
      </p>
    </div>
  );
}
