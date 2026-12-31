import { personalInfo } from "@/lib/data";

const links = [
  { label: "Email", href: `mailto:${personalInfo.email}` },
  { label: "GitHub", href: personalInfo.github },
  { label: "LinkedIn", href: personalInfo.linkedin },
  { label: "CV", href: "/cv.pdf" },
];

export function Footer() {
  return (
    <footer className="bp-shell flex flex-col gap-3 pb-12 pt-20 text-[15px] text-ash lg:pt-24 sm:flex-row sm:items-center sm:justify-between">
      <p>
        © {new Date().getFullYear()} {personalInfo.name}
      </p>
      <div className="flex gap-7">
        {links.map((l) => (
          <a
            key={l.label}
            href={l.href}
            {...(l.href.startsWith("mailto") ? {} : { target: "_blank", rel: "noopener noreferrer" })}
            className="py-1 transition-colors duration-500 hover:text-silk"
          >
            {l.label}
          </a>
        ))}
      </div>
    </footer>
  );
}
