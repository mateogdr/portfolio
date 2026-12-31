"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, X } from "lucide-react";
import { personalInfo } from "@/lib/data";
import { Button } from "@/components/ui/Button";
import { cn } from "@/lib/utils";

const links = [
  { label: "Projects", id: "projects" },
  { label: "About", id: "about" },
  { label: "Education", id: "education" },
  { label: "Contact", id: "contact" },
];

/** A floating bar: the only fixed element. */
export function Navbar() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  // On the home page links are in-page anchors; elsewhere they go home first.
  const href = (id: string) => (pathname === "/" ? `#${id}` : `/#${id}`);

  return (
    <header className="pointer-events-none fixed inset-x-0 top-3 z-40 px-3 md:top-5">
      <nav
        aria-label="Main"
        className="pointer-events-auto mx-auto w-full max-w-[720px] rounded-[30px] bg-white/75 shadow-float backdrop-blur-xl"
      >
        <div className="flex h-[52px] items-center justify-between gap-4 pl-6 pr-2">
          <Link
            href="/"
            className="whitespace-nowrap text-[15px] font-medium tracking-snug text-ink"
            onClick={() => setOpen(false)}
          >
            {personalInfo.name.split(" ").slice(0, 2).join(" ")}
          </Link>
          <div className="hidden items-center gap-1 md:flex">
            {links.map((l) => (
              <Link
                key={l.id}
                href={href(l.id)}
                className="rounded-full px-3.5 py-2 text-[15px] tracking-snug text-muted transition-colors hover:bg-ground hover:text-ink"
              >
                {l.label}
              </Link>
            ))}
          </div>
          <div className="flex items-center gap-1">
            <Button href="/cv.pdf" external size="sm" ariaLabel="CV (PDF, opens in a new tab)">
              CV
            </Button>
            <button
              type="button"
              onClick={() => setOpen((o) => !o)}
              className="grid h-10 w-10 place-items-center rounded-full text-ink md:hidden"
              aria-label="Toggle menu"
              aria-expanded={open}
            >
              {open ? <X size={20} aria-hidden="true" /> : <Menu size={20} aria-hidden="true" />}
            </button>
          </div>
        </div>
        <div className={cn("reveal md:hidden")} data-open={open}>
          <div>
            <div className="flex flex-col px-6 pb-5 pt-1">
              {links.map((l) => (
                <Link
                  key={l.id}
                  href={href(l.id)}
                  onClick={() => setOpen(false)}
                  className="py-2 text-2xl font-medium tracking-snug text-ink"
                >
                  {l.label}
                </Link>
              ))}
            </div>
          </div>
        </div>
      </nav>
    </header>
  );
}
