import { cn } from "@/lib/utils";

interface SectionWrapperProps {
  id?: string;
  children: React.ReactNode;
  className?: string;
  innerClassName?: string;
  /** Draws the faint blueprint grid behind the section. */
  grid?: boolean;
}

export function SectionWrapper({
  id,
  children,
  className,
  innerClassName,
  grid,
}: SectionWrapperProps) {
  return (
    <section
      id={id}
      className={cn(
        "relative w-full scroll-mt-16 border-t border-line py-24 md:py-32",
        className,
      )}
    >
      {grid && (
        <div
          className="mask-fade pointer-events-none absolute inset-0 bg-grid-pattern bg-grid-sm"
          aria-hidden="true"
        />
      )}
      <div
        className={cn(
          "relative mx-auto max-w-6xl px-6 md:px-8 lg:px-12",
          innerClassName,
        )}
      >
        {children}
      </div>
    </section>
  );
}

/** Mono, uppercase "stamp" used above headings: `01 / ABOUT`. */
export function Eyebrow({
  index,
  children,
  className,
}: {
  index?: string;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <p
      className={cn(
        "flex items-center gap-2 font-mono text-xs uppercase tracking-stamp text-mist",
        className,
      )}
    >
      {index && <span className="text-signal">{index}</span>}
      {index && <span className="text-smoke">/</span>}
      {children}
    </p>
  );
}

interface SectionHeaderProps {
  label?: string;
  index?: string;
  title: string;
  description?: string;
  align?: "left" | "center";
}

export function SectionHeader({
  label,
  index,
  title,
  description,
  align = "left",
}: SectionHeaderProps) {
  return (
    <div className={cn("mb-14", align === "center" && "text-center")}>
      {label && (
        <Eyebrow index={index} className={cn("mb-5", align === "center" && "justify-center")}>
          {label}
        </Eyebrow>
      )}
      <h2 className="text-4xl font-medium tracking-display text-bone sm:text-5xl">
        {title}
      </h2>
      {description && (
        <p
          className={cn(
            "mt-5 max-w-2xl text-base leading-relaxed text-ash",
            align === "center" && "mx-auto",
          )}
        >
          {description}
        </p>
      )}
    </div>
  );
}
