import { bicimadPlan } from "./BicimadPlan";
import { euriPlan } from "./EuriPlan";
import { moodlePlan } from "./MoodlePlan";
import type { Layouts } from "./parts";
import { tenisPlan } from "./TenisPlan";

/** The drawing of each project, by id. A project without one shows only its text. */
const plans: Record<string, Layouts> = {
  "moodle-mcp": moodlePlan,
  "bicimad-forecast": bicimadPlan,
  "eurichallenge-2026": euriPlan,
  "mundo-tenis": tenisPlan,
};

export const hasPlan = (id: string) => id in plans;

/** Drawn by the scroll inside a `.bp-plan`; with `timed`, by itself when the page opens. */
export function Plan({ id, timed }: { id: string; timed?: boolean }) {
  const { description, wide, tall } = plans[id];
  return (
    <div className="bp-drawing" data-timed={timed}>
      <svg viewBox={`-1 -1 1282 ${wide.height}`} role="img" aria-label={description} className="hidden w-full lg:block">
        <wide.Drawing />
      </svg>
      <svg viewBox={`-1 -1 344 ${tall.height}`} role="img" aria-label={description} className="w-full max-w-[460px] lg:hidden">
        <tall.Drawing />
      </svg>
    </div>
  );
}
