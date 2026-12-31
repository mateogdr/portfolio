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
    <section id="education" className="bp-shell pt-32 lg:pt-48">
      <div className="grid gap-10 lg:grid-cols-[1fr_1.7fr] lg:gap-20">
        <h2 className="bp-heading">Education</h2>
        <div>
          <h3 className="bp-title flex flex-wrap items-center gap-x-5 gap-y-2">
            {degree.title}
            <span className="inline-flex items-center gap-2 text-[15px] tracking-normal">
              <span className="h-2 w-2 rounded-full bg-beam" aria-hidden="true" />
              Current
            </span>
          </h3>
          <p className="mt-3 text-[19px] text-silk">{degree.organization}</p>
          <p className="mt-4 max-w-[66ch] text-pretty text-[17px] leading-[1.65]">{degree.description}</p>

          {/* The degree as a dimension line, filled up to today; a tick for each certificate. */}
          <div className="mt-14" aria-hidden="true">
            <div className="relative h-6">
              <span className="absolute inset-x-0 top-1/2 h-px bg-[#54555c]" />
              <span className="absolute left-0 top-0 h-full w-px bg-[#8d8e96]" />
              <span className="absolute right-0 top-0 h-full w-px bg-[#8d8e96]" />
              <span className="absolute left-0 top-1/2 h-0.5 -translate-y-1/2 bg-beam" style={{ width: `${done}%` }} />
              {courses.map((c) => (
                <span
                  key={c.id}
                  className="absolute top-1/2 h-3 w-px -translate-y-1/2 bg-silk"
                  style={{ left: `${at(parse(c.period))}%` }}
                />
              ))}
              <span className="absolute top-0 h-full w-0.5 -translate-x-1/2 bg-beam" style={{ left: `${done}%` }} />
            </div>
            <div className="relative mt-3 flex justify-between text-[15px]">
              <span>Sep 2024</span>
              <span className="absolute -translate-x-1/2 text-silk" style={{ left: `${done}%` }}>
                Today
              </span>
              <span>Jun 2028</span>
            </div>
          </div>

          <ul className="mt-14 grid gap-9 md:grid-cols-3">
            {courses.map((c) => (
              <li key={c.id}>
                <p className="text-[15px]">{c.period}</p>
                <h3 className="mt-2 text-pretty text-[19px] font-medium leading-snug text-silk">
                  {c.title.replace(" · ", ", ")}
                </h3>
                <p className="mt-2 text-[15px] leading-relaxed">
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
