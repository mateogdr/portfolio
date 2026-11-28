"use client";

import { AnimatePresence, motion } from "framer-motion";
import { ArrowUpRight, Github, Zap } from "lucide-react";
import { projects } from "@/lib/data";
import { cn } from "@/lib/utils";
import { TechBadge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { ProjectCover, StatusPill } from "@/components/projects/ProjectCover";
import { TripsChart } from "@/components/charts/TripsChart";
import { ModelChart } from "@/components/charts/ModelChart";
import { PanelHeading, Stamp, Tile } from "@/components/console/ui";

const EASE: [number, number, number, number] = [0.21, 0.47, 0.32, 0.98];

export function ProjectsPanel({
  selected,
  onSelect,
}: {
  selected: string;
  onSelect: (id: string) => void;
}) {
  const project = projects.find((p) => p.id === selected) ?? projects[0];
  const meta = [project.context, project.period].filter(Boolean).join(" · ");

  return (
    <>
      <PanelHeading
        index="03"
        label="Projects"
        title="What I've built."
        description="Data, machine learning and full-stack projects, each one built end to end."
      />

      <div className="grid gap-3 lg:grid-cols-12">
        {/* List */}
        <div className="flex flex-col gap-2 lg:col-span-4" role="tablist" aria-label="Projects">
          {projects.map((p, i) => {
            const active = p.id === project.id;
            return (
              <button
                key={p.id}
                role="tab"
                aria-selected={active}
                onClick={() => onSelect(p.id)}
                className={cn(
                  "group relative overflow-hidden rounded-xl border p-4 text-left transition-colors",
                  active
                    ? "border-signal/50 bg-raised"
                    : "border-line bg-surface hover:border-line-strong hover:bg-raised",
                )}
              >
                {active && (
                  <motion.span
                    layoutId="project-active"
                    className="absolute inset-y-0 left-0 w-[3px] bg-signal"
                    transition={{ duration: 0.3, ease: EASE }}
                  />
                )}
                <div className="flex items-center justify-between gap-3">
                  <Stamp className={active ? "text-signal" : undefined}>0{i + 1}</Stamp>
                  <Stamp>{p.period ?? ""}</Stamp>
                </div>
                <p className="mt-2 font-medium text-bone">{p.title}</p>
                <p className="mt-1 text-sm leading-snug text-ash">{p.tagline}</p>
              </button>
            );
          })}
        </div>

        {/* Detail */}
        <div className="min-w-0 lg:col-span-8">
          <AnimatePresence mode="wait">
            <motion.div
              key={project.id}
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.35, ease: EASE }}
              className="flex flex-col gap-3"
            >
              <Tile bodyClassName="p-0 sm:p-0">
                <div className="relative h-52 overflow-hidden border-b border-line sm:h-64">
                  <motion.div
                    className="absolute inset-0"
                    initial={{ scale: 1.12 }}
                    animate={{ scale: 1 }}
                    transition={{ duration: 6, ease: "easeOut" }}
                  >
                    <ProjectCover project={project} sizes="(max-width: 1024px) 100vw, 60vw" />
                  </motion.div>
                  <div className="absolute left-4 top-4">
                    <StatusPill status={project.status} />
                  </div>
                </div>

                <div className="p-5 sm:p-6">
                  {meta && <Stamp>{meta}</Stamp>}
                  <h2 className="mt-2 text-2xl font-medium tracking-heading text-bone sm:text-3xl">
                    {project.title}
                  </h2>
                  <p className="mt-3 text-[15px] leading-relaxed text-ash">{project.description}</p>

                  {project.metrics && (
                    <ul className="mt-5 grid gap-2 sm:grid-cols-3">
                      {project.metrics.map((m) => (
                        <li
                          key={m}
                          className="flex items-start gap-2 rounded-lg border border-line bg-canvas px-3 py-2.5 text-sm text-ash"
                        >
                          <Zap size={13} className="mt-0.5 shrink-0 text-signal" />
                          {m}
                        </li>
                      ))}
                    </ul>
                  )}

                  <div className="mt-5 flex flex-wrap gap-1.5">
                    {project.stack.map((t) => (
                      <TechBadge key={t} name={t} />
                    ))}
                  </div>

                  <div className="mt-6 flex flex-wrap gap-2">
                    <Button
                      href={`/projects/${project.id}`}
                      variant="primary"
                      size="md"
                      icon={<ArrowUpRight size={15} />}
                    >
                      Read case study
                    </Button>
                    {project.githubUrl && (
                      <Button
                        href={project.githubUrl}
                        external
                        variant="secondary"
                        size="md"
                        icon={<Github size={15} />}
                      >
                        Source
                      </Button>
                    )}
                  </div>
                </div>
              </Tile>

              {project.id === "bicimad-forecast" && (
                <div className="grid gap-3 xl:grid-cols-5">
                  <Tile
                    className="xl:col-span-3"
                    title="daily trips"
                    meta={<span className="text-signal-soft">real data</span>}
                  >
                    <TripsChart compact />
                  </Tile>
                  <Tile className="xl:col-span-2" title="model error">
                    <ModelChart />
                  </Tile>
                </div>
              )}
            </motion.div>
          </AnimatePresence>
        </div>
      </div>

    </>
  );
}
