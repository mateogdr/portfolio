"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { projects } from "@/lib/data";
import { TechBadge } from "@/components/ui/Badge";
import { FadeIn } from "@/components/animations/FadeIn";
import { Eyebrow } from "@/components/ui/Eyebrow";
import { ProjectCover, StatusPill } from "@/components/projects/ProjectCover";

const EASE: [number, number, number, number] = [0.21, 0.47, 0.32, 0.98];

export function Projects() {
  return (
    <section id="projects" className="scroll-mt-12 bg-frost py-24 sm:py-32">
      <div className="mx-auto max-w-[1180px] px-5">
        <FadeIn>
          <Eyebrow index="03" className="text-center">Projects</Eyebrow>
          <h2 className="mt-3 text-center text-4xl font-semibold tracking-display text-ink sm:text-[56px] sm:leading-[1.07]">
            What I&apos;ve built.
          </h2>
          <p className="mx-auto mt-4 max-w-xl text-center text-[21px] font-light leading-snug text-muted">
            Data, machine learning and full-stack projects, each one built end to end.
          </p>
        </FadeIn>

        <div className="mt-14 grid gap-5 md:grid-cols-3">
          {projects.map((p, i) => (
            <motion.div
              key={p.id}
              initial={{ opacity: 0, y: 40 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-60px" }}
              transition={{ duration: 0.7, delay: i * 0.12, ease: EASE }}
            >
              <Link
                href={`/projects/${p.id}`}
                className="group flex h-full flex-col overflow-hidden rounded-[28px] bg-white transition-transform duration-500 motion-safe:hover:-translate-y-1 motion-safe:hover:scale-[1.01]"
              >
                <div className="relative h-56 overflow-hidden sm:h-60">
                  <div className="absolute inset-0 transition-transform duration-[1200ms] ease-out motion-safe:group-hover:scale-105">
                    <ProjectCover project={p} sizes="(max-width: 768px) 100vw, 33vw" />
                  </div>
                  <div className="absolute left-4 top-4">
                    <StatusPill status={p.status} />
                  </div>
                </div>
                <div className="flex flex-1 flex-col p-6 sm:p-7">
                  {p.period && <p className="text-xs font-semibold uppercase tracking-wide text-subtle">{p.period}</p>}
                  <h3 className="mt-1.5 text-2xl font-semibold tracking-display text-ink">{p.title}</h3>
                  <p className="mt-2 text-[15px] leading-snug text-muted">{p.tagline}</p>
                  <div className="mt-5 flex flex-wrap gap-1.5">
                    {p.stack.slice(0, 3).map((t) => (
                      <TechBadge key={t} name={t} />
                    ))}
                    {p.stack.length > 3 && (
                      <span className="self-center pl-1 text-[13px] text-subtle">+{p.stack.length - 3}</span>
                    )}
                  </div>
                  <span className="mt-auto pt-6 text-[17px] text-accent underline-offset-4 group-hover:underline">Learn more <span aria-hidden="true">→</span></span>
                </div>
              </Link>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
