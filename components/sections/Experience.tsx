"use client";

import { timeline } from "@/lib/data";
import type { TimelineItem } from "@/types";
import { SectionWrapper, SectionHeader, Eyebrow } from "@/components/ui/SectionWrapper";
import { TechBadge } from "@/components/ui/Badge";
import { FadeIn } from "@/components/animations/FadeIn";
import { cn } from "@/lib/utils";

function TimelineCard({
  item,
  index,
  last,
}: {
  item: TimelineItem;
  index: number;
  last: boolean;
}) {
  return (
    <FadeIn delay={index * 0.08}>
      <div className="relative flex gap-5 sm:gap-6">
        {/* Node + rail */}
        <div className="relative flex flex-col items-center pt-6">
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

        {/* Card */}
        <div className={cn("flex-1", last ? "pb-2" : "pb-5")}>
          <div className="rounded-xl border border-line bg-surface p-5 transition-colors hover:border-line-strong sm:p-6">
            <div className="mb-3 flex flex-wrap items-start justify-between gap-3">
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <h3 className="font-medium text-bone">{item.title}</h3>
                  {item.current && (
                    <span className="rounded-full border border-signal/40 bg-signal-dim px-2 py-0.5 font-mono text-[10px] uppercase tracking-stamp text-signal">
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

            {item.technologies && item.technologies.length > 0 && (
              <div className="mt-3 flex flex-wrap gap-1.5">
                {item.technologies.map((tech) => (
                  <TechBadge key={tech} name={tech} />
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </FadeIn>
  );
}

const groups: { label: string; types: TimelineItem["type"][] }[] = [
  { label: "Education", types: ["education", "achievement"] },
  { label: "Certificates & courses", types: ["course"] },
];

export function Experience() {
  return (
    <SectionWrapper id="experience">
      <FadeIn>
        <SectionHeader
          index="03"
          label="Background"
          title="Education & certificates."
          description="What I'm studying and what I've learned along the way."
        />
      </FadeIn>

      <div className="grid gap-12 lg:grid-cols-2 lg:gap-10">
        {groups.map((group) => {
          const items = timeline.filter((i) => group.types.includes(i.type));
          if (items.length === 0) return null;
          return (
            <div key={group.label}>
              <FadeIn>
                <Eyebrow className="mb-5">
                  <span className="text-signal">▸</span> {group.label}
                </Eyebrow>
              </FadeIn>
              <div>
                {items.map((item, index) => (
                  <TimelineCard
                    key={item.id}
                    item={item}
                    index={index}
                    last={index === items.length - 1}
                  />
                ))}
              </div>
            </div>
          );
        })}
      </div>
    </SectionWrapper>
  );
}
