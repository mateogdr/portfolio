import Image from "next/image";
import type { Project } from "@/types";
import { cn } from "@/lib/utils";

export const statusLabel: Record<Project["status"], { label: string; dot: string }> = {
  live: { label: "Live", dot: "bg-signal" },
  completed: { label: "Completed", dot: "bg-signal" },
  building: { label: "Building", dot: "bg-amber-400" },
  archived: { label: "Archived", dot: "bg-mist" },
};

export function StatusPill({ status }: { status: Project["status"] }) {
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full border border-line-strong bg-canvas/85 px-2.5 py-1 font-mono text-[11px] text-bone backdrop-blur">
      <span className={cn("h-1.5 w-1.5 rounded-full", statusLabel[status].dot)} />
      {statusLabel[status].label}
    </span>
  );
}

/**
 * Photo when the project has one; otherwise a dark cover with its key figure.
 * Fills its (relative, sized) parent.
 */
export function ProjectCover({
  project,
  sizes = "(max-width: 768px) 100vw, 50vw",
}: {
  project: Project;
  sizes?: string;
}) {
  if (project.image && project.imageFit === "logo") {
    return (
      <div
        className={cn(
          "absolute inset-0 transition-transform duration-500 group-hover:scale-[1.03]",
          project.logoBackground === "dark" ? "bg-ink" : "bg-white",
        )}
      >
        <div className="absolute inset-x-[12%] inset-y-[22%]">
          <Image
            src={project.image}
            alt={project.title}
            fill
            className="object-contain"
            sizes={sizes}
          />
        </div>
      </div>
    );
  }

  if (project.image) {
    return (
      <Image
        src={project.image}
        alt={project.title}
        fill
        className="object-cover transition-transform duration-500 group-hover:scale-[1.03]"
        sizes={sizes}
      />
    );
  }

  return (
    <div className="absolute inset-0 flex flex-col items-start justify-end bg-ink p-6 transition-transform duration-500 group-hover:scale-[1.03] sm:p-8">
      <div
        className="pointer-events-none absolute inset-0 bg-grid-pattern bg-grid-sm opacity-[0.08] invert"
        aria-hidden="true"
      />
      {project.highlight && (
        <div className="relative">
          <p
            className="text-5xl font-semibold tracking-tight text-white"
          >
            {project.highlight.value}
          </p>
          <p className="mt-1 text-sm text-mist">{project.highlight.label}</p>
        </div>
      )}
    </div>
  );
}
