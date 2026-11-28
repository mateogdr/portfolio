import { personalInfo } from "@/lib/data";

export function Footer() {
  const year = new Date().getFullYear();
  const links = [
    { label: "Email", href: `mailto:${personalInfo.email}` },
    { label: "GitHub", href: personalInfo.github },
    { label: "LinkedIn", href: personalInfo.linkedin },
    { label: "CV", href: "/cv.pdf" },
  ];

  return (
    <footer className="bg-frost">
      <div className="mx-auto flex max-w-[1024px] flex-col gap-3 border-t border-line px-5 py-6 text-xs text-muted sm:flex-row sm:items-center sm:justify-between">
        <p>
          © {year} {personalInfo.name}. {personalInfo.location}.
        </p>
        <div className="flex flex-wrap gap-x-5 gap-y-1">
          {links.map((l) => (
            <a
              key={l.label}
              href={l.href}
              {...(l.href.startsWith("mailto") ? {} : { target: "_blank", rel: "noopener noreferrer" })}
              className="transition-colors hover:text-ink hover:underline"
            >
              {l.label}
            </a>
          ))}
        </div>
      </div>
    </footer>
  );
}
