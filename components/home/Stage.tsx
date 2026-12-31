"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { personalInfo, projects } from "@/lib/data";
import { introTheme, projectTheme } from "@/lib/projectTheme";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/Button";
import { Orb } from "@/components/ui/Orb";
import { Spheres } from "@/components/three/Spheres";

const WIDE = { x: 0.72, y: 0.52, half: 0.23, tall: 0.36 };
const NARROW_HERO = { x: 0.5, y: 0.275, half: 0.42, tall: 0.185 };
const NARROW_PROJECTS = { x: 0.5, y: 0.235, half: 0.42, tall: 0.15 };

/**
 * Hero and projects share one 3D form. Scrolling to the projects, or choosing
 * another one, turns the same spheres into something else.
 */
export function Stage() {
  const [inProjects, setInProjects] = useState(false);
  const [selected, setSelected] = useState(projects[0].id);
  const section = useRef<HTMLElement>(null);
  const hover = useRef<ReturnType<typeof setTimeout>>(undefined);

  useEffect(() => {
    // "In projects" once the section passes the middle of the screen.
    const io = new IntersectionObserver(([e]) => setInProjects(e.isIntersecting || e.boundingClientRect.top < 0), {
      rootMargin: "-55% 0px -45% 0px",
    });
    io.observe(section.current!);
    return () => {
      io.disconnect();
      clearTimeout(hover.current);
    };
  }, []);

  const theme = useMemo(() => (inProjects ? projectTheme(selected) : introTheme), [inProjects, selected]);

  return (
    <div className="relative">
      {/* Shared backdrop: a soft light in the colour of the form, and the form */}
      <div className="absolute inset-0">
        <div className="sticky top-0 h-[100svh] overflow-hidden">
          {[introTheme, ...projects.map((p) => projectTheme(p.id))].map((t) => (
            <div
              key={t.shape}
              aria-hidden="true"
              className={cn(
                "absolute inset-0 transition-opacity duration-1000 [--x:50%] [--y:28%] lg:[--x:72%] lg:[--y:48%]",
                t === theme ? "opacity-100" : "opacity-0",
              )}
              style={{ background: `radial-gradient(46rem 40rem at var(--x) var(--y), ${t.tint}, transparent 72%)` }}
            />
          ))}
          <div aria-hidden="true" className="absolute inset-x-0 bottom-0 h-40 bg-gradient-to-b from-transparent to-ground" />
          <Spheres theme={theme} wide={WIDE} narrow={inProjects ? NARROW_PROJECTS : NARROW_HERO} className="absolute inset-0" />
        </div>
      </div>

      <section className="shell pointer-events-none relative flex min-h-[100svh] flex-col justify-end pb-14 lg:justify-center lg:pb-0">
        <div className="pointer-events-auto max-w-[620px]">
          <h1 className="settle text-balance text-[clamp(2.9rem,12vw,3.6rem)] font-medium leading-[0.98] tracking-[-0.05em] text-ink md:text-[5.25rem]">
            {personalInfo.name}
          </h1>
          <p className="settle mt-6 max-w-[42ch] text-pretty lg:max-w-[min(42ch,40vw)] text-lg leading-relaxed text-muted [animation-delay:.12s] md:text-xl md:leading-relaxed">
            {personalInfo.subtitle}
          </p>
          <div className="settle mt-8 flex flex-wrap items-center gap-3 [animation-delay:.24s]">
            <Button href="#projects" size="lg">
              See my work
            </Button>
            <Button href="#contact" variant="secondary" size="lg">
              Get in touch
            </Button>
          </div>
          <p className="settle mt-6 text-[15px] text-muted [animation-delay:.36s]">
            Available for internships &amp; junior roles
          </p>
        </div>
        <p className="settle absolute bottom-7 right-10 hidden max-w-[34ch] text-right text-sm leading-relaxed text-muted [animation-delay:1.4s] lg:block">
          973 spheres, one for each day of Madrid bike-share data I&apos;ve worked with. Drag them, or click to scatter.
        </p>
      </section>

      <section
        ref={section}
        id="projects"
        className="shell pointer-events-none relative flex min-h-[100svh] flex-col justify-end pb-6 pt-24 lg:justify-center lg:pb-8"
      >
        <div className="pointer-events-auto -mx-3 rounded-card bg-white/70 px-5 pb-2 pt-5 shadow-lift backdrop-blur-xl lg:mx-0 lg:max-w-[500px] lg:rounded-none lg:bg-transparent lg:p-0 lg:shadow-none lg:backdrop-blur-none">
          <h2 className="px-1 text-2xl font-medium tracking-snug text-ink lg:px-0 lg:text-[3.5rem] lg:leading-none lg:tracking-display">
            Projects
          </h2>
          <ul className="mt-3 lg:mt-8">
            {projects.map((p) => {
              const on = p.id === selected;
              return (
                <li key={p.id} className="border-t border-ink/10 lg:last:border-b">
                  <h3>
                    <button
                      type="button"
                      aria-expanded={on}
                      aria-controls={`panel-${p.id}`}
                      onClick={() => setSelected(p.id)}
                      onPointerEnter={(e) => {
                        if (e.pointerType !== "mouse") return;
                        hover.current = setTimeout(() => setSelected(p.id), 140);
                      }}
                      onPointerLeave={() => clearTimeout(hover.current)}
                      className={cn(
                        "flex w-full items-center gap-4 py-3 text-left text-lg font-medium tracking-snug transition-colors duration-300 lg:py-4 lg:text-2xl",
                        on ? "text-ink" : "text-muted hover:text-ink",
                      )}
                    >
                      <Orb id={p.id} className={cn("transition-transform duration-500", on ? "scale-125" : "scale-75")} />
                      {p.title}
                    </button>
                  </h3>
                  <div id={`panel-${p.id}`} className="reveal project-panel" data-open={on}>
                    <div>
                      <div className="pb-3 pl-8 pr-2 lg:pb-6">
                        <p className="text-pretty text-[17px] leading-relaxed text-muted">{p.tagline}</p>
                        {p.metrics?.[0] && (
                          <p className="mt-2 text-[17px] font-medium tracking-snug text-ink">
                            {p.metrics[0].replace(" · ", ", ")}
                          </p>
                        )}
                        <div className="mt-3 flex flex-wrap gap-3 pb-3">
                          <Button href={`/projects/${p.id}`} ariaLabel={`Read more about ${p.title}`}>
                            Read more
                          </Button>
                          {p.githubUrl && (
                            <Button href={p.githubUrl} external variant="secondary" ariaLabel={`Code of ${p.title} on GitHub`}>
                              Code
                            </Button>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                </li>
              );
            })}
          </ul>
          <noscript>
            <style>{`.project-panel{grid-template-rows:1fr;opacity:1;visibility:visible}`}</style>
            {projects.map((p) => (
              <Link key={p.id} href={`/projects/${p.id}`} className="mr-4 underline">
                {p.title}
              </Link>
            ))}
          </noscript>
        </div>
      </section>
    </div>
  );
}
