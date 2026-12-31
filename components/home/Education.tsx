"use client";

import { useEffect, useState } from "react";
import { timeline } from "@/lib/data";
import { cn } from "@/lib/utils";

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

const places = courses.map((c) => at(parse(c.period)));

/**
 * Which side of its mark a number hangs from. Two marks close together point away from
 * each other, so their numbers stay apart on the narrowest screens.
 */
const side = (i: number) => {
  const close = (j: number) => places[j] !== undefined && Math.abs(places[j] - places[i]) < 12;
  return close(i + 1) ? "-translate-x-full" : close(i - 1) ? "" : "-translate-x-1/2";
};

/**
 * The degree as a track filled up to today, with the certificates on it. Every certificate has
 * a number, the same on the track and on its card; pointing at one picks out the other.
 */
export function Education({ builtAt }: { builtAt: number }) {
  // Rendered with the build date, then corrected to the visitor's date.
  const [now, setNow] = useState(builtAt);
  useEffect(() => setNow(Date.now()), []);
  const done = at(now);

  const [over, setOver] = useState<string | null>(null);
  const [pinned, setPinned] = useState<string | null>(null);
  const active = over ?? pinned;
  /** Mouse, keyboard and touch, the same for a mark and for its card. */
  const link = (id: string) => ({
    onPointerEnter: (e: React.PointerEvent) => e.pointerType === "mouse" && setOver(id),
    onPointerLeave: () => setOver(null),
    onFocus: (e: React.FocusEvent) => e.target.matches(":focus-visible") && setOver(id),
    onBlur: () => setOver(null),
    onClick: () => setPinned((p) => (p === id ? null : id)),
  });
  const badge = (id: string) =>
    cn(
      "grid h-7 w-7 place-items-center rounded-lg text-[15px] font-medium tabular-nums transition-colors duration-300",
      active === id ? "bg-accent text-white" : "bg-paper text-ink shadow-float",
    );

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

          <div className="mt-8">
            <div className="relative h-11">
              {courses.map((c, i) => (
                <button
                  key={c.id}
                  type="button"
                  aria-label={`${i + 1}: ${c.title}, ${c.period}`}
                  aria-pressed={pinned === c.id}
                  {...link(c.id)}
                  className={cn("absolute top-0 rounded-lg pb-4", side(i))}
                  style={{ left: `${places[i]}%` }}
                >
                  <span className={badge(c.id)}>{i + 1}</span>
                </button>
              ))}
              {/* From each number down to its date. */}
              {courses.map((c, i) => (
                <span
                  key={c.id}
                  aria-hidden="true"
                  className={cn(
                    "pointer-events-none absolute bottom-0 top-3.5 w-0.5 -translate-x-1/2 transition-colors duration-300",
                    active === c.id ? "bg-accent" : "bg-[#a9afc9]",
                    side(i) === "-translate-x-1/2" && "top-7",
                  )}
                  style={{ left: `${places[i]}%` }}
                />
              ))}
            </div>
            <div aria-hidden="true">
              <div className="relative h-4 rounded-full bg-haze shadow-inset">
                <div
                  className="absolute inset-y-0 left-0 rounded-full bg-gradient-to-r from-accent via-accent-soft to-[#ffb8a3]"
                  style={{ width: `${done}%` }}
                />
                {courses.map((c, i) => (
                  <span
                    key={c.id}
                    className={cn(
                      "absolute top-1/2 h-2 w-2 -translate-x-1/2 -translate-y-1/2 rounded-[3px] bg-white shadow-float transition-transform duration-300",
                      active === c.id && "scale-150",
                    )}
                    style={{ left: `${places[i]}%` }}
                  />
                ))}
                <span
                  className="absolute top-1/2 h-6 w-1.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-ink"
                  style={{ left: `${done}%` }}
                />
              </div>
              <div className="relative mt-4 flex justify-between text-[15px] text-muted">
                <span>Sep 2024</span>
                <span className="absolute -translate-x-1/2 font-medium text-ink" style={{ left: `${done}%` }}>
                  Today
                </span>
                <span>Jun 2028</span>
              </div>
            </div>
          </div>

          <ul className="-mx-4 mt-8 grid gap-2 md:grid-cols-3 md:gap-3">
            {courses.map((c, i) => (
              <li
                key={c.id}
                {...link(c.id)}
                className={cn(
                  "relative rounded-2xl p-4 transition-[background-color,box-shadow] duration-300",
                  active === c.id && "bg-paper shadow-float",
                )}
              >
                <p className="flex items-center gap-3 text-[15px] text-muted">
                  <span className={badge(c.id)}>{i + 1}</span>
                  {c.period}
                </p>
                <h3 className="mt-3 text-lg font-medium leading-snug tracking-snug text-ink">
                  <button type="button" aria-pressed={pinned === c.id} className="rounded text-left">
                    {c.title.replace(" · ", ", ")}
                  </button>
                </h3>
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
