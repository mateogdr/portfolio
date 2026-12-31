import Image from "next/image";
import type { Project } from "@/types";
import { cn } from "@/lib/utils";

export const statusLabel: Record<Project["status"], { label: string; dot: string }> = {
  live: { label: "Live", dot: "bg-emerald-500" },
  completed: { label: "Completed", dot: "bg-accent" },
  "in-progress": { label: "In progress", dot: "bg-amber-500" },
  archived: { label: "Archived", dot: "bg-subtle" },
};

export function StatusPill({ status }: { status: Project["status"] }) {
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full bg-white/90 px-2.5 py-1 text-xs font-medium text-ink shadow-sm backdrop-blur">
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
          project.logoBackground === "dark" ? "bg-night" : "bg-white",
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
    <div className="absolute inset-0 flex flex-col items-start justify-end bg-night p-5 transition-transform duration-500 group-hover:scale-[1.03]">
      {project.highlight && (
        <div className="relative">
          <p
            className="text-4xl font-semibold tracking-tight text-white"
          >
            {project.highlight.value}
          </p>
          <p className="mt-1 text-sm text-white/60">{project.highlight.label}</p>
        </div>
      )}
    </div>
  );
}
