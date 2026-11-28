"use client";

import { motion } from "framer-motion";
import { timeline } from "@/lib/data";
import type { TimelineItem } from "@/types";
import { cn } from "@/lib/utils";
import { PanelHeading, Stamp } from "@/components/console/ui";

const groups: { label: string; types: TimelineItem["type"][] }[] = [
  { label: "Education", types: ["education", "achievement"] },
  { label: "Certificates & courses", types: ["course"] },
];

function Entry({ item, index, last }: { item: TimelineItem; index: number; last: boolean }) {
  return (
    <motion.div
      initial={{ opacity: 0, x: -10 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ duration: 0.4, delay: 0.08 * index }}
      className="relative flex gap-4"
    >
      <div className="relative flex flex-col items-center pt-5">
        <span
          className={cn(
            "relative z-10 flex h-3 w-3 shrink-0 items-center justify-center rounded-full border",
            item.current ? "border-signal bg-signal-dim" : "border-line-strong bg-canvas",
          )}
        >
          <span
            className={cn(
              "h-1.5 w-1.5 rounded-full",
              item.current ? "animate-pulse-dot bg-signal" : "bg-smoke",
            )}
          />
        </span>
        {!last && <span className="mt-2 w-px flex-1 bg-line" />}
      </div>

      <div className={cn("flex-1", last ? "pb-0" : "pb-3")}>
        <div className="rounded-xl border border-line bg-surface p-4 transition-colors hover:border-line-strong sm:p-5">
          <div className="mb-2 flex flex-wrap items-start justify-between gap-3">
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h3 className="font-medium text-bone">{item.title}</h3>
                {item.current && (
                  <span className="rounded-full border border-signal/40 bg-signal-dim px-2 py-0.5 font-mono text-[10px] uppercase tracking-stamp text-signal-soft">
                    Current
                  </span>
                )}
              </div>
              <p className="mt-1 text-sm text-ash">
                {item.organization}
                {item.location && <span className="text-mist"> · {item.location}</span>}
              </p>
            </div>
            <span className="shrink-0 rounded border border-line bg-raised px-2 py-1 font-mono text-[11px] text-mist">
              {item.period}
            </span>
          </div>
          <p className="text-sm leading-relaxed text-ash">{item.description}</p>
        </div>
      </div>
    </motion.div>
  );
}

export function BackgroundPanel() {
  return (
    <>
      <PanelHeading
        index="04"
        label="Background"
        title="Education & certificates."
        description="What I'm studying and what I've learned along the way."
      />
      <div className="grid gap-8 lg:grid-cols-2 lg:gap-6">
        {groups.map((group) => {
          const items = timeline.filter((i) => group.types.includes(i.type));
          if (items.length === 0) return null;
          return (
            <div key={group.label}>
              <Stamp className="mb-4 block">
                <span className="text-signal">▸</span> {group.label}
              </Stamp>
              {items.map((item, i) => (
                <Entry key={item.id} item={item} index={i} last={i === items.length - 1} />
              ))}
            </div>
          );
        })}
      </div>
    </>
  );
}
