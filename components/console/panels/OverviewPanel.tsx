"use client";

import { ArrowRight, Download, Github, Linkedin } from "lucide-react";
import { personalInfo } from "@/lib/data";
import { Button } from "@/components/ui/Button";
import { StatusBadge } from "@/components/ui/Badge";
import { TripsChart } from "@/components/charts/TripsChart";
import { ProfileTerminal } from "@/components/console/ProfileTerminal";
import { Tile, Stamp } from "@/components/console/ui";
import type { TabId } from "@/components/console/tabs";

const stats = [
  { value: "3", label: "Projects built" },
  { value: "2+", label: "Years coding" },
  { value: "3rd year", label: "Data Systems Eng. · UPM" },
  { value: "C1", label: "English · IELTS 7.0" },
];

export function OverviewPanel({
  go,
}: {
  go: (tab: TabId, project?: string) => void;
}) {
  return (
    <div className="grid gap-3 lg:grid-cols-12">
      {/* Intro */}
      <Tile className="lg:col-span-7" bodyClassName="flex flex-col justify-between gap-7 p-6 sm:p-7">
        <div>
          <StatusBadge className="mb-6 md:hidden">Available for internships &amp; junior roles</StatusBadge>
          <h1 className="text-5xl font-medium leading-[1.02] tracking-display text-bone sm:text-6xl">
            {personalInfo.name}
          </h1>
          <p className="mt-5 flex items-center gap-3 font-mono text-xs uppercase tracking-stamp text-ash sm:text-sm">
            <span className="h-px w-8 bg-signal" aria-hidden="true" />
            {personalInfo.title}
          </p>
          <p className="mt-4 max-w-xl text-base leading-relaxed text-ash sm:text-[17px]">
            {personalInfo.subtitle}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2.5">
          <Button onClick={() => go("projects")} variant="primary" size="lg" icon={<ArrowRight size={16} />}>
            View Projects
          </Button>
          <Button href="/cv.pdf" external variant="secondary" size="lg" icon={<Download size={16} />}>
            Download CV
          </Button>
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
              className="flex h-12 w-12 items-center justify-center rounded-lg border border-line text-ash transition-colors hover:border-line-strong hover:bg-raised hover:text-signal"
            >
              <Icon size={18} />
            </a>
          ))}
        </div>
      </Tile>

      {/* Terminal */}
      <ProfileTerminal className="lg:col-span-5" />

      {/* Real data chart */}
      <Tile
        className="lg:col-span-8"
        title="bicimad_daily_trips.csv"
        meta={<span>973 days · <span className="text-signal-soft">real data</span></span>}
      >
        <TripsChart compact />
        <div className="mt-3 flex flex-wrap items-center justify-between gap-3 border-t border-line pt-3">
          <p className="text-sm text-ash">
            Daily trips on Madrid&apos;s public bikes, Feb 2024 – Sep 2026.{" "}
            <span className="text-mist">Hover to inspect a day.</span>
          </p>
          <button
            onClick={() => go("projects", "bicimad-forecast")}
            className="group inline-flex items-center gap-1.5 font-mono text-xs uppercase tracking-stamp text-signal-soft hover:text-bone"
          >
            BiciMAD forecast
            <ArrowRight size={13} className="transition-transform group-hover:translate-x-1" />
          </button>
        </div>
      </Tile>

      {/* Stats */}
      <div className="grid grid-cols-2 gap-3 lg:col-span-4">
        {stats.map((s, i) => (
          <Tile key={s.label} bodyClassName="flex flex-col justify-between gap-4">
            <Stamp>
              <span className="text-signal">0{i + 1}</span> {s.label}
            </Stamp>
            <p className="text-3xl font-medium tracking-heading text-bone">{s.value}</p>
          </Tile>
        ))}
      </div>
    </div>
  );
}
