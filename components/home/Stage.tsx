"use client";

import { useEffect, useRef, useState } from "react";
import { personalInfo, projects } from "@/lib/data";
import { introTheme, projectTheme } from "@/lib/projectTheme";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/Button";
import { Form } from "@/components/three/Form";

/**
 * Hero and projects share one 3D form: scrolling to the projects, or choosing another one,
 * turns the same pieces into something else. On wide screens it has the right half for itself;
 * on narrow ones, a slot of its own in each section. It never shares space with text.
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

  const theme = projectTheme(selected);

  const onKeyDown = (e: React.KeyboardEvent) => {
    const step = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key];
    const from = projects.findIndex((p) => p.id === selected);
    const to = e.key === "Home" ? 0 : e.key === "End" ? projects.length - 1 : step ? from + step : null;
    if (to === null) return;
    e.preventDefault();
    const next = projects[(to + projects.length) % projects.length];
    setSelected(next.id);
    document.getElementById(`tab-${next.id}`)?.focus();
  };

  return (
    <div className="lg:mx-auto lg:grid lg:max-w-[1480px] lg:grid-cols-[minmax(0,1fr)_minmax(0,1.12fr)] lg:pl-10">
      <div>
        <section className="flex flex-col px-6 pb-10 pt-24 md:px-10 lg:min-h-[100svh] lg:justify-center lg:px-0 lg:pb-0 lg:pt-16">
          <h1 className="settle text-balance text-[clamp(2.6rem,11.5vw,3.6rem)] font-medium leading-[0.98] tracking-[-0.05em] text-ink lg:text-[clamp(3.4rem,5.6vw,5.25rem)]">
            {personalInfo.name}
          </h1>
          <Form theme={introTheme} className="-mx-6 mt-2 h-[min(38svh,92vw)] md:-mx-10 md:h-[46svh] lg:hidden" />
          <p className="settle mt-3 max-w-[42ch] text-pretty text-[17px] leading-relaxed text-muted [animation-delay:.12s] md:text-xl md:leading-relaxed lg:mt-6">
            {personalInfo.subtitle}
          </p>
          <div className="settle mt-6 flex flex-wrap items-center gap-3 [animation-delay:.24s] lg:mt-8">
            <Button href="#projects" size="lg">
              See my work
            </Button>
            <Button href="#contact" variant="secondary" size="lg">
              Get in touch
            </Button>
          </div>
          <p className="settle mt-5 max-w-[46ch] text-pretty text-[15px] leading-relaxed text-muted [animation-delay:.36s] lg:mt-6">
            {personalInfo.availability}
          </p>
        </section>

        <section
          ref={section}
          id="projects"
          className="flex scroll-mt-0 flex-col px-6 pt-24 md:px-10 lg:min-h-[100svh] lg:justify-center lg:px-0 lg:pt-20"
        >
          <h2 className="h-section">Projects</h2>
          <div
            role="tablist"
            aria-label="Projects"
            onKeyDown={onKeyDown}
            className="mt-6 grid grid-cols-2 gap-2 lg:mt-9 lg:block lg:border-t lg:border-ink/10"
          >
            {projects.map((p) => {
              const on = p.id === selected;
              return (
                <button
                  key={p.id}
                  type="button"
                  role="tab"
                  id={`tab-${p.id}`}
                  aria-selected={on}
                  aria-controls={`panel-${p.id}`}
                  tabIndex={on ? 0 : -1}
                  onClick={() => setSelected(p.id)}
                  onPointerEnter={(e) => {
                    if (e.pointerType !== "mouse") return;
                    hover.current = setTimeout(() => setSelected(p.id), 140);
                  }}
                  onPointerLeave={() => clearTimeout(hover.current)}
                  className={cn(
                    "flex min-h-[52px] w-full items-center rounded-2xl px-4 py-2 text-left text-[15px] font-medium leading-tight tracking-snug transition-colors duration-300",
                    "lg:rounded-none lg:border-b lg:px-0 lg:py-4 lg:text-2xl",
                    on
                      ? "bg-ink text-white lg:border-ink lg:bg-transparent lg:text-ink"
                      : "bg-white text-ink lg:border-ink/10 lg:bg-transparent lg:text-muted lg:hover:text-ink",
                  )}
                >
                  {p.title}
                </button>
              );
            })}
          </div>

          <Form theme={theme} fromIntro className="-mx-6 mt-3 h-[min(50svh,100vw)] md:-mx-10 lg:hidden" />

          {/* All panels share one cell, so choosing a project never moves the page. */}
          <div className="mt-4 grid lg:mt-7">
            {projects.map((p) => (
              <div
                key={p.id}
                role="tabpanel"
                id={`panel-${p.id}`}
                aria-labelledby={`tab-${p.id}`}
                className={cn(
                  "project-panel col-start-1 row-start-1 transition-opacity duration-500",
                  p.id !== selected && "invisible opacity-0",
                )}
              >
                <p className="max-w-[44ch] text-pretty text-lg leading-relaxed text-ink">{p.tagline}</p>
                {p.metrics && (
                  <ul className="mt-3 space-y-1 text-[17px] leading-relaxed text-muted">
                    {p.metrics.map((m) => (
                      <li key={m}>{m.replace(" · ", ", ")}</li>
                    ))}
                  </ul>
                )}
                <div className="mt-5 flex flex-wrap gap-3">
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
            ))}
          </div>
          <noscript>
            <style>{`.project-panel{grid-area:auto!important;visibility:visible!important;opacity:1!important;margin-bottom:2rem}`}</style>
          </noscript>
        </section>
      </div>

      <div className="hidden lg:block">
        <Form theme={inProjects ? theme : introTheme} className="sticky top-[72px] h-[calc(100svh-72px)]" />
      </div>
    </div>
  );
}
