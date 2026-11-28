import { cn } from "@/lib/utils";

/** Mono, uppercase section label: `01 — ABOUT`. */
export function Eyebrow({
  index,
  children,
  className,
}: {
  index: string;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <p className={cn("font-mono text-[11px] uppercase tracking-[0.08em] text-subtle sm:text-xs", className)}>
      <span className="text-accent">{index}</span>
      <span className="mx-2">—</span>
      {children}
    </p>
  );
}
