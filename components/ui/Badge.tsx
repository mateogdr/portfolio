import { cn } from "@/lib/utils";

/** Small pill with a pulsing blue dot, e.g. "Available for internships". */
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
        "inline-flex items-center gap-2 rounded-full bg-blue-wash px-3 py-1 text-[13px] text-blue-link",
        className,
      )}
    >
      <span className="relative flex h-1.5 w-1.5" aria-hidden="true">
        <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-blue opacity-50" />
        <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-blue" />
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
