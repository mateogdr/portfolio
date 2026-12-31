import { personalInfo, projects, skills, skillCategories } from "@/lib/data";
import { Orb } from "@/components/ui/Orb";

const facts: [string, string][] = [
  ["Based in", personalInfo.location],
  ["English", "C1, IELTS 7.0"],
  ["Tennis", "11 years, 5 competing"],
  ["Strength training", "6 years"],
];

/** Names in a project's stack that are written differently in the skills list. */
const alias: Record<string, string> = { "REST API": "REST APIs" };
const usedIn = (skill: string) => projects.filter((p) => p.stack.some((s) => (alias[s] ?? s) === skill));

export function About() {
  const categories = Object.keys(skillCategories) as (keyof typeof skillCategories)[];

  return (
    <section id="about" className="shell pt-28 md:pt-40">
      <div className="grid gap-10 lg:grid-cols-[1fr_1.5fr] lg:gap-20">
        <h2 className="h-section">About me</h2>
        <div>
          <div className="max-w-[62ch] space-y-5 text-pretty text-lg leading-relaxed text-ink md:text-xl md:leading-relaxed">
            {personalInfo.bio.map((p) => (
              <p key={p}>{p}</p>
            ))}
          </div>
          <dl className="mt-12 grid grid-cols-2 gap-x-8 gap-y-6 md:grid-cols-4">
            {facts.map(([k, v]) => (
              <div key={k}>
                <dt className="text-[15px] text-muted">{k}</dt>
                <dd className="mt-1 text-[17px] font-medium leading-snug tracking-snug text-ink">{v}</dd>
              </div>
            ))}
          </dl>
        </div>
      </div>

      <div className="card mt-20 p-7 md:mt-28 md:p-12">
        <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
          <h2 className="text-2xl font-medium tracking-snug text-ink md:text-3xl">Tools, and where I&apos;ve used them</h2>
          <ul className="flex flex-wrap gap-x-5 gap-y-2 text-[15px] text-muted">
            {projects.map((p) => (
              <li key={p.id} className="flex items-center gap-2">
                <Orb id={p.id} className="h-3 w-3" />
                {p.title}
              </li>
            ))}
          </ul>
        </div>
        <div className="mt-9 grid grid-cols-2 gap-x-6 gap-y-10 md:gap-x-12 lg:grid-cols-4">
          {categories.map((c) => (
            <div key={c}>
              <h3 className="text-[15px] text-muted">{skillCategories[c]}</h3>
              <ul className="mt-3 space-y-2.5">
                {skills
                  .filter((s) => s.category === c)
                  .map((s) => ({ ...s, where: usedIn(s.name) }))
                  .sort((a, b) => b.where.length - a.where.length)
                  .map((s) => (
                    <li key={s.name} className="flex items-center gap-2.5 text-[17px] tracking-snug text-ink">
                      {s.name}
                      {s.where.length > 0 && (
                        <span className="flex -space-x-1">
                          {s.where.map((p) => (
                            <Orb key={p.id} id={p.id} title={p.title} className="h-3 w-3" />
                          ))}
                          <span className="sr-only">, used in {s.where.map((p) => p.title).join(", ")}</span>
                        </span>
                      )}
                    </li>
                  ))}
              </ul>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
