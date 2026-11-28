import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight, ExternalLink, Github, Zap } from "lucide-react";
import { TripsChart } from "@/components/charts/TripsChart";
import { ModelChart } from "@/components/charts/ModelChart";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { TechBadge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { StatusPill } from "@/components/projects/ProjectCover";
import { personalInfo, projects } from "@/lib/data";

type Props = { params: Promise<{ id: string }> };

export function generateStaticParams() {
  return projects.map((p) => ({ id: p.id }));
}

export const dynamicParams = false;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  const project = projects.find((p) => p.id === id);
  if (!project) return {};
  const title = `${project.title} — ${personalInfo.name}`;
  return {
    title,
    description: project.tagline,
    openGraph: { title, description: project.tagline, type: "article" },
  };
}

function SidebarBlock({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div>
      <p className="mb-3 font-mono text-xs uppercase tracking-stamp text-mist">
        {title}
      </p>
      {children}
    </div>
  );
}

export default async function ProjectPage({ params }: Props) {
  const { id } = await params;
  const index = projects.findIndex((p) => p.id === id);
  if (index === -1) notFound();

  const project = projects[index];
  const next = projects[(index + 1) % projects.length];
  const meta = [project.context, project.period].filter(Boolean).join(" · ");

  return (
    <>
      <Navbar />
      <main className="relative pb-24 pt-28 md:pt-32">
        <div
          className="mask-fade pointer-events-none absolute inset-x-0 top-0 h-[520px] bg-grid-pattern bg-grid-sm"
          aria-hidden="true"
        />
        <article className="relative mx-auto max-w-6xl px-6 md:px-8 lg:px-12">
          <Link
            href="/#projects"
            className="inline-flex items-center gap-1.5 font-mono text-xs uppercase tracking-stamp text-mist transition-colors hover:text-signal"
          >
            <ArrowLeft size={14} />
            All projects
          </Link>

          {/* Header */}
          <header className="mt-8 max-w-3xl">
            <div className="flex flex-wrap items-center gap-3">
              <StatusPill status={project.status} />
              {meta && <span className="font-mono text-xs text-mist">{meta}</span>}
            </div>
            <h1 className="mt-5 text-4xl font-medium tracking-display text-bone sm:text-6xl">
              {project.title}
            </h1>
            <p className="mt-4 text-lg text-ash">{project.tagline}</p>
          </header>

          {/* Body */}
          <div className="mt-12 grid gap-12 md:grid-cols-[2fr_1fr] md:gap-16">
            <div className="space-y-12">
              <section>
                <h2 className="flex items-center gap-2 text-xl font-medium tracking-heading text-bone"><span className="font-mono text-xs text-signal">01</span>Overview</h2>
                <p className="mt-4 text-base leading-relaxed text-ash">
                  {project.description}
                </p>
              </section>

              {project.details && project.details.length > 0 && (
                <section>
                  <h2 className="flex items-center gap-2 text-xl font-medium tracking-heading text-bone"><span className="font-mono text-xs text-signal">02</span>What I did</h2>
                  <ul className="mt-4 space-y-3">
                    {project.details.map((d) => (
                      <li key={d} className="flex gap-3 text-base leading-relaxed text-ash">
                        <span className="mt-[9px] font-mono text-xs leading-none text-signal">▸</span>
                        <span>{d}</span>
                      </li>
                    ))}
                  </ul>
                </section>
              )}

              {project.id === "bicimad-forecast" && (
                <section>
                  <h2 className="flex items-center gap-2 text-xl font-medium tracking-heading text-bone">
                    <span className="font-mono text-xs text-signal">03</span>The data
                  </h2>
                  <div className="mt-4 rounded-xl border border-line bg-surface p-4 sm:p-5">
                    <TripsChart />
                  </div>
                  <div className="mt-3 rounded-xl border border-line bg-surface p-4 sm:p-5">
                    <ModelChart />
                  </div>
                </section>
              )}

              <section className="rounded-xl border border-line bg-surface p-5">
                <h2 className="font-mono text-xs uppercase tracking-stamp text-signal">Problem solved</h2>
                <p className="mt-3 text-sm leading-relaxed text-ash">{project.problem}</p>
              </section>
            </div>

            <aside className="h-fit space-y-8 rounded-xl border border-line bg-surface p-6 md:sticky md:top-24">
              {project.metrics && project.metrics.length > 0 && (
                <SidebarBlock title="Highlights">
                  <ul className="space-y-2.5">
                    {project.metrics.map((m) => (
                      <li key={m} className="flex items-start gap-2 text-sm text-ash">
                        <Zap size={13} className="mt-0.5 shrink-0 text-signal" />
                        {m}
                      </li>
                    ))}
                  </ul>
                </SidebarBlock>
              )}

              <SidebarBlock title="Stack">
                <div className="flex flex-wrap gap-1.5">
                  {project.stack.map((tech) => (
                    <TechBadge key={tech} name={tech} />
                  ))}
                </div>
              </SidebarBlock>

              {(project.githubUrl || project.liveUrl) && (
                <SidebarBlock title="Links">
                  <div className="flex flex-wrap gap-2">
                    {project.liveUrl && (
                      <Button
                        href={project.liveUrl}
                        external
                        variant="primary"
                        size="sm"
                        icon={<ExternalLink size={13} />}
                      >
                        Live Demo
                      </Button>
                    )}
                    {project.githubUrl && (
                      <Button
                        href={project.githubUrl}
                        external
                        variant="secondary"
                        size="sm"
                        icon={<Github size={13} />}
                      >
                        Source code
                      </Button>
                    )}
                  </div>
                </SidebarBlock>
              )}
            </aside>
          </div>

          {/* Next project */}
          {next.id !== project.id && (
            <Link
              href={`/projects/${next.id}`}
              className="group mt-20 flex items-center justify-between gap-6 rounded-xl border border-line bg-surface p-6 transition-colors hover:border-line-strong hover:bg-raised"
            >
              <div>
                <p className="font-mono text-xs uppercase tracking-stamp text-mist">
                  Next project
                </p>
                <p className="mt-2 text-lg font-medium text-bone">{next.title}</p>
                <p className="mt-0.5 text-sm text-ash">{next.tagline}</p>
              </div>
              <ArrowRight
                size={20}
                className="shrink-0 text-mist transition-transform duration-200 group-hover:translate-x-1 group-hover:text-signal"
              />
            </Link>
          )}
        </article>
      </main>
      <Footer />
    </>
  );
}
