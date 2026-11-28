"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { Download, FileText, Github, Linkedin, Mail } from "lucide-react";
import { personalInfo, projects } from "@/lib/data";
import { cn } from "@/lib/utils";
import { StatusBadge } from "@/components/ui/Badge";
import { tabs, tabFromHash, type TabId } from "@/components/console/tabs";
import { CVModal } from "@/components/console/CVModal";
import { OverviewPanel } from "@/components/console/panels/OverviewPanel";
import { AboutPanel } from "@/components/console/panels/AboutPanel";
import { ProjectsPanel } from "@/components/console/panels/ProjectsPanel";
import { BackgroundPanel } from "@/components/console/panels/BackgroundPanel";
import { ContactPanel } from "@/components/console/panels/ContactPanel";

const EASE: [number, number, number, number] = [0.21, 0.47, 0.32, 0.98];

/** Live Madrid time, rendered only on the client to avoid a hydration mismatch. */
function MadridClock() {
  const [now, setNow] = useState<string | null>(null);
  useEffect(() => {
    const fmt = new Intl.DateTimeFormat("en-GB", {
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
      timeZone: "Europe/Madrid",
    });
    const tick = () => setNow(fmt.format(new Date()));
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, []);
  return <span suppressHydrationWarning>{now ?? "--:--:--"}</span>;
}

const socials = [
  { label: "GitHub", href: personalInfo.github, Icon: Github },
  { label: "LinkedIn", href: personalInfo.linkedin, Icon: Linkedin },
  { label: "Email", href: `mailto:${personalInfo.email}`, Icon: Mail },
];

export function Console() {
  const [tab, setTab] = useState<TabId>("overview");
  const [project, setProject] = useState(projects[0].id);
  const [cvOpen, setCvOpen] = useState(false);
  const mainRef = useRef<HTMLElement>(null);

  const go = useCallback((next: TabId, projectId?: string) => {
    if (projectId) setProject(projectId);
    setTab(next);
    history.replaceState(null, "", next === "overview" ? "/" : `#${next}`);
    mainRef.current?.scrollTo({ top: 0 });
    window.scrollTo({ top: 0 });
  }, []);

  // Open the tab named in the URL hash (e.g. links from project pages).
  useEffect(() => {
    const sync = () => {
      const t = tabFromHash(window.location.hash);
      if (t) setTab(t);
    };
    sync();
    window.addEventListener("hashchange", sync);
    return () => window.removeEventListener("hashchange", sync);
  }, []);

  // Keyboard shortcuts 1–5.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const el = e.target as HTMLElement;
      if (el.closest("input, textarea, [contenteditable]") || e.metaKey || e.ctrlKey || e.altKey) return;
      const i = Number(e.key) - 1;
      if (i >= 0 && i < tabs.length) go(tabs[i].id);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [go]);

  const current = tabs.find((t) => t.id === tab)!;

  return (
    <div className="relative min-h-screen lg:grid lg:h-screen lg:grid-cols-[248px_1fr] lg:overflow-hidden">
      {/* Background: blueprint grid + soft blue glow */}
      <div className="pointer-events-none fixed inset-0 bg-grid-pattern bg-grid-sm mask-fade" aria-hidden="true" />
      <div
        className="pointer-events-none fixed -right-40 -top-40 h-[560px] w-[560px] rounded-full opacity-[0.16] blur-[140px]"
        style={{ background: "#5b8cff" }}
        aria-hidden="true"
      />

      {/* ── Sidebar (desktop) ───────────────────────────────────────────── */}
      <aside className="relative z-10 hidden h-screen flex-col border-r border-line bg-canvas/70 backdrop-blur lg:flex">
        <div className="border-b border-line px-5 py-5">
          <Link href="/" onClick={() => go("overview")} className="flex items-center gap-1.5 font-mono text-sm text-bone">
            <span className="text-signal">~/</span>mateo
            <span className="h-4 w-[7px] animate-blink bg-signal" aria-hidden="true" />
          </Link>
          <p className="mt-1 font-mono text-[11px] text-mist">data systems engineering</p>
        </div>

        <nav className="flex-1 px-3 py-4" aria-label="Sections">
          {tabs.map((t, i) => {
            const active = t.id === tab;
            const Icon = t.icon;
            return (
              <button
                key={t.id}
                onClick={() => go(t.id)}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "relative mb-1 flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left text-sm transition-colors",
                  active ? "text-bone" : "text-ash hover:bg-raised hover:text-bone",
                )}
              >
                {active && (
                  <motion.span
                    layoutId="nav-active"
                    className="absolute inset-0 rounded-lg border border-line-strong bg-raised"
                    transition={{ duration: 0.3, ease: EASE }}
                  />
                )}
                <Icon size={16} className={cn("relative", active ? "text-signal" : "text-mist")} />
                <span className="relative flex-1">{t.label}</span>
                <kbd className="relative rounded border border-line px-1.5 font-mono text-[10px] text-mist">
                  {i + 1}
                </kbd>
              </button>
            );
          })}
        </nav>

        <div className="space-y-3 border-t border-line px-5 py-5">
          <button
            onClick={() => setCvOpen(true)}
            className="flex w-full items-center gap-2 rounded-lg border border-line-strong px-3 py-2 text-sm text-bone transition-colors hover:bg-raised"
          >
            <FileText size={14} className="text-signal" /> Preview CV
          </button>
          <a
            href="/cv.pdf"
            target="_blank"
            rel="noopener noreferrer"
            className="flex w-full items-center gap-2 rounded-lg bg-bone px-3 py-2 text-sm font-medium text-canvas transition-colors hover:bg-white"
          >
            <Download size={14} /> Download CV
          </a>
          <div className="flex items-center justify-between pt-1">
            <div className="flex gap-1">
              {socials.map(({ label, href, Icon }) => (
                <a
                  key={label}
                  href={href}
                  target={href.startsWith("mailto") ? undefined : "_blank"}
                  rel="noopener noreferrer"
                  aria-label={label}
                  className="rounded-md p-1.5 text-mist transition-colors hover:bg-raised hover:text-signal"
                >
                  <Icon size={15} />
                </a>
              ))}
            </div>
            <span className="font-mono text-[10px] text-mist">cv: Nov 2026</span>
          </div>
        </div>
      </aside>

      {/* ── Main ─────────────────────────────────────────────────────────── */}
      <div className="relative z-10 flex min-h-screen flex-col lg:h-screen lg:min-h-0">
        {/* Top bar */}
        <header className="sticky top-0 z-20 flex h-14 shrink-0 items-center justify-between gap-4 border-b border-line bg-canvas/80 px-4 backdrop-blur-md sm:px-6">
          <div className="flex min-w-0 items-center gap-3">
            <Link href="/" onClick={() => go("overview")} className="font-mono text-sm text-bone lg:hidden">
              <span className="text-signal">~/</span>mateo
            </Link>
            <p className="hidden truncate font-mono text-xs text-mist sm:block lg:text-[13px]">
              <span className="text-smoke">~/</span>mateo<span className="text-smoke">/</span>
              <span className="text-bone">{current.id}</span>
            </p>
          </div>
          <div className="flex items-center gap-3">
            <span className="hidden md:inline-flex">
              <StatusBadge>Available for internships &amp; junior roles</StatusBadge>
            </span>
            <span className="hidden font-mono text-[11px] text-mist sm:inline">
              Madrid <span className="text-ash"><MadridClock /></span>
            </span>
            <a
              href="/cv.pdf"
              target="_blank"
              rel="noopener noreferrer"
              className="rounded-lg bg-bone px-3 py-1.5 text-xs font-medium text-canvas lg:hidden"
            >
              CV
            </a>
          </div>
        </header>

        <main
          ref={mainRef}
          className="flex-1 px-4 pb-28 pt-5 sm:px-6 sm:pt-6 lg:overflow-y-auto lg:pb-8"
        >
          <AnimatePresence mode="wait">
            <motion.div
              key={tab}
              initial={{ opacity: 0, y: 16, filter: "blur(6px)" }}
              animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
              exit={{ opacity: 0, y: -8, filter: "blur(4px)" }}
              transition={{ duration: 0.35, ease: EASE }}
              className="mx-auto max-w-[1280px]"
            >
              {tab === "overview" && <OverviewPanel go={go} />}
              {tab === "about" && <AboutPanel />}
              {tab === "projects" && <ProjectsPanel selected={project} onSelect={setProject} />}
              {tab === "background" && <BackgroundPanel />}
              {tab === "contact" && <ContactPanel />}
            </motion.div>
          </AnimatePresence>

          <footer className="mx-auto mt-10 flex max-w-[1280px] flex-wrap items-center justify-between gap-2 border-t border-line pt-4 font-mono text-[11px] text-mist">
            <span>© {new Date().getFullYear()} {personalInfo.name} · {personalInfo.location}</span>
            <span className="hidden lg:inline">press 1–5 to switch panels</span>
          </footer>
        </main>
      </div>

      {/* ── Tab bar (mobile) ─────────────────────────────────────────────── */}
      <nav
        className="fixed inset-x-3 bottom-3 z-40 grid grid-cols-5 rounded-2xl border border-line-strong bg-surface/90 p-1 backdrop-blur-md lg:hidden"
        aria-label="Sections"
      >
        {tabs.map((t) => {
          const active = t.id === tab;
          const Icon = t.icon;
          return (
            <button
              key={t.id}
              onClick={() => go(t.id)}
              aria-current={active ? "page" : undefined}
              className={cn(
                "relative flex flex-col items-center gap-1 rounded-xl py-2 text-[10px] transition-colors",
                active ? "text-bone" : "text-mist",
              )}
            >
              {active && (
                <motion.span
                  layoutId="tab-active"
                  className="absolute inset-0 rounded-xl bg-raised"
                  transition={{ duration: 0.3, ease: EASE }}
                />
              )}
              <Icon size={17} className={cn("relative", active && "text-signal")} />
              <span className="relative">{t.label}</span>
            </button>
          );
        })}
      </nav>

      <AnimatePresence>{cvOpen && <CVModal onClose={() => setCvOpen(false)} />}</AnimatePresence>
    </div>
  );
}
