import Link from "next/link";
import { Github, Linkedin, Mail } from "lucide-react";
import { personalInfo } from "@/lib/data";

const socials = [
  { label: "Email", href: `mailto:${personalInfo.email}`, icon: Mail, external: false },
  { label: "GitHub", href: personalInfo.github, icon: Github, external: true },
  { label: "LinkedIn", href: personalInfo.linkedin, icon: Linkedin, external: true },
];

export function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer className="border-t border-line bg-canvas">
      <div className="mx-auto max-w-6xl px-6 py-10 md:px-8 lg:px-12">
        <div className="flex flex-col items-center justify-between gap-6 sm:flex-row">
          <p className="font-mono text-xs text-mist">
            © {year} <span className="text-ash">{personalInfo.name}</span>
            <span className="mx-2 text-smoke">·</span>
            {personalInfo.location}
          </p>

          <div className="flex items-center gap-1">
            {socials.map(({ label, href, icon: Icon, external }) => (
              <Link
                key={label}
                href={href}
                {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                className="rounded-lg p-2 text-mist transition-colors hover:bg-raised hover:text-signal"
                aria-label={label}
              >
                <Icon size={16} />
              </Link>
            ))}
          </div>
        </div>
      </div>
    </footer>
  );
}
