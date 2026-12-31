import { projectTheme } from "@/lib/projectTheme";
import { cn } from "@/lib/utils";

/** The project's mark: a small sphere in its gradient. Size it with a class. */
export function Orb({ id, className, title }: { id: string; className?: string; title?: string }) {
  const [a, b, c] = projectTheme(id).colors;
  return (
    <span
      aria-hidden="true"
      title={title}
      className={cn("orb h-4 w-4", className)}
      style={{ "--a": a, "--b": b, "--c": c } as React.CSSProperties}
    />
  );
}
