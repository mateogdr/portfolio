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

/**
 * `state`: "play" draws it once, in under a second; "wait" leaves it faint until then.
 * Without it (no JavaScript, reduced motion) the drawing is complete.
 */
export function Plan({ id, state }: { id: string; state?: "play" | "wait" }) {
  const { description, wide, tall } = plans[id];
  return (
    <div className="bp-drawing" data-state={state}>
      <svg viewBox={`-1 -1 1282 ${wide.height}`} role="img" aria-label={description} className="hidden w-full lg:block">
        <wide.Drawing />
      </svg>
      <svg viewBox={`-1 -1 344 ${tall.height}`} role="img" aria-label={description} className="w-full max-w-[460px] lg:hidden">
        <tall.Drawing />
      </svg>
    </div>
  );
}
