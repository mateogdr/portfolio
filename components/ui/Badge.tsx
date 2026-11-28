import { cn } from "@/lib/utils";

/** Mono status pill with a pulsing lime dot, e.g. "Available for internships". */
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
        "inline-flex items-center gap-2 rounded-full border border-line-strong bg-surface/80 px-3 py-1 font-mono text-xs text-ash backdrop-blur",
        className,
      )}
    >
      <span className="relative flex h-1.5 w-1.5" aria-hidden="true">
        <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-signal opacity-60" />
        <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-signal" />
      </span>
      {children}
    </span>
  );
}

export function TechBadge({ name }: { name: string }) {
  return (
    <span className="inline-flex items-center rounded border border-line bg-raised px-2 py-1 font-mono text-[11px] text-ash transition-colors hover:border-smoke hover:text-bone">
      {name}
    </span>
  );
}
