"use client";

import { motion, type Variants } from "framer-motion";
import { ArrowUpRight, Download, Github, Linkedin } from "lucide-react";
import { personalInfo } from "@/lib/data";
import { Button } from "@/components/ui/Button";
import { StatusBadge } from "@/components/ui/Badge";

const EASE: [number, number, number, number] = [0.21, 0.47, 0.32, 0.98];

const container: Variants = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: { staggerChildren: 0.1, delayChildren: 0.1 },
  },
};

const item: Variants = {
  hidden: { opacity: 0, y: 20 },
  show: { opacity: 1, y: 0, transition: { duration: 0.55, ease: EASE } },
};

const stats = [
  { value: "3", label: "Projects built" },
  { value: "2+", label: "Years coding" },
  { value: "3rd year", label: "Data Systems Eng. · UPM" },
  { value: "C1", label: "English · IELTS 7.0" },
];

/** Terminal window printing the profile as JSON. Purely presentational. */
function ProfileTerminal() {
  const rows: [string, string][] = [
    ["name", `"${personalInfo.name}"`],
    ["role", `"${personalInfo.title}"`],
    ["school", `"ETSIT-UPM · 3rd year"`],
    ["location", `"${personalInfo.location}"`],
    ["stack", `["Python", "SQL", "pandas", "scikit-learn"]`],
    ["focus", `["data platforms", "ML", "quant finance"]`],
    ["open_to", `"internships & junior roles"`],
  ];

  return (
    <div className="relative overflow-hidden rounded-xl border border-line-strong bg-surface/90 shadow-[0_0_80px_-20px_rgba(212,255,63,0.18)] backdrop-blur">
      {/* Window chrome */}
      <div className="flex items-center gap-2 border-b border-line px-4 py-3">
        <span className="h-2.5 w-2.5 rounded-full bg-line-strong" />
        <span className="h-2.5 w-2.5 rounded-full bg-line-strong" />
        <span className="h-2.5 w-2.5 rounded-full bg-line-strong" />
        <span className="ml-3 font-mono text-[11px] text-mist">profile.json — zsh</span>
      </div>

      <div className="overflow-x-auto p-5 font-mono text-[12.5px] leading-[1.75] sm:text-[13px]">
        <p className="text-mist">
          <span className="text-signal">mateo@upm</span>
          <span className="text-smoke">:</span>
          <span className="text-ash">~</span>
          <span className="text-smoke">$ </span>
          <span className="text-bone">cat profile.json</span>
        </p>
        <p className="text-ash">{"{"}</p>
        {rows.map(([k, v], i) => (
          <p key={k} className="break-words pl-4 sm:whitespace-nowrap">
            <span className="text-mist">&quot;{k}&quot;</span>
            <span className="text-smoke">: </span>
            <span className={k === "open_to" ? "text-signal" : "text-bone"}>{v}</span>
            {i < rows.length - 1 && <span className="text-smoke">,</span>}
          </p>
        ))}
        <p className="text-ash">{"}"}</p>
        <p className="mt-1 text-mist">
          <span className="text-signal">mateo@upm</span>
          <span className="text-smoke">:</span>
          <span className="text-ash">~</span>
          <span className="text-smoke">$ </span>
          <span className="inline-block h-[14px] w-[7px] translate-y-[2px] animate-blink bg-signal" />
        </p>
      </div>
    </div>
  );
}

export function Hero() {
  const handleScrollToProjects = () => {
    document.querySelector("#projects")?.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <section className="relative flex min-h-screen flex-col justify-center overflow-hidden pt-16">
      {/* Blueprint grid */}
      <div
        className="mask-fade pointer-events-none absolute inset-0 bg-grid-pattern bg-grid-sm"
        aria-hidden="true"
      />
      {/* Lime glow */}
      <div
        className="pointer-events-none absolute -right-40 top-10 h-[520px] w-[520px] rounded-full opacity-[0.10] blur-[120px]"
        style={{ background: "#d4ff3f" }}
        aria-hidden="true"
      />

      <div className="relative mx-auto w-full max-w-6xl px-6 py-20 md:px-8 md:py-28 lg:px-12">
        <div className="grid items-center gap-14 lg:grid-cols-[1.1fr_0.9fr] lg:gap-12">
          <motion.div variants={container} initial="hidden" animate="show" className="min-w-0">
            <motion.div variants={item} className="mb-8">
              <StatusBadge>Available for internships &amp; junior roles</StatusBadge>
            </motion.div>

            <motion.h1
              variants={item}
              className="text-5xl font-medium tracking-display text-bone sm:text-6xl md:text-7xl"
            >
              {personalInfo.name}
            </motion.h1>

            <motion.p
              variants={item}
              className="mt-5 flex items-center gap-3 font-mono text-sm uppercase tracking-stamp text-ash"
            >
              <span className="h-px w-8 bg-signal" aria-hidden="true" />
              {personalInfo.title}
            </motion.p>

            <motion.p
              variants={item}
              className="mt-6 max-w-xl text-lg leading-relaxed text-ash"
            >
              {personalInfo.subtitle}
            </motion.p>

            <motion.div variants={item} className="mt-10 flex flex-wrap items-center gap-3">
              <Button
                onClick={handleScrollToProjects}
                variant="primary"
                size="lg"
                icon={<ArrowUpRight size={16} />}
              >
                View Projects
              </Button>
              <Button
                href="/cv.pdf"
                external
                variant="secondary"
                size="lg"
                icon={<Download size={16} />}
              >
                Download CV
              </Button>
              <div className="flex items-center gap-1">
                {[
                  { label: "GitHub", href: personalInfo.github, Icon: Github },
                  { label: "LinkedIn", href: personalInfo.linkedin, Icon: Linkedin },
                ].map(({ label, href, Icon }) => (
                  <a
                    key={label}
                    href={href}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={label}
                    title={label}
                    className="flex h-12 w-12 items-center justify-center rounded-lg border border-transparent text-ash transition-colors hover:border-line-strong hover:bg-raised hover:text-signal"
                  >
                    <Icon size={18} />
                  </a>
                ))}
              </div>
            </motion.div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.35, ease: EASE }}
            className="min-w-0"
          >
            <ProfileTerminal />
          </motion.div>
        </div>

        {/* Stats row */}
        <motion.dl
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.6, ease: EASE }}
          className="mt-20 grid grid-cols-2 overflow-hidden rounded-xl border border-line bg-line sm:grid-cols-4"
          style={{ gap: "1px" }}
        >
          {stats.map((stat, i) => (
            <div key={stat.label} className="bg-canvas/90 px-5 py-5 backdrop-blur">
              <dt className="font-mono text-[11px] uppercase tracking-stamp text-mist">
                <span className="text-signal">0{i + 1}</span> {stat.label}
              </dt>
              <dd className="mt-2 text-2xl font-medium tracking-heading text-bone sm:text-3xl">
                {stat.value}
              </dd>
            </div>
          ))}
        </motion.dl>
      </div>
    </section>
  );
}
