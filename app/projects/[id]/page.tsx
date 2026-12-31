import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { TripsChart } from "@/components/charts/TripsChart";
import { ModelChart } from "@/components/charts/ModelChart";
import { hasPlan, Plan } from "@/components/plan";
import { LightCard } from "@/components/ui/LightCard";
import { RichText } from "@/components/ui/RichText";
import { BeatModel } from "@/components/projects/BeatModel";
import { personalInfo, projects } from "@/lib/data";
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
      <h2 className="bp-title">{title}</h2>
      <div className="mt-5 max-w-[66ch] text-pretty text-[17px] leading-[1.65] lg:text-lg lg:leading-[1.65]">{children}</div>
    </section>
  );
}

function List({ items }: { items: string[] }) {
  return (
    <ul className="space-y-5">
      {items.map((d) => (
        <li key={d} className="flex gap-5">
          <span aria-hidden="true" className="mt-[0.8em] h-px w-5 shrink-0 bg-beam" />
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
  const others = projects.filter((p) => p.id !== project.id);
  const isBicimad = project.id === "bicimad-forecast";
  const facts = [
    ["Date", project.period],
    ["Context", project.context?.replace(" · ", ", ")],
    ["Built with", project.stack.join(", ")],
  ].filter((f): f is [string, string] => Boolean(f[1]));

  return (
    <main className="bp-page">
      <article>
        <header className="bp-shell pt-32 lg:pt-40">
          <div className="flex flex-col gap-7 lg:flex-row lg:items-end lg:justify-between lg:gap-16">
            <div>
              <h1 className="bp-display">{project.title}</h1>
              <p className="mt-5 max-w-[44ch] text-pretty text-[19px] leading-[1.45] lg:text-[22px]">{project.tagline}</p>
            </div>
            {(project.githubUrl || project.liveUrl) && (
              <div className="flex shrink-0 flex-wrap items-center gap-x-7 gap-y-2">
                {project.liveUrl && (
                  <a href={project.liveUrl} target="_blank" rel="noopener noreferrer" className="bp-button">
                    Open the project
                  </a>
                )}
                {project.githubUrl && (
                  <a
                    href={project.githubUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={project.liveUrl ? "bp-link" : "bp-button"}
                  >
                    Source code on GitHub
                  </a>
                )}
              </div>
            )}
          </div>
          {hasPlan(project.id) && (
            <div className="mt-16 lg:mt-24">
              <Plan id={project.id} state="play" />
            </div>
          )}
        </header>

        {project.metrics && project.metrics.length > 0 && (
          <div className="bp-shell pt-20 lg:pt-28">
            <LightCard>
              <ul className="grid gap-5 md:grid-cols-3 md:gap-10">
                {project.metrics.map((m) => (
                  <li key={m} className="bp-subheading text-pretty">
                    {m.replace(" · ", ", ")}
                  </li>
                ))}
              </ul>
            </LightCard>
          </div>
        )}

        <div className="bp-shell grid gap-14 pt-20 lg:grid-cols-[1.9fr_1fr] lg:gap-24 lg:pt-28">
          <div className="space-y-16 lg:space-y-20">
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
                <List items={project.details} />
              </Section>
            )}
            {project.results && project.results.length > 0 && (
              <Section title="Results">
                <List items={project.results} />
              </Section>
            )}
          </div>

          <div className="h-fit lg:sticky lg:top-28">
            <dl className="space-y-6">
              {facts.map(([k, v]) => (
                <div key={k}>
                  <dt className="text-[15px]">{k}</dt>
                  <dd className="mt-1 text-[17px] leading-snug text-silk">{v}</dd>
                </div>
              ))}
            </dl>
            {project.image && (
              <div
                className={cn(
                  "relative mt-9 aspect-[16/9] max-w-md overflow-hidden rounded-2xl",
                  project.imageFit === "logo" && (project.logoBackground === "dark" ? "bg-[#17181b]" : "bg-white"),
                )}
              >
                <Image
                  src={project.image}
                  alt=""
                  fill
                  sizes="(min-width: 1024px) 400px, 100vw"
                  className={project.imageFit === "logo" ? "object-contain p-9" : "object-cover brightness-[.8]"}
                />
              </div>
            )}
          </div>
        </div>

        {isBicimad && (
          <div className="bp-shell space-y-5 pt-20 lg:pt-28">
            <div className="grid gap-5 lg:grid-cols-[1.6fr_1fr]">
              <LightCard>
                <h2 className="bp-subheading">Daily BiciMAD trip totals</h2>
                <p className="mb-6 mt-2 text-[15px]">February 2024 to September 2026. The strong line is the 7-day average.</p>
                <TripsChart />
              </LightCard>
              <LightCard>
                <h2 className="bp-subheading mb-7">Error of each model</h2>
                <ModelChart />
              </LightCard>
            </div>
            <BeatModel />
          </div>
        )}

        <nav aria-label="Other projects" className="bp-shell pt-24 lg:pt-36">
          <ul className="grid gap-5 md:grid-cols-3">
            {others.map((p) => (
              <li key={p.id}>
                <LightCard className="h-full">
                  <Link href={`/projects/${p.id}`} className="bp-subheading after:absolute after:-inset-[clamp(24px,3vw,40px)]">
                    {p.title}
                  </Link>
                  <p className="mt-2 text-pretty text-[15px] leading-relaxed">{p.tagline}</p>
                </LightCard>
              </li>
            ))}
          </ul>
        </nav>
      </article>
    </main>
  );
}
