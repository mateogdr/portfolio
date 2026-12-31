import { personalInfo } from "@/lib/data";

const links = [
  { label: "Email", href: `mailto:${personalInfo.email}` },
  { label: "GitHub", href: personalInfo.github },
  { label: "LinkedIn", href: personalInfo.linkedin },
  { label: "CV", href: "/cv.pdf" },
];

export function Footer() {
  return (
    <footer className="shell flex flex-col gap-3 pb-10 pt-12 text-[15px] text-muted sm:flex-row sm:items-center sm:justify-between">
      <p>
        © {new Date().getFullYear()} {personalInfo.name}
      </p>
      <div className="flex gap-6">
        {links.map((l) => (
          <a
            key={l.label}
            href={l.href}
            {...(l.href.startsWith("mailto") ? {} : { target: "_blank", rel: "noopener noreferrer" })}
            className="py-1 transition-colors hover:text-ink"
          >
            {l.label}
          </a>
        ))}
      </div>
    </footer>
  );
}
