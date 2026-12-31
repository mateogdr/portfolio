import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { TripsChart } from "@/components/charts/TripsChart";
import { ModelChart } from "@/components/charts/ModelChart";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { Button } from "@/components/ui/Button";
import { RichText } from "@/components/ui/RichText";
import { BeatModel } from "@/components/projects/BeatModel";
import { ProjectForm } from "@/components/projects/ProjectForm";
import { Orb } from "@/components/ui/Orb";
import { personalInfo, projects } from "@/lib/data";
import { projectTheme } from "@/lib/projectTheme";
import { SITE_NAME } from "@/lib/site";
import { cn } from "@/lib/utils";

type Props = { params: Promise<{ id: string }> };

export function generateStaticParams() {
  return projects.map((p) => ({ id: p.id }));
}

export const dynamicParams = false;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  const project = projects.find((p) => p.id === id);
  if (!project) return {};
  const title = `${project.title} | ${personalInfo.name}`;
  // First sentence of the overview, without link markup.
  const description =
    project.metaDescription ?? project.description.replace(/\[([^\]]+)\]\([^)]+\)/g, "$1").split(/(?<=\.)\s/)[0];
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

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section>
      <h2 className="text-3xl font-medium tracking-display text-ink md:text-4xl">{title}</h2>
      <div className="mt-5 max-w-[66ch] text-pretty text-lg leading-relaxed text-muted">{children}</div>
    </section>
  );
}

function List({ items, id }: { items: string[]; id: string }) {
  return (
    <ul className="space-y-4">
      {items.map((d) => (
        <li key={d} className="flex gap-4">
          <Orb id={id} className="mt-[9px] h-3 w-3" />
          <span>
            <RichText text={d} />
          </span>
        </li>
      ))}
    </ul>
  );
}

