"use client";

import { SectionWrapper, SectionHeader, Eyebrow } from "@/components/ui/SectionWrapper";
import { TechBadge } from "@/components/ui/Badge";
import { FadeIn, StaggerContainer, StaggerItem } from "@/components/animations/FadeIn";
import { personalInfo, skills, skillCategories } from "@/lib/data";
import type { Skill } from "@/types";

function groupSkillsByCategory(skills: Skill[]) {
  return skills.reduce(
    (acc, skill) => {
      if (!acc[skill.category]) acc[skill.category] = [];
      acc[skill.category].push(skill.name);
      return acc;
    },
    {} as Record<string, string[]>,
  );
}

const values = [
  "Data-driven",
  "Builder mindset",
  "Fast learner",
  "Quant finance",
  "Tennis · 11 yrs",
  "Strength · 6 yrs",
];

const pipeline = ["collect", "clean", "join", "model", "evaluate"];

/**
 * The end-to-end workflow from the bio, drawn as a small animated pipeline:
 * nodes joined by flowing dashed connectors.
 */
function DataPipeline() {
  return (
    <div className="rounded-xl border border-line bg-surface p-5">
      <div className="mb-5 flex items-center justify-between">
        <Eyebrow>pipeline.py</Eyebrow>
        <span className="font-mono text-[11px] text-mist">
          status: <span className="text-signal">running</span>
        </span>
      </div>
      <ol
        className="flex items-start"
        aria-label="Data pipeline: collect, clean, join, model, evaluate"
      >
        {pipeline.map((label, i) => (
          <li key={label} className="contents">
            <div className="flex w-12 shrink-0 flex-col items-center gap-2 sm:w-16">
              <span className="flex h-4 w-4 items-center justify-center rounded-full border-[1.5px] border-signal bg-canvas">
                <span className="h-1.5 w-1.5 rounded-full bg-signal" />
              </span>
              <span className="font-mono text-[10px] text-ash sm:text-xs">{label}</span>
            </div>
            {i < pipeline.length - 1 && (
              <span className="pipeline-edge mt-[7px] h-[2px] min-w-2 flex-1" aria-hidden="true" />
            )}
          </li>
        ))}
      </ol>
    </div>
  );
}

export function About() {
  const grouped = groupSkillsByCategory(skills);
  const categories = Object.keys(skillCategories) as (keyof typeof skillCategories)[];

  return (
    <SectionWrapper id="about">
      <div className="grid gap-16 md:grid-cols-2 md:gap-14 lg:grid-cols-[3fr_2fr] lg:gap-20">
        {/* Left: Bio */}
        <div>
          <FadeIn>
            <SectionHeader index="01" label="About" title="From raw data to working models." />
          </FadeIn>

          <div className="space-y-5">
            {personalInfo.bio.map((paragraph, i) => (
              <FadeIn key={i} delay={i * 0.08}>
                <p className="text-base leading-relaxed text-ash">{paragraph}</p>
              </FadeIn>
            ))}
          </div>

          <FadeIn delay={0.2}>
            <div className="mt-10">
              <DataPipeline />
            </div>
          </FadeIn>

          {/* Values */}
          <FadeIn delay={0.3}>
            <div className="mt-4 grid grid-cols-2 gap-px overflow-hidden rounded-xl border border-line bg-line sm:grid-cols-3">
              {values.map((v, i) => (
                <div
                  key={v}
                  className="flex items-center gap-3 bg-canvas px-4 py-3.5 text-sm text-bone transition-colors hover:bg-surface"
                >
                  <span className="font-mono text-[11px] text-signal">0{i + 1}</span>
                  <span>{v}</span>
                </div>
              ))}
            </div>
          </FadeIn>
        </div>

        {/* Right: Tech stack */}
        <div className="md:pt-1">
          <FadeIn delay={0.1}>
            <div className="overflow-hidden rounded-xl border border-line bg-surface">
              <div className="flex items-center justify-between border-b border-line px-5 py-3.5">
                <Eyebrow>Tech stack</Eyebrow>
                <span className="font-mono text-[11px] text-mist">{skills.length} items</span>
              </div>

              <div className="divide-y divide-line">
                {categories.map((category) => (
                  <div key={category} className="px-5 py-5">
                    <p className="mb-3 font-mono text-xs text-mist">
                      <span className="text-signal">▸</span> {skillCategories[category]}
                    </p>
                    <StaggerContainer className="flex flex-wrap gap-1.5">
                      {(grouped[category] ?? []).map((name) => (
                        <StaggerItem key={name}>
                          <TechBadge name={name} />
                        </StaggerItem>
                      ))}
                    </StaggerContainer>
                  </div>
                ))}
              </div>
            </div>
          </FadeIn>
        </div>
      </div>
    </SectionWrapper>
  );
}
