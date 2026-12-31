"use client";

import { useState } from "react";
import { projects, skillCategories, skills } from "@/lib/data";
import { cn } from "@/lib/utils";

/** Names in a project's stack that are written differently in the skills list. */
const alias: Record<string, string> = { "REST API": "REST APIs" };
const usedIn = (skill: string) => projects.filter((p) => p.stack.some((s) => (alias[s] ?? s) === skill));

/** The tools, and which ones each project used: choose a project to pick them out. */
export function Tools() {
  const [chosen, setChosen] = useState<string | null>(null);
  const categories = Object.keys(skillCategories) as (keyof typeof skillCategories)[];

  return (
    <div className="card mt-20 p-7 md:mt-28 md:p-12">
      <h2 className="text-2xl font-medium tracking-snug text-ink md:text-3xl">Tools, and where I&apos;ve used them</h2>
      <div role="group" aria-label="Show the tools used in a project" className="mt-6 flex flex-wrap gap-2">
        {projects.map((p) => (
          <button
            key={p.id}
            type="button"
            aria-pressed={chosen === p.id}
            onClick={() => setChosen((c) => (c === p.id ? null : p.id))}
            className={cn(
              "min-h-11 rounded-full px-5 text-[15px] font-medium tracking-snug transition-colors duration-300",
              chosen === p.id ? "bg-ink text-white" : "bg-ground text-ink hover:bg-haze",
            )}
          >
            {p.title}
          </button>
        ))}
      </div>
      <div className="mt-9 grid grid-cols-2 gap-x-6 gap-y-10 md:gap-x-12 lg:grid-cols-4">
        {categories.map((c) => (
          <div key={c}>
            <h3 className="text-[15px] text-muted">{skillCategories[c]}</h3>
            <ul className="mt-2.5 space-y-0.5">
              {skills
                .filter((s) => s.category === c)
                .map((s) => ({ ...s, where: usedIn(s.name) }))
                .sort((a, b) => b.where.length - a.where.length)
                .map((s) => {
                  const lit = s.where.some((p) => p.id === chosen);
                  return (
                    <li key={s.name}>
                      <span
                        className={cn(
                          "-ml-2.5 inline-block rounded-lg px-2.5 py-1 text-[17px] tracking-snug transition-colors duration-300",
                          lit ? "bg-accent text-white" : chosen ? "text-[#74788f]" : "text-ink",
                        )}
                      >
                        {s.name}
                      </span>
                      {s.where.length > 0 && <span className="sr-only">, used in {s.where.map((p) => p.title).join(", ")}</span>}
                    </li>
                  );
                })}
            </ul>
          </div>
        ))}
      </div>
    </div>
  );
}
