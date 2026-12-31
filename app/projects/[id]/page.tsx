import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowRight, ExternalLink, Github, Zap } from "lucide-react";
import { TripsChart } from "@/components/charts/TripsChart";
import { ModelChart } from "@/components/charts/ModelChart";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { TechBadge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { RichText } from "@/components/ui/RichText";
import { StatusPill } from "@/components/projects/ProjectCover";
import { personalInfo, projects } from "@/lib/data";
import { SITE_NAME } from "@/lib/site";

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
  // First sentence of the overview, without link markup.
  const description = project.metaDescription ?? project.description.replace(/\[([^\]]+)\]\([^)]+\)/g, "$1").split(/(?<=\.)\s/)[0];
  const url = `/projects/${project.id}`;
  return {
    title,
    description,
    keywords: project.keywords ?? project.stack,
    alternates: { canonical: url },
    openGraph: { title, description, type: "website", url, siteName: SITE_NAME, locale: "en_US" },
    twitter: { card: "summary_large_image", title, description },
  };
}

function SidebarBlock({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div>
      <p className="mb-3 text-[13px] font-semibold text-ink">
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
  const inProgress = project.status === "in-progress";
  const period = project.period && inProgress ? `${project.period} – present` : project.period;
  const meta = [project.context, period].filter(Boolean).join(" · ");
  const upcoming = inProgress ? project.upcoming : undefined;
  // Section numbers follow the sections this project actually has.
  const sections = [
    "overview",
    project.details?.length && "details",
    project.results?.length && "results",
    upcoming?.length && "upcoming",
    project.id === "bicimad-forecast" && "data",
  ].filter(Boolean);
  const num = (id: string) => String(sections.indexOf(id) + 1).padStart(2, "0");

  return (
    <>
      <Navbar />
      <main className="relative pb-24 pt-28 md:pt-32">
        <article className="relative mx-auto max-w-[1024px] px-5">
          <Link
            href="/#projects"
            className="inline-flex items-center gap-1 text-[15px] text-accent underline-offset-4 hover:underline"
          >
            <span aria-hidden="true">←</span> All projects
          </Link>

          {/* Header */}
          <header className="mt-8 max-w-3xl">
            <div className="flex flex-wrap items-center gap-3">
              <StatusPill status={project.status} />
              {meta && <span className="text-sm text-subtle">{meta}</span>}
            </div>
            <h1 className="mt-5 text-4xl font-semibold tracking-display text-ink sm:text-6xl">
              {project.title}
            </h1>
            <p className="mt-4 text-[21px] font-light text-muted">{project.tagline}</p>
          </header>

          {/* Body */}
          <div className="mt-12 grid gap-12 md:grid-cols-[2fr_1fr] md:gap-16">
            <div className="space-y-12">
              <section>
                <h2 className="flex items-center gap-2 text-xl font-semibold tracking-display text-ink"><span className="text-sm font-semibold text-accent">{num("overview")}</span>Overview</h2>
                <p className="mt-4 text-[17px] leading-relaxed text-muted">
                  <RichText text={project.description} />
                </p>
              </section>

              {project.details && project.details.length > 0 && (
                <section>
                  <h2 className="flex items-center gap-2 text-xl font-semibold tracking-display text-ink"><span className="text-sm font-semibold text-accent">{num("details")}</span>{inProgress ? "What's working so far" : "What I did"}</h2>
                  <ul className="mt-4 space-y-3">
                    {project.details.map((d) => (
                      <li key={d} className="flex gap-3 text-[17px] leading-relaxed text-muted">
                        <span className="mt-[11px] h-1.5 w-1.5 shrink-0 rounded-full bg-accent"> </span>
                        <span>
                          <RichText text={d} />
                        </span>
                      </li>
                    ))}
                  </ul>
                </section>
              )}

              {project.results && project.results.length > 0 && (
                <section>
                  <h2 className="flex items-center gap-2 text-xl font-semibold tracking-display text-ink"><span className="text-sm font-semibold text-accent">{num("results")}</span>Results</h2>
                  <ul className="mt-4 space-y-3">
                    {project.results.map((r) => (
                      <li key={r} className="flex gap-3 text-[17px] leading-relaxed text-muted">
                        <span className="mt-[11px] h-1.5 w-1.5 shrink-0 rounded-full bg-accent"> </span>
                        <span>
                          <RichText text={r} />
                        </span>
                      </li>
                    ))}
                  </ul>
                </section>
              )}

              {upcoming && upcoming.length > 0 && (
                <section>
                  <h2 className="flex items-center gap-2 text-xl font-semibold tracking-display text-ink"><span className="text-sm font-semibold text-accent">{num("upcoming")}</span>What&apos;s next</h2>
                  <ul className="mt-4 space-y-3">
                    {upcoming.map((u) => (
                      <li key={u} className="flex gap-3 text-[17px] leading-relaxed text-muted">
                        <span className="mt-[11px] h-1.5 w-1.5 shrink-0 rounded-full bg-accent"> </span>
                        <span>
                          <RichText text={u} />
                        </span>
                      </li>
                    ))}
                  </ul>
                </section>
              )}

              {project.id === "bicimad-forecast" && (
                <section>
                  <h2 className="flex items-center gap-2 text-xl font-semibold tracking-display text-ink">
                    <span className="text-sm font-semibold text-accent">{num("data")}</span>The data
                  </h2>
                  <div className="mt-4 rounded-2xl bg-frost p-4 sm:p-5">
                    <TripsChart />
                  </div>
                  <div className="mt-3 rounded-2xl bg-frost p-4 sm:p-5">
                    <ModelChart />
                  </div>
                </section>
              )}

              <section className="rounded-2xl bg-frost p-5">
                <h2 className="text-[13px] font-semibold text-accent">Problem solved</h2>
                <p className="mt-3 text-sm leading-relaxed text-muted"><RichText text={project.problem} />
                </p>
              </section>
            </div>

            <aside className="h-fit space-y-8 rounded-2xl bg-frost p-6 md:sticky md:top-24">
              {project.metrics && project.metrics.length > 0 && (
                <SidebarBlock title="Highlights">
                  <ul className="space-y-2.5">
                    {project.metrics.map((m) => (
                      <li key={m} className="flex items-start gap-2 text-sm text-muted">
                        <Zap size={13} className="mt-0.5 shrink-0 text-accent" aria-hidden="true" />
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
              className="group mt-20 flex items-center justify-between gap-6 rounded-2xl bg-frost p-6 transition-colors hover:bg-pebble"
            >
              <div>
                <p className="text-[13px] font-semibold text-ink">
                  Next project
                </p>
                <p className="mt-2 text-lg font-medium text-ink">{next.title}</p>
                <p className="mt-0.5 text-sm text-muted">{next.tagline}</p>
              </div>
              <ArrowRight
                aria-hidden="true"
                size={20}
                className="shrink-0 text-subtle transition-transform duration-200 group-hover:translate-x-1 group-hover:text-accent"
              />
            </Link>
          )}
        </article>
      </main>
      <Footer />
    </>
  );
}
