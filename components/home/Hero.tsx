"use client";

import { motion, useScroll, useTransform } from "framer-motion";
import { ArrowRight, Download } from "lucide-react";
import { personalInfo } from "@/lib/data";
import { Button } from "@/components/ui/Button";
import { StatusBadge } from "@/components/ui/Badge";
import { ProfileTerminal } from "@/components/home/ProfileTerminal";

/**
 * Entrance delays for the hero items. The entrance is pure CSS (`.hero-in` in
 * globals.css), so the content shows up even if JavaScript is slow or fails,
 * and it is skipped when the user prefers reduced motion.
 */
const delay = (i: number) => ({ "--d": `${0.1 + i * 0.1}s` }) as React.CSSProperties;

export function Hero() {
  // Driven by page scroll so the tilt is fully visible on load: the terminal
  // starts leaning back and straightens up while it grows over the first ~550px.
  const { scrollY } = useScroll();
  const scale = useTransform(scrollY, [0, 550], [0.88, 1]);
  const rotateX = useTransform(scrollY, [0, 550], [24, 0]);

  return (
    <section className="relative overflow-hidden bg-paper pt-28 sm:pt-36">
      <div className="dot-grid pointer-events-none absolute inset-0" aria-hidden="true" />
      <div
        className="pointer-events-none absolute left-1/2 top-[58%] h-[520px] w-[820px] -translate-x-1/2 rounded-full opacity-[0.3] blur-[110px]"
        style={{ background: "radial-gradient(closest-side, #533afd, #8b7bff 55%, transparent)" }}
        aria-hidden="true"
      />
      {/* Fade the glow into the white About section so it never ends in a hard edge. */}
      <div
        className="pointer-events-none absolute inset-x-0 bottom-0 h-56 bg-gradient-to-b from-transparent to-paper"
        aria-hidden="true"
      />
      <div className="relative mx-auto max-w-[980px] px-5 text-center">
        <div className="hero-in" style={delay(0)}>
          <StatusBadge>Available for internships &amp; junior roles</StatusBadge>
        </div>
        <h1
          className="hero-in mt-6 text-balance text-5xl font-semibold leading-[1.05] tracking-display text-ink sm:text-7xl md:text-[88px]"
          style={delay(1)}
        >
          {personalInfo.name}
        </h1>
        <p className="hero-in mt-4 text-2xl font-light text-ink sm:text-[28px]" style={delay(2)}>
          {personalInfo.title}
        </p>
        <p
          className="hero-in mx-auto mt-5 max-w-2xl text-balance text-lg leading-relaxed text-muted sm:text-[21px]"
          style={delay(3)}
        >
          {personalInfo.subtitle}
        </p>
        <div className="hero-in mt-8 flex flex-wrap items-center justify-center gap-3" style={delay(4)}>
          <Button
            href="#projects"
            variant="primary"
            size="lg"
            icon={<ArrowRight size={17} />}
            ariaLabel="View projects"
          >
            View projects
          </Button>
          <Button
            href="/cv.pdf"
            external
            variant="secondary"
            size="lg"
            icon={<Download size={16} />}
            iconPosition="left"
            ariaLabel="Download CV (PDF, opens in a new tab)"
          >
            Download CV
          </Button>
        </div>
        <div className="hero-in mt-5 flex justify-center gap-6 text-[15px]" style={delay(5)}>
          <a href={personalInfo.github} target="_blank" rel="noopener noreferrer" className="text-accent underline-offset-4 hover:underline">
            GitHub <span aria-hidden="true">→</span>
          </a>
          <a href={personalInfo.linkedin} target="_blank" rel="noopener noreferrer" className="text-accent underline-offset-4 hover:underline">
            LinkedIn <span aria-hidden="true">→</span>
          </a>
        </div>
      </div>

      {/* "Product shot": the profile terminal */}
      <div className="relative mx-auto mt-16 max-w-[880px] px-5 pb-10 sm:mt-20 sm:pb-14" style={{ perspective: 1000 }}>
        {/* CSS entrance timed after the last hero item; the inner layer keeps the scroll tilt. */}
        <div
          className="hero-in"
          style={{ "--d": "0.7s", "--dur": "1.1s", "--y": "60px" } as React.CSSProperties}
        >
          {/* With reduced motion the CSS override keeps the terminal flat and full size. */}
          <motion.div
            style={{ scale, rotateX, transformOrigin: "50% 100%" }}
            className="motion-reduce:![transform:none]"
          >
            <ProfileTerminal className="shadow-product" />
          </motion.div>
        </div>
      </div>
    </section>
  );
}
