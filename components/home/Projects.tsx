"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { hasPlan, Plan } from "@/components/plan";
import { LightCard } from "@/components/ui/LightCard";
import { projects } from "@/lib/data";
import { cn } from "@/lib/utils";

const tabId = (id: string) => `tab-${id}`;

/** The projects behind a selector: one drawing at a time, so the page can be explored or scrolled past. */
export function Projects() {
  const [chosen, setChosen] = useState(projects[0].id);
  // The first drawing waits, faint, until it is on screen.
  const [drawing, setDrawing] = useState<"play" | "wait" | undefined>(undefined);
  const section = useRef<HTMLElement>(null);
  const plan = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const fromHash = () => {
      const id = decodeURIComponent(location.hash.slice(1));
      if (!projects.some((p) => p.id === id)) return;
      setChosen(id);
      section.current?.scrollIntoView();
    };
    fromHash();
    addEventListener("hashchange", fromHash);
    return () => removeEventListener("hashchange", fromHash);
  }, []);

  useEffect(() => {
    const el = plan.current;
    if (!el || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    if (el.getBoundingClientRect().top < innerHeight) return; // already seen: leave it complete
    setDrawing("wait");
    const io = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        setDrawing("play");
        io.disconnect();
      },
      { rootMargin: "0px 0px -18% 0px" },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const choose = (id: string) => {
    setChosen(id);
    setDrawing("play");
    history.replaceState(null, "", `#${id}`);
  };
  const onKeyDown = (e: React.KeyboardEvent) => {
    const i = projects.findIndex((p) => p.id === chosen);
    const to = { ArrowRight: i + 1, ArrowDown: i + 1, ArrowLeft: i - 1, ArrowUp: i - 1, Home: 0, End: projects.length - 1 }[
      e.key
    ];
    if (to === undefined) return;
    e.preventDefault();
    const { id } = projects[(to + projects.length) % projects.length];
    choose(id);
    document.getElementById(tabId(id))?.focus();
  };

  return (
    <section ref={section} id="projects" className="bp-projects">
      <div className="bp-shell">
        <h2 className="bp-heading">Projects</h2>
        <div
          role="tablist"
          aria-label="Projects"
          onKeyDown={onKeyDown}
          className="mt-8 grid grid-cols-2 gap-x-5 lg:mt-10 lg:grid-cols-4 lg:gap-x-8"
        >
          {projects.map((p) => (
            <button
              key={p.id}
              id={tabId(p.id)}
              type="button"
              role="tab"
              aria-selected={chosen === p.id}
              aria-controls={p.id}
              tabIndex={chosen === p.id ? 0 : -1}
              onClick={() => choose(p.id)}
              className="bp-tab"
            >
              {p.title}
            </button>
          ))}
        </div>

        <div ref={plan} className="grid">
          {projects.map((p) => {
            const on = chosen === p.id;
            const { problem, results, limitation } = p.summary;
            return (
              <article
                key={p.id}
                id={p.id}
                role="tabpanel"
                aria-labelledby={tabId(p.id)}
                className={cn("bp-panel", !on && "max-lg:hidden lg:invisible")}
              >
                <h3 className="bp-panel-title">{p.title}</h3>
                <div className="flex flex-col gap-4 pt-7 lg:flex-row lg:items-center lg:justify-between lg:pt-8">
                  <p className="text-pretty text-[17px] leading-[1.5] text-silk lg:text-[21px]">{p.tagline}</p>
                  <div className="flex shrink-0 items-center gap-7">
                    <Link href={`/projects/${p.id}`} className="bp-button" aria-label={`Read more about ${p.title}`}>
                      Read more
                    </Link>
                    {p.githubUrl && (
                      <a
                        href={p.githubUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="bp-link"
                        aria-label={`Code of ${p.title} on GitHub (opens in a new tab)`}
                      >
                        Code
                      </a>
                    )}
                  </div>
                </div>
                {hasPlan(p.id) && (
                  <div className="mt-10 lg:mt-9">
                    <Plan id={p.id} state={on ? drawing : undefined} />
                  </div>
                )}
                <div className={cn("mt-12 grid gap-4 lg:mt-10 lg:gap-5", limitation ? "lg:grid-cols-3" : "lg:grid-cols-2")}>
                  {[
                    ["The problem", problem],
                    [p.results || limitation ? "Results" : "At a glance", results],
                    ["Known limitation", limitation],
                  ].map(
                    ([title, text]) =>
                      text && (
                        <LightCard key={title} className="bp-card-small">
                          <h4 className="text-[17px] font-medium text-silk">{title}</h4>
                          <p className="mt-2 text-pretty text-[15px] leading-[1.6]">{text}</p>
                        </LightCard>
                      ),
                  )}
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