export default async function ProjectPage({ params }: Props) {
  const { id } = await params;
  const index = projects.findIndex((p) => p.id === id);
  if (index === -1) notFound();

  const project = projects[index];
  const theme = projectTheme(project.id);
  const others = projects.filter((p) => p.id !== project.id);
  const isBicimad = project.id === "bicimad-forecast";
  const facts = [
    ["Date", project.period],
    ["Context", project.context?.replace(" · ", ", ")],
    ["Built with", project.stack.join(", ")],
  ].filter((f): f is [string, string] => Boolean(f[1]));

  return (
    <>
      <Navbar />
      <main>
        <article>
          <header className="relative overflow-hidden">
            <div
              aria-hidden="true"
              className="absolute inset-0 [--x:50%] [--y:28%] lg:[--x:72%] lg:[--y:50%]"
              style={{ background: `radial-gradient(46rem 40rem at var(--x) var(--y), ${theme.tint}, transparent 72%)` }}
            />
            <div aria-hidden="true" className="absolute inset-x-0 bottom-0 h-40 bg-gradient-to-b from-transparent to-ground" />
            <ProjectForm shape={theme.shape} colors={theme.colors} />
            <div className="shell pointer-events-none relative flex min-h-[88svh] flex-col justify-end pb-12 lg:min-h-[86svh] lg:justify-center lg:pb-0 lg:pt-16">
              <div className="pointer-events-auto max-w-[580px]">
                <h1 className="settle text-balance text-[clamp(2.6rem,11vw,3.4rem)] font-medium leading-none tracking-[-0.05em] text-ink md:text-7xl md:leading-none">
                  {project.title}
                </h1>
                <p className="settle mt-6 max-w-[36ch] text-pretty text-xl leading-relaxed text-muted [animation-delay:.1s] md:text-2xl md:leading-snug">
                  {project.tagline}
                </p>
                {(project.githubUrl || project.liveUrl) && (
                  <div className="settle mt-8 flex flex-wrap gap-3 [animation-delay:.2s]">
                    {project.liveUrl && (
                      <Button href={project.liveUrl} external size="lg">
                        Open the project
                      </Button>
                    )}
                    {project.githubUrl && (
                      <Button href={project.githubUrl} external size="lg">
                        Source code on GitHub
                      </Button>
                    )}
                  </div>
                )}
              </div>
            </div>
          </header>

          {project.metrics && project.metrics.length > 0 && (
            <div className="shell relative">
              <ul className="card grid gap-5 p-7 md:grid-cols-3 md:gap-10 md:p-10">
                {project.metrics.map((m) => (
                  <li key={m} className="text-pretty text-xl font-medium leading-snug tracking-snug text-ink">
                    {m.replace(" · ", ", ")}
                  </li>
                ))}
              </ul>
            </div>
          )}

          <div className="shell grid gap-14 pt-20 md:pt-28 lg:grid-cols-[1.9fr_1fr] lg:gap-24">
            <div className="space-y-16">
              <Section title="Overview">
                <p>
                  <RichText text={project.description} />
                </p>
              </Section>
              <Section title="The problem">
                <p>
                  <RichText text={project.problem} />
                </p>
              </Section>
              {project.details && project.details.length > 0 && (
                <Section title="What I did">
                  <List items={project.details} id={project.id} />
                </Section>
              )}
              {project.results && project.results.length > 0 && (
                <Section title="Results">
                  <List items={project.results} id={project.id} />
                </Section>
              )}
            </div>

            <div className="h-fit lg:sticky lg:top-28">
              <dl className="space-y-6">
                {facts.map(([k, v]) => (
                  <div key={k}>
                    <dt className="text-[15px] text-muted">{k}</dt>
                    <dd className="mt-1 text-[17px] font-medium leading-snug tracking-snug text-ink">{v}</dd>
                  </div>
                ))}
              </dl>
              {project.image && (
                <div
                  className={cn(
                    "relative mt-9 aspect-[16/9] max-w-md overflow-hidden rounded-card shadow-lift",
                    project.imageFit === "logo" && (project.logoBackground === "dark" ? "bg-ink" : "bg-paper"),
                  )}
                >
                  <Image
                    src={project.image}
                    alt=""
                    fill
                    sizes="(min-width: 1024px) 400px, 100vw"
                    className={project.imageFit === "logo" ? "object-contain p-9" : "object-cover"}
                  />
                </div>
              )}
            </div>
          </div>

          {isBicimad && (
            <div className="shell space-y-8 pt-20 md:pt-28">
              <div className="grid gap-8 lg:grid-cols-[1.6fr_1fr]">
                <section className="card p-6 md:p-10">
                  <h2 className="text-2xl font-medium tracking-snug text-ink">Daily BiciMAD trip totals</h2>
                  <p className="mb-6 mt-1 text-[15px] text-muted">
                    February 2024 to September 2026. The strong line is the 7-day average.
                  </p>
                  <TripsChart />
                </section>
                <section className="card p-6 md:p-10">
                  <h2 className="mb-7 text-2xl font-medium tracking-snug text-ink">Error of each model</h2>
                  <ModelChart />
                </section>
              </div>
              <BeatModel />
            </div>
          )}

          <nav aria-label="Other projects" className="shell pt-24 md:pt-32">
            <ul className="grid gap-5 md:grid-cols-3">
              {others.map((p) => (
                <li key={p.id}>
                  <Link
                    href={`/projects/${p.id}`}
                    className="card group flex h-full flex-col p-7 transition-transform duration-300 ease-out hover:-translate-y-1.5"
                  >
                    <Orb id={p.id} className="h-10 w-10 transition-transform duration-500 ease-out group-hover:scale-110" />
                    <span className="mt-8 text-xl font-medium tracking-snug text-ink">{p.title}</span>
                    <span className="mt-1.5 text-pretty text-[15px] leading-relaxed text-muted">{p.tagline}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        </article>
      </main>
      <Footer />
    </>
  );
}
