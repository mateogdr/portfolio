"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { projects } from "@/lib/data";
import { TechBadge } from "@/components/ui/Badge";
import { FadeIn } from "@/components/animations/FadeIn";
import { Eyebrow } from "@/components/ui/Eyebrow";
import { ProjectCover, StatusPill } from "@/components/projects/ProjectCover";
import { Tilt } from "@/components/effects/Tilt";

const EASE: [number, number, number, number] = [0.21, 0.47, 0.32, 0.98];

export function Projects() {
  return (
    <section id="projects" className="scroll-mt-12 bg-frost py-20 sm:py-28">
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

        {/* All projects side by side: rows of 3 on desktop with the last one centred, a swipeable row on tablet and mobile. */}
        <div className="no-scrollbar -mx-5 mt-10 flex snap-x snap-mandatory scroll-px-5 gap-4 overflow-x-auto px-5 pb-2 lg:mx-0 lg:flex-wrap lg:justify-center lg:overflow-visible lg:px-0 lg:pb-0">
          {projects.map((p, i) => (
            <motion.div
              key={p.id}
              className="w-[78%] shrink-0 snap-start sm:w-[44%] lg:w-[calc((100%-2rem)/3)]"
              initial={{ opacity: 0, y: 60, rotateX: 18, scale: 0.94 }}
              whileInView={{ opacity: 1, y: 0, rotateX: 0, scale: 1 }}
              style={{ transformPerspective: 1000, transformOrigin: "50% 100%" }}
              viewport={{ once: true, margin: "-60px" }}
              transition={{ duration: 0.7, delay: i * 0.12, ease: EASE }}
            >
              <Tilt max={7} className="h-full">
              <Link
                href={`/projects/${p.id}`}
                className="group flex h-full flex-col overflow-hidden rounded-3xl bg-white shadow-[0_1px_2px_rgba(0,0,0,0.04)] transition-shadow duration-500 hover:shadow-[0_30px_60px_-24px_rgba(29,20,120,0.35)]"
              >
                <div className="relative aspect-[16/10] overflow-hidden">
                  <div className="absolute inset-0 transition-transform duration-[1200ms] ease-out motion-safe:group-hover:scale-105">
                    <ProjectCover project={p} sizes="(max-width: 640px) 80vw, (max-width: 1024px) 45vw, 380px" />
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
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
