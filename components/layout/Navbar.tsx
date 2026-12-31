"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion, useScroll, useSpring } from "framer-motion";
import { usePrefersReducedMotion } from "@/lib/useReducedMotion";
import { Download, Menu, X } from "lucide-react";
import { personalInfo } from "@/lib/data";
import { cn } from "@/lib/utils";

const links = [
  { label: "About", id: "about" },
  { label: "Projects", id: "projects" },
  { label: "Education", id: "education" },
  { label: "Contact", id: "contact" },
];

export function Navbar() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const reduceMotion = usePrefersReducedMotion();
  const { scrollYProgress } = useScroll();
  const progress = useSpring(scrollYProgress, { stiffness: 200, damping: 30, restDelta: 0.001 });

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // On the home page links are in-page anchors; elsewhere they go home first.
  const href = (id: string) => (pathname === "/" ? `#${id}` : `/#${id}`);

  return (
    <header
      className={cn(
        "fixed inset-x-0 top-0 z-50 transition-colors duration-300",
        scrolled || open ? "bg-white/80 backdrop-blur-xl backdrop-saturate-150" : "bg-transparent",
        scrolled && "border-b border-line/70",
      )}
    >
      {/* Reading progress: a hairline of accent across the top of the bar. */}
      <motion.div
        aria-hidden="true"
        style={{ scaleX: progress }}
        className="absolute inset-x-0 top-0 h-[2px] origin-left bg-gradient-to-r from-accent to-accent-soft"
      />
      <nav className="mx-auto flex h-12 max-w-[1024px] items-center justify-between px-5">
        <Link href="/" className="text-sm font-semibold text-ink" onClick={() => setOpen(false)}>
          {personalInfo.name.split(" ").slice(0, 2).join(" ")}
        </Link>

        <div className="hidden items-center gap-8 md:flex">
          {links.map((l) => (
            <Link key={l.id} href={href(l.id)} className="text-xs text-ink/80 transition-colors hover:text-ink">
              {l.label}
            </Link>
          ))}
        </div>

        <div className="flex items-center gap-2">
          <a
            href="/cv.pdf"
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Download CV (PDF, opens in a new tab)"
            className="group inline-flex items-center gap-1.5 rounded-md bg-ink px-3 py-1.5 text-xs font-medium text-white transition-colors hover:bg-black"
          >
            <Download size={12} className="transition-transform group-hover:translate-y-px" aria-hidden="true" />
            Download CV
          </a>
          <button
            onClick={() => setOpen((o) => !o)}
            className="rounded-full p-1.5 text-ink md:hidden"
            aria-label="Toggle menu"
            aria-expanded={open}
          >
            {open ? <X size={18} aria-hidden="true" /> : <Menu size={18} aria-hidden="true" />}
          </button>
        </div>
      </nav>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: reduceMotion ? 0 : 0.25 }}
            className="overflow-hidden md:hidden"
          >
            <div className="flex flex-col px-5 pb-6 pt-2">
              {links.map((l) => (
                <Link
                  key={l.id}
                  href={href(l.id)}
                  onClick={() => setOpen(false)}
                  className="border-b border-line/70 py-3 text-2xl font-semibold tracking-display text-ink"
                >
                  {l.label}
                </Link>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
