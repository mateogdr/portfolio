"use client";

import Link from "next/link";
import { projects } from "@/lib/data";
import { TechBadge } from "@/components/ui/Badge";
import { FadeIn } from "@/components/animations/FadeIn";
import { Eyebrow } from "@/components/ui/Eyebrow";
import { ProjectCover, StatusPill } from "@/components/projects/ProjectCover";
import { CurvedCarousel } from "@/components/effects/CurvedCarousel";
import { Tilt } from "@/components/effects/Tilt";

export function Projects() {
  return (
    <section id="projects" className="scroll-mt-12 overflow-x-clip bg-frost py-20 sm:py-28">
      <div className="mx-auto max-w-[1180px] px-5">
        <FadeIn>
          <Eyebrow index="03" className="text-center">Projects</Eyebrow>
          <h2 className="mt-3 text-center text-4xl font-semibold tracking-display text-ink sm:text-[56px] sm:leading-[1.07]">
            What I&apos;ve built.
          </h2>
          <p className="mx-auto mt-4 max-w-xl text-center text-[21px] font-light leading-snug text-muted">
            Data, machine learning, cloud and full-stack projects, from first idea to working system.
          </p>
        </FadeIn>

        <FadeIn delay={0.1}>
          <CurvedCarousel
            label="Projects"
            className="mt-10 sm:mt-12"
            items={projects.map((p) => ({
              id: p.id,
              label: p.title,
              content: (
                <Tilt max={4} className="h-full">
                  <Link
                    href={`/projects/${p.id}`}
                    className="group flex h-full flex-col overflow-hidden rounded-3xl bg-white shadow-[0_1px_2px_rgba(0,0,0,0.04),0_30px_60px_-34px_rgba(29,20,120,0.3)] transition-shadow duration-500 hover:shadow-[0_30px_60px_-24px_rgba(29,20,120,0.35)]"
                  >
                    <div className="relative aspect-[16/10] overflow-hidden">
                      <div className="absolute inset-0 transition-transform duration-[1200ms] ease-out motion-safe:group-hover:scale-105">
                        <ProjectCover project={p} sizes="(max-width: 570px) 70vw, 400px" />
                      </div>
                      <div className="absolute left-3 top-3">
                        <StatusPill status={p.status} />
                      </div>
                    </div>
                    <div className="flex flex-1 flex-col p-5">
                      {p.period && <p className="text-xs font-semibold uppercase tracking-wide text-subtle">{p.period}</p>}
                      <h3 className="mt-1 text-lg font-semibold leading-snug tracking-display text-ink">{p.title}</h3>
                      <p className="mt-1.5 line-clamp-2 text-sm leading-snug text-muted">{p.tagline}</p>
                      <div className="mt-4 flex flex-wrap gap-1.5">
                        {(p.cardStack ?? p.stack).slice(0, 2).map((t) => (
                          <TechBadge key={t} name={t} />
                        ))}
                        {(p.cardStack ?? p.stack).length > 2 && (
                          <span className="self-center pl-1 text-[13px] text-subtle">+{(p.cardStack ?? p.stack).length - 2}</span>
                        )}
                      </div>
                      <span className="mt-auto pt-4 text-[15px] text-accent underline-offset-4 group-hover:underline">Learn more <span aria-hidden="true">→</span></span>
                    </div>
                  </Link>
                </Tilt>
              ),
            }))}
          />
        </FadeIn>
      </div>
    </section>
  );
}
