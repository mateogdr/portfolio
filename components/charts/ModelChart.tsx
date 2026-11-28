"use client";

import { useRef } from "react";
import { motion, useInView } from "framer-motion";
import { bicimadModels } from "@/lib/bicimad";
import { cn } from "@/lib/utils";

const SCALE = 14; // % MAPE at full bar width

/** Test-set MAPE of each BiciMAD model (lower is better), animated bars. */
export function ModelChart({ className }: { className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, margin: "-40px" });

  return (
    <div ref={ref} className={cn("space-y-3", className)}>
      {bicimadModels.map((m, i) => (
        <div key={m.name}>
          <div className="mb-1.5 flex items-baseline justify-between gap-3 font-mono text-[11px]">
            <span className={m.best ? "text-bone" : "text-mist"}>{m.name}</span>
            <span className={m.best ? "text-signal" : "text-ash"}>{m.mape.toFixed(1)}%</span>
          </div>
          <div className="h-2 overflow-hidden rounded-full bg-raised">
            <motion.div
              className={cn("h-full rounded-full", m.best ? "bg-signal" : "bg-line-strong")}
              initial={{ width: 0 }}
              animate={inView ? { width: `${(m.mape / SCALE) * 100}%` } : {}}
              transition={{ duration: 0.9, delay: 0.15 * i, ease: [0.21, 0.47, 0.32, 0.98] }}
            />
          </div>
        </div>
      ))}
      <p className="pt-1 font-mono text-[10px] uppercase tracking-stamp text-mist">
        MAPE on Apr–Sep 2026 · lower is better
      </p>
    </div>
  );
}
