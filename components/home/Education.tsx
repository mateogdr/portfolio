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

/** Marks closer than this (% of the line) would share their number's place: the later one goes higher. */
const CLOSE = 12;
const marks = courses.map((c, i) => {
  const x = at(parse(c.period));
  const next = courses[i + 1] && at(parse(courses[i + 1].period)) - x < CLOSE;
  const previous = i > 0 && x - at(parse(courses[i - 1].period)) < CLOSE;
  return { ...c, number: i + 1, x, leansLeft: next, high: previous };
});

/** The degree as a dimension line filled up to today. Each mark has the number of its card. */
export function Education({ builtAt }: { builtAt: number }) {
  // Rendered with the build date, then corrected to the visitor's date.
  const [now, setNow] = useState(builtAt);
  useEffect(() => setNow(Date.now()), []);
  const done = at(now);
  const [lit, setLit] = useState<string | null>(null);
  const light = (id: string) => ({
    onPointerEnter: (e: React.PointerEvent) => e.pointerType === "mouse" && setLit(id),
    onPointerLeave: (e: React.PointerEvent) => e.pointerType === "mouse" && setLit(null),
    onClick: () => setLit(id),
  });

  return (
    <section id="education" className="bp-education">
      <div className="bp-shell grid gap-10 lg:grid-cols-[1fr_1.7fr] lg:gap-20">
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

          <div role="group" aria-label="Timeline of the degree, with the certificates" className="bp-line">
            <span aria-hidden="true" className="bp-line-done" style={{ width: `${done}%` }} />
            <span aria-hidden="true" className="bp-line-today" style={{ left: `${done}%` }} />
            {marks.map((m) => (
              <button
                key={m.id}
                type="button"
                className="bp-mark"
                data-high={m.high || undefined}
                data-left={m.leansLeft || undefined}
                data-lit={lit === m.id || undefined}
                style={{ left: `${m.x}%` }}
                aria-label={`${m.number}. ${m.title.replace(" · ", ", ")}, ${m.period}`}
                aria-describedby={`course-${m.id}`}
                {...light(m.id)}
                onFocus={() => setLit(m.id)}
                onBlur={() => setLit(null)}
              >
                <span>{m.number}</span>
              </button>
            ))}
            <div aria-hidden="true" className="absolute inset-x-0 top-full mt-3 flex justify-between text-[15px]">
              <span>Sep 2024</span>
              <span className="absolute -translate-x-1/2 text-silk" style={{ left: `${done}%` }}>
                Today
              </span>
              <span>Jun 2028</span>
            </div>
          </div>

          <ol className="mt-20 grid gap-3 md:-mx-5 md:grid-cols-3">
            {marks.map((m) => (
              <li key={m.id} id={`course-${m.id}`} className="bp-course" data-lit={lit === m.id || undefined} {...light(m.id)}>
                <p className="flex items-center gap-3 text-[15px]">
                  <span className="bp-number">{m.number}</span>
                  {m.period}
                </p>
                <h3 className="mt-3 text-pretty text-[19px] font-medium leading-snug text-silk">
                  {m.title.replace(" · ", ", ")}
                </h3>
                <p className="mt-2 text-[15px] leading-relaxed">
                  {m.organization}. {m.description}
                </p>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}
