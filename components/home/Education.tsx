"use client";

import { useEffect, useState } from "react";
import { timeline } from "@/lib/data";

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const START = Date.UTC(2024, 8, 1); // Sep 2024
const END = Date.UTC(2028, 6, 1); // end of Jun 2028
const at = (t: number) => Math.min(100, Math.max(0, ((t - START) / (END - START)) * 100));
/** "Nov 2026" → timestamp of mid-month. */
const parse = (period: string) => {
  const [m, y] = period.split(" ");
  return Date.UTC(Number(y), MONTHS.indexOf(m), 15);
};

const degree = timeline.find((t) => t.current)!;
const courses = timeline.filter((t) => t.type === "course").sort((a, b) => parse(a.period) - parse(b.period));

/** The degree as a track filled up to today, with the certificates on it. */
export function Education({ builtAt }: { builtAt: number }) {
  // Rendered with the build date, then corrected to the visitor's date.
  const [now, setNow] = useState(builtAt);
  useEffect(() => setNow(Date.now()), []);
  const done = at(now);

  return (
    <section id="education" className="shell pt-28 md:pt-40">
      <div className="grid gap-10 lg:grid-cols-[1fr_1.5fr] lg:gap-20">
        <h2 className="h-section">Education</h2>
        <div>
          <h3 className="flex flex-wrap items-center gap-x-4 gap-y-2 text-2xl font-medium tracking-snug text-ink md:text-3xl">
            {degree.title}
            <span className="inline-flex items-center gap-2 rounded-full bg-paper px-3.5 py-1.5 text-sm tracking-normal shadow-float">
              <span className="h-2 w-2 rounded-full bg-accent" aria-hidden="true" />
              Current
            </span>
          </h3>
          <p className="mt-2 text-lg text-ink">{degree.organization}</p>
          <p className="mt-4 max-w-[62ch] text-pretty text-[17px] leading-relaxed text-muted">{degree.description}</p>

          <div className="mt-10" aria-hidden="true">
            <div className="relative h-4 rounded-full bg-haze shadow-inset">
              <div
                className="absolute inset-y-0 left-0 rounded-full bg-gradient-to-r from-accent via-accent-soft to-[#ffb8a3]"
                style={{ width: `${done}%` }}
              />
              {courses.map((c) => (
                <span
                  key={c.id}
                  className="absolute top-1/2 h-2 w-2 -translate-x-1/2 -translate-y-1/2 rounded-full bg-white shadow-float"
                  style={{ left: `${at(parse(c.period))}%` }}
                />
              ))}
              <span
                className="absolute top-1/2 h-8 w-8 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(circle_at_34%_28%,#fff,#e6e9f8)] shadow-lift"
                style={{ left: `${done}%` }}
              />
            </div>
            <div className="relative mt-5 flex justify-between text-[15px] text-muted">
              <span>Sep 2024</span>
              <span className="absolute -translate-x-1/2 font-medium text-ink" style={{ left: `${done}%` }}>
                Today
              </span>
              <span>Jun 2028</span>
            </div>
          </div>

          <ul className="mt-12 grid gap-8 md:grid-cols-3">
            {courses.map((c) => (
              <li key={c.id}>
                <p className="text-[15px] text-muted">{c.period}</p>
                <h3 className="mt-1.5 text-lg font-medium leading-snug tracking-snug text-ink">{c.title.replace(" · ", ", ")}</h3>
                <p className="mt-1.5 text-[15px] leading-relaxed text-muted">
                  {c.organization}. {c.description}
                </p>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
