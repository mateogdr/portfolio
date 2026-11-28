import { personalInfo, skills, skillCategories } from "@/lib/data";
import { TechBadge } from "@/components/ui/Badge";
import { PanelHeading, Tile } from "@/components/console/ui";

const values = [
  "Data-driven",
  "Builder mindset",
  "Fast learner",
  "Quant finance",
  "Tennis · 11 yrs",
  "Strength · 6 yrs",
];

export function AboutPanel() {
  const categories = Object.keys(skillCategories) as (keyof typeof skillCategories)[];

  return (
    <>
      <PanelHeading index="02" label="About" title="From raw data to working models." />

      <div className="grid gap-3 lg:grid-cols-12">
        <Tile className="lg:col-span-7" title="about.md" bodyClassName="space-y-5 p-6 sm:p-7">
          {personalInfo.bio.map((p, i) => (
            <p key={i} className="text-[15px] leading-relaxed text-ash">
              {p}
            </p>
          ))}
          <div className="grid grid-cols-2 gap-px overflow-hidden rounded-lg border border-line bg-line sm:grid-cols-3">
            {values.map((v, i) => (
              <div key={v} className="flex items-center gap-2.5 bg-surface px-3.5 py-3 text-sm text-bone">
                <span className="font-mono text-[11px] text-signal">0{i + 1}</span>
                {v}
              </div>
            ))}
          </div>
        </Tile>

        <Tile
          className="lg:col-span-5"
          title="Tech stack"
          meta={`${skills.length} items`}
          bodyClassName="divide-y divide-line p-0"
        >
          {categories.map((category) => (
            <div key={category} className="px-5 py-4">
              <p className="mb-2.5 font-mono text-xs text-mist">
                <span className="text-signal">▸</span> {skillCategories[category]}
              </p>
              <div className="flex flex-wrap gap-1.5">
                {skills
                  .filter((s) => s.category === category)
                  .map((s) => (
                    <TechBadge key={s.name} name={s.name} />
                  ))}
              </div>
            </div>
          ))}
        </Tile>
      </div>
    </>
  );
}
