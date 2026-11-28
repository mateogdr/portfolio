"use client";

import { motion } from "framer-motion";
import { timeline } from "@/lib/data";
import type { TimelineItem } from "@/types";
import { cn } from "@/lib/utils";
import { FadeIn } from "@/components/animations/FadeIn";
import { Eyebrow } from "@/components/ui/Eyebrow";

const groups: { label: string; types: TimelineItem["type"][] }[] = [
  { label: "Education", types: ["education", "achievement"] },
  { label: "Certificates & courses", types: ["course"] },
];

function Entry({ item, index, last }: { item: TimelineItem; index: number; last: boolean }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-40px" }}
      transition={{ duration: 0.5, delay: index * 0.08 }}
      className="relative flex gap-5"
    >
      <div className="relative flex flex-col items-center pt-[7px]">
        <span
          className={cn(
            "relative z-10 flex h-3.5 w-3.5 shrink-0 items-center justify-center rounded-full",
            item.current ? "bg-accent/15" : "bg-pebble",
          )}
        >
          <span className={cn("h-2 w-2 rounded-full", item.current ? "animate-pulse-dot bg-accent" : "bg-subtle")} />
        </span>
        {!last && <span className="mt-2 w-px flex-1 bg-line" />}
      </div>

      <div className={cn("flex-1", last ? "pb-0" : "pb-10")}>
        <p className="text-sm text-subtle">{item.period}</p>
        <div className="mt-1 flex flex-wrap items-center gap-2">
          <h3 className="text-[21px] font-semibold tracking-display text-ink">{item.title}</h3>
          {item.current && (
            <span className="rounded-full bg-accent-wash px-2.5 py-0.5 text-xs font-medium text-accent">Current</span>
          )}
        </div>
        <p className="mt-0.5 text-[15px] text-muted">
          {item.organization}
          {item.location && <span> · {item.location}</span>}
        </p>
        <p className="mt-2 text-[15px] leading-relaxed text-muted">{item.description}</p>
      </div>
    </motion.div>
  );
}

export function Education() {
  return (
    <section id="experience" className="scroll-mt-12 bg-paper py-24 sm:py-32">
      <div className="mx-auto max-w-[980px] px-5">
        <FadeIn>
          <Eyebrow index="04">Background</Eyebrow>
          <h2 className="mt-3 text-4xl font-semibold tracking-display text-ink sm:text-[56px] sm:leading-[1.07]">
            Education &amp; certificates.
          </h2>
          <p className="mt-4 text-[21px] font-light text-muted">What I&apos;m studying and what I&apos;ve learned along the way.</p>
        </FadeIn>

        <div className="mt-14 grid gap-14 md:grid-cols-2 md:gap-12">
          {groups.map((g) => {
            const items = timeline.filter((i) => g.types.includes(i.type));
            if (!items.length) return null;
            return (
              <div key={g.label}>
                <p className="mb-6 border-b border-line pb-3 text-[17px] font-semibold text-ink">{g.label}</p>
                {items.map((item, i) => (
                  <Entry key={item.id} item={item} index={i} last={i === items.length - 1} />
                ))}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
