"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { personalInfo } from "@/lib/data";
import { Monogram } from "@/components/ui/Monogram";

const links = [
  { label: "Projects", id: "projects" },
  { label: "About", id: "about" },
  { label: "Education", id: "education" },
  { label: "Contact", id: "contact" },
];

export function Header() {
  const [open, setOpen] = useState(false);
  const base = usePathname() === "/" ? "" : "/";
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    addEventListener("keydown", onKey);
    return () => removeEventListener("keydown", onKey);
  }, [open]);

  return (
    <header className="bp-header">
      <nav aria-label="Main" className="bp-shell flex h-14 items-center justify-between gap-6">
        <Link href="/" className="flex min-h-11 items-center gap-3 text-silk" onClick={() => setOpen(false)}>
          <Monogram className="h-5 w-auto" />
          <span className="text-[15px]">{personalInfo.name.split(" ").slice(0, 2).join(" ")}</span>
        </Link>
        <div className="hidden items-center gap-8 md:flex">
          {links.map((l) => (
            <Link key={l.id} href={`${base}#${l.id}`} className="bp-navlink">
              {l.label}
            </Link>
          ))}
          <a href="/cv.pdf" target="_blank" rel="noopener noreferrer" className="bp-navlink !text-silk">
            CV<span className="sr-only"> (PDF, opens in a new tab)</span>
          </a>
        </div>
        <button
          type="button"
          className="bp-burger md:hidden"
          aria-label="Menu"
          aria-expanded={open}
          onClick={() => setOpen((o) => !o)}
        >
          <span />
          <span />
        </button>
      </nav>
      <div className="bp-menu md:hidden" data-open={open}>
        <div className="bp-shell flex flex-col pb-8 pt-2">
          {links.map((l) => (
            <Link key={l.id} href={`${base}#${l.id}`} onClick={() => setOpen(false)} className="py-3 text-2xl text-silk">
              {l.label}
            </Link>
          ))}
          <a href="/cv.pdf" target="_blank" rel="noopener noreferrer" className="py-3 text-2xl text-silk">
            CV<span className="sr-only"> (PDF, opens in a new tab)</span>
          </a>
        </div>
      </div>
    </header>
  );
}
