"use client";

import { motion, useScroll, useTransform } from "framer-motion";
import { ArrowDown, ArrowRight, Download } from "lucide-react";
import { personalInfo } from "@/lib/data";
import { Button } from "@/components/ui/Button";
import { StatusBadge } from "@/components/ui/Badge";
import { MeshGradient } from "@/components/effects/MeshGradient";

/**
 * Entrance delays for the hero items. The entrance is pure CSS (`.hero-in` in
 * globals.css), so the content shows up even if JavaScript is slow or fails,
 * and it is skipped when the user prefers reduced motion. The last item starts
 * at 0.175s and takes 0.3s: everything is in place within half a second.
 */
const delay = (i: number) => ({ "--d": `${i * 0.035}s` }) as React.CSSProperties;

export function Hero() {
  const { scrollY } = useScroll();
  // Depth: the background drifts slower than the page and the text lifts away faster.
  const bgY = useTransform(scrollY, [0, 800], [0, 240]);
  const textY = useTransform(scrollY, [0, 600], [0, -60]);
  const textOpacity = useTransform(scrollY, [0, 450], [1, 0.25]);

  return (
    // Fills the visible height (the navbar floats over it) and grows if the content needs more.
    // The space above and below the content is the same, so it stays centred.
    <section className="relative z-10 flex min-h-screen flex-col bg-frost pt-[72px] supports-[height:100svh]:min-h-[100svh]">
      {/*
       * The colour fills the whole hero. It runs on into the empty top padding of the
       * Projects section (pt-20 / sm:pt-28) and fades out there, so there is no edge.
       */}
      <div
        className="pointer-events-none absolute inset-x-0 -bottom-20 top-0 overflow-hidden [mask-image:linear-gradient(to_top,transparent,rgb(0_0_0/0.12)_24px,rgb(0_0_0/0.5)_56px,rgb(0_0_0/0.88)_88px,#000_120px)] sm:-bottom-28 sm:[mask-image:linear-gradient(to_top,transparent,rgb(0_0_0/0.12)_32px,rgb(0_0_0/0.5)_80px,rgb(0_0_0/0.88)_128px,#000_170px)]"
        aria-hidden="true"
      >
        <motion.div style={{ y: bgY }} className="absolute inset-0 motion-reduce:![transform:none]">
          {/* Plain gradient as the fallback when WebGL is not available; the shader paints over it. */}
          <div className="absolute inset-0 bg-gradient-to-b from-[#f3f0ff] via-[#e4deff] to-[#cfc6ff]" />
          <MeshGradient className="absolute inset-0" />
          <div className="dot-grid absolute inset-0 opacity-60" />
          {/* Clears the colour behind the text so it stays easy to read; the glow is left around it. */}
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_130%_62%_at_50%_62%,rgb(255_255_255/0.5)_55%,transparent)] sm:bg-[radial-gradient(ellipse_max(460px,34%)_56%_at_50%_60%,rgb(255_255_255/0.5)_58%,transparent)]" />
        </motion.div>
      </div>
      <motion.div
        style={{ y: textY, opacity: textOpacity }}
        className="relative m-auto w-full max-w-[980px] px-5 text-center motion-reduce:![opacity:1] motion-reduce:![transform:none]"
      >
        <div className="hero-in" style={delay(0)}>
          <StatusBadge className="text-balance max-sm:gap-1.5 max-sm:text-[12px] max-sm:tracking-[-0.02em]">{personalInfo.availability}</StatusBadge>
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
          className="hero-in mx-auto mt-5 max-w-[720px] text-balance text-lg leading-relaxed text-ink/80 sm:text-[21px]"
          style={delay(3)}
        >
          {/* These must not break at their hyphens. */}
          {personalInfo.intro.split(/(Third-year|ETSIT-UPM)/).map((part) =>
            part === "Third-year" || part === "ETSIT-UPM" ? (
              <span key={part} className="whitespace-nowrap">
                {part}
              </span>
            ) : (
              part
            ),
          )}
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
          <a href={personalInfo.github} target="_blank" rel="noopener noreferrer" className="text-[#3a22d4] underline-offset-4 hover:underline">
            GitHub <span aria-hidden="true">→</span>
          </a>
          <a href={personalInfo.linkedin} target="_blank" rel="noopener noreferrer" className="text-[#3a22d4] underline-offset-4 hover:underline">
            LinkedIn <span aria-hidden="true">→</span>
          </a>
        </div>
      </motion.div>

      {/* In the normal flow, so it can never sit on top of the content. */}
      <div className="hero-in relative flex h-[72px] shrink-0 items-center justify-center" style={delay(5)}>
        <a
          href="#projects"
          aria-label="Go to the Projects section"
          className="grid h-11 w-11 place-items-center rounded-full text-ink/65 transition-colors hover:text-ink"
        >
          <ArrowDown size={18} strokeWidth={1.75} className="animate-nudge motion-reduce:animate-none" aria-hidden="true" />
        </a>
      </div>
    </section>
  );
}
