"use client";

import { useCallback, useRef } from "react";
import Link from "next/link";
import { hasPlan, Plan } from "@/components/plan";
import { LightCard } from "@/components/ui/LightCard";
import { RichText } from "@/components/ui/RichText";
import { projects } from "@/lib/data";
import { useScrub } from "@/lib/useScrub";
import type { Project } from "@/types";

/** What to read next to the problem: the known limitation, the results or the key facts, whichever the project has. */
function secondCard({ details = [], results, metrics = [] }: Project): { title: string; items: string[] } {
  const limitation = details.find((d) => d.startsWith("Known limitation"));
  if (limitation) {
    const [title, text] = limitation.split(/: (.*)/);
    return { title, items: [text[0].toUpperCase() + text.slice(1)] };
  }
  if (results) return { title: "Results", items: results };
  return { title: "At a glance", items: metrics };
}

function ProjectPlan({ project }: { project: Project }) {
  const section = useRef<HTMLElement>(null);
  useScrub(
    section,
    useCallback((p) => section.current?.style.setProperty("--p", p.toFixed(4)), []),
  );
  const drawn = hasPlan(project.id);
  const second = secondCard(project);

  return (
    <article aria-labelledby={project.id}>
      <section ref={section} className="bp-plan" data-drawn={drawn || undefined}>
        <div data-pin className="bp-plan-pin">
          <div className="bp-shell">
            <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
              <div>
                <h2 id={project.id} className="bp-heading">
                  {project.title}
                </h2>
                <p className="mt-4 max-w-[36ch] text-pretty text-[17px] leading-[1.5] lg:max-w-none lg:text-[21px]">
                  {project.tagline}
                </p>
              </div>
              <div className="flex shrink-0 items-center gap-7">
                <Link href={`/projects/${project.id}`} className="bp-button" aria-label={`Read more about ${project.title}`}>
                  Read more
                </Link>
                {project.githubUrl && (
                  <a
                    href={project.githubUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="bp-link"
                    aria-label={`Code of ${project.title} on GitHub (opens in a new tab)`}
                  >
                    Code
                  </a>
                )}
              </div>
            </div>
            {drawn && (
              <div data-track className="mt-14 lg:mt-[clamp(2rem,7svh,4.5rem)]">
                <Plan id={project.id} />
              </div>
            )}
          </div>
        </div>
      </section>

      <div className="bp-shell grid gap-5 pb-10 pt-20 lg:grid-cols-12 lg:pb-24 lg:pt-6">
        <LightCard className="lg:col-span-7">
          <h3 className="bp-subheading">The problem</h3>
          <p className="mt-4 text-pretty text-[17px] leading-[1.6]">
            <RichText text={project.problem} />
          </p>
        </LightCard>
        <LightCard className="lg:col-span-5">
          <h3 className="bp-subheading">{second.title}</h3>
          <div className="mt-4 space-y-3 text-pretty text-[17px] leading-[1.6]">
            {second.items.map((item) => (
              <p key={item}>
                <RichText text={item.replace(" · ", ", ")} />
              </p>
            ))}
          </div>
        </LightCard>
      </div>
    </article>
  );
}

export function Projects() {
  return (
    <div id="projects" className="bp-projects">
      {projects.map((p) => (
        <ProjectPlan key={p.id} project={p} />
      ))}
    </div>
  );
}
