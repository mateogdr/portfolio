import { cn } from "@/lib/utils";

/** A tile in the console: dark surface, hairline border, optional mono title bar. */
export function Tile({
  title,
  meta,
  children,
  className,
  bodyClassName,
}: {
  title?: React.ReactNode;
  meta?: React.ReactNode;
  children: React.ReactNode;
  className?: string;
  bodyClassName?: string;
}) {
  return (
    <div
      className={cn(
        "relative flex flex-col overflow-hidden rounded-xl border border-line bg-surface",
        className,
      )}
    >
      {(title || meta) && (
        <div className="flex items-center justify-between gap-3 border-b border-line px-4 py-2.5">
          {title && <Stamp>{title}</Stamp>}
          {meta && <span className="font-mono text-[11px] text-mist">{meta}</span>}
        </div>
      )}
      <div className={cn("flex-1 p-4 sm:p-5", bodyClassName)}>{children}</div>
    </div>
  );
}

/** Mono, uppercase metadata label. */
export function Stamp({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <span
      className={cn(
        "font-mono text-[11px] uppercase tracking-stamp text-mist",
        className,
      )}
    >
      {children}
    </span>
  );
}

/** Large heading at the top of each console panel. */
export function PanelHeading({
  index,
  label,
  title,
  description,
}: {
  index: string;
  label: string;
  title: string;
  description?: string;
}) {
  return (
    <div className="mb-6 sm:mb-8">
      <p className="mb-3 font-mono text-xs uppercase tracking-stamp text-mist">
        <span className="text-signal">{index}</span>
        <span className="mx-2 text-smoke">/</span>
        {label}
      </p>
      <h1 className="text-3xl font-medium tracking-display text-bone sm:text-4xl lg:text-5xl">
        {title}
      </h1>
      {description && (
        <p className="mt-3 max-w-2xl text-[15px] leading-relaxed text-ash">{description}</p>
      )}
    </div>
  );
}
