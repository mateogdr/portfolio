import { cn } from "@/lib/utils";

/** Small pill with a pulsing accent dot, e.g. "Available for internships". */
export function StatusBadge({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-2 rounded-full bg-accent-wash px-3 py-1 text-[13px] text-accent",
        className,
      )}
    >
      <span className="relative flex h-1.5 w-1.5" aria-hidden="true">
        <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-accent opacity-50" />
        <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-accent" />
      </span>
      {children}
    </span>
  );
}

export function TechBadge({ name }: { name: string }) {
  return (
    <span className="inline-flex items-center rounded-full border border-line bg-white px-3 py-1 text-[13px] text-ink transition-colors hover:border-subtle">
      {name}
    </span>
  );
}
