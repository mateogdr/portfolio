"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { projects, skills, skillCategories } from "@/lib/data";
import { cn } from "@/lib/utils";
import { FadeIn } from "@/components/animations/FadeIn";

/** Names in a project's stack that are written differently in the skills list. */
const alias: Record<string, string> = { "REST API": "REST APIs" };
const listed = new Set(skills.map((s) => s.name));
const stackOf = (id: string) => projects.find((p) => p.id === id)!.stack.map((t) => alias[t] ?? t);

const categories = Object.keys(skillCategories) as (keyof typeof skillCategories)[];

/** The tech stack, with a selector that picks out what each project uses. */
export function Stack() {
  const [chosen, setChosen] = useState<string | null>(null);
  const used = chosen ? stackOf(chosen) : [];
  // Tools of the project that are too specific for the general list.
  const others = used.filter((t) => !listed.has(t));

  return (
    <section id="stack" className="scroll-mt-12 bg-frost pb-20 pt-4 sm:pb-28 sm:pt-6">
      <div className="mx-auto max-w-[1180px] px-5">
        <FadeIn>
          <h2 className="text-center text-4xl font-semibold tracking-display text-ink sm:text-[56px] sm:leading-[1.07]">
            Tech stack.
          </h2>
          <p className="mt-3 text-balance text-center text-[21px] font-light leading-snug text-muted">
            Choose a project to see what it uses.
          </p>
        </FadeIn>

        <FadeIn delay={0.1}>
          <div className="mt-10 rounded-3xl bg-white p-6 shadow-[0_1px_2px_rgba(0,0,0,0.04)] sm:p-10">
            <div role="group" aria-label="Show the tools used in a project" className="flex flex-wrap gap-2 sm:justify-center">
              {[{ id: null, title: "All tools" }, ...projects].map((p) => (
                <button
                  key={p.title}
                  type="button"
                  aria-pressed={chosen === p.id}
                  onClick={() => setChosen(p.id)}
                  className={cn(
                    "min-h-11 rounded-full px-[18px] text-[15px] transition-colors duration-200 focus-visible:!rounded-full",
                    chosen === p.id ? "bg-ink text-white" : "bg-frost text-ink hover:bg-pebble",
                  )}
                >
                  {p.title}
                </button>
              ))}
            </div>

            <div className="mt-8 divide-y divide-line border-t border-line">
              {categories.map((c) => (
                <div key={c} className="grid gap-4 py-6 md:grid-cols-[200px_1fr] md:items-center">
                  <h3 className="text-[17px] font-semibold text-ink">{skillCategories[c]}</h3>
                  <ul className="flex flex-wrap gap-2">
                    {skills
                      .filter((s) => s.category === c)
                      .map((s, j) => {
                        const on = used.includes(s.name);
                        return (
                          <motion.li
                            key={s.name}
                            initial={{ opacity: 0, y: 12, scale: 0.85 }}
                            whileInView={{ opacity: 1, y: 0, scale: 1 }}
                            viewport={{ once: true, margin: "-40px" }}
                            transition={{ type: "spring", stiffness: 260, damping: 20, delay: 0.15 + j * 0.04 }}
                            className={cn(
                              "inline-flex items-center rounded-full border px-3 py-1 text-[13px] transition-colors duration-200",
                              on
                                ? "border-accent bg-accent text-white"
                                : chosen
                                  ? "border-pebble bg-white text-subtle"
                                  : "border-line bg-white text-ink",
                            )}
                          >
                            {s.name}
                            {on && <span className="sr-only"> (used)</span>}
                          </motion.li>
                        );
                      })}
                  </ul>
                </div>
              ))}
            </div>
            {/* Always takes up its line, so choosing a project does not move the page. */}
            <p aria-live="polite" className="min-h-24 border-t border-line pt-6 text-[15px] leading-6 text-muted sm:min-h-0">
              {others.length > 0 ? (
                <>
                  <span className="font-semibold text-ink">Also in this project:</span> {others.join(", ")}
                </>
              ) : chosen ? (
                "Everything this project uses is in the list above."
              ) : (
                `${skills.length} tools across four areas.`
              )}
            </p>
          </div>
        </FadeIn>
      </div>
    </section>
  );
}
