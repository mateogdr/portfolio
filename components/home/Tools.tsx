"use client";

import { useState } from "react";
import { LightCard } from "@/components/ui/LightCard";
import { projects, skillCategories, skills } from "@/lib/data";
import { cn } from "@/lib/utils";

/** Names in a project's stack that are written differently in the skills list. */
const alias: Record<string, string> = { "REST API": "REST APIs" };
const usedIn = (skill: string) => projects.filter((p) => p.stack.some((s) => (alias[s] ?? s) === skill));

/** The tools, and which ones each project used: choose a project to light them. */
export function Tools() {
  const [chosen, setChosen] = useState<string | null>(null);
  const categories = Object.keys(skillCategories) as (keyof typeof skillCategories)[];

  return (
    <LightCard className="mt-20 lg:mt-28">
      <h2 className="bp-title">Tools, and where I&apos;ve used them</h2>
      <div role="group" aria-label="Light the tools of a project" className="mt-6 flex flex-wrap gap-2.5">
        {projects.map((p) => (
          <button
            key={p.id}
            type="button"
            aria-pressed={chosen === p.id}
            onClick={() => setChosen((c) => (c === p.id ? null : p.id))}
            className={cn(
              "min-h-11 rounded-full border px-[18px] text-[15px] transition-colors duration-500",
              chosen === p.id ? "border-beam text-silk" : "border-white/20 hover:border-white/50 hover:text-silk",
            )}
          >
            {p.title}
          </button>
        ))}
      </div>
      <div className="mt-9 grid grid-cols-2 gap-x-6 gap-y-10 md:gap-x-12 lg:grid-cols-4">
        {categories.map((c) => (
          <div key={c}>
            <h3 className="text-[15px]">{skillCategories[c]}</h3>
            <ul className="mt-3 space-y-2">
              {skills
                .filter((s) => s.category === c)
                .map((s) => ({ ...s, where: usedIn(s.name) }))
                .sort((a, b) => b.where.length - a.where.length)
                .map((s) => {
                  const lit = s.where.some((p) => p.id === chosen);
                  return (
                    <li
                      key={s.name}
                      className={cn(
                        "flex items-center text-[17px] transition-colors duration-700",
                        chosen && !lit ? "text-[#8790a3]" : "text-silk",
                      )}
                    >
                      <span
                        aria-hidden="true"
                        className={cn(
                          "h-[1.5px] origin-left rounded-full bg-beam transition-all duration-700",
                          lit ? "mr-3 w-5" : "mr-0 w-0",
                        )}
                      />
                      {s.name}
                      {s.where.length > 0 && <span className="sr-only">, used in {s.where.map((p) => p.title).join(", ")}</span>}
                    </li>
                  );
                })}
            </ul>
          </div>
        ))}
      </div>
    </LightCard>
  );
}
