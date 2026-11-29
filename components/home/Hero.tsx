"use client";

import { motion, useScroll, useTransform, type Variants } from "framer-motion";
import { ArrowRight, Download } from "lucide-react";
import { personalInfo } from "@/lib/data";
import { Button } from "@/components/ui/Button";
import { StatusBadge } from "@/components/ui/Badge";
import { ProfileTerminal } from "@/components/home/ProfileTerminal";

const EASE: [number, number, number, number] = [0.21, 0.47, 0.32, 0.98];

const container: Variants = {
  hidden: {},
  show: { transition: { staggerChildren: 0.1, delayChildren: 0.1 } },
};
const item: Variants = {
  hidden: { opacity: 0, y: 24 },
  show: { opacity: 1, y: 0, transition: { duration: 0.8, ease: EASE } },
};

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
      <motion.div
        variants={container}
        initial="hidden"
        animate="show"
        className="relative mx-auto max-w-[980px] px-5 text-center"
      >
        <motion.div variants={item}>
          <StatusBadge>Available for internships &amp; junior roles</StatusBadge>
        </motion.div>
        <motion.h1
          variants={item}
          className="mt-6 text-balance text-5xl font-semibold leading-[1.05] tracking-display text-ink sm:text-7xl md:text-[88px]"
        >
          {personalInfo.name}
        </motion.h1>
        <motion.p variants={item} className="mt-4 text-2xl font-light text-ink sm:text-[28px]">
          {personalInfo.title}
        </motion.p>
        <motion.p
          variants={item}
          className="mx-auto mt-5 max-w-2xl text-balance text-lg leading-relaxed text-muted sm:text-[21px]"
        >
          {personalInfo.subtitle}
        </motion.p>
        <motion.div variants={item} className="mt-8 flex flex-wrap items-center justify-center gap-3">
          <Button href="#projects" variant="primary" size="lg" icon={<ArrowRight size={17} />}>
            View projects
          </Button>
          <Button href="/cv.pdf" external variant="secondary" size="lg" icon={<Download size={16} />} iconPosition="left">
            Download CV
          </Button>
        </motion.div>
        <motion.div variants={item} className="mt-5 flex justify-center gap-6 text-[15px]">
          <a href={personalInfo.github} target="_blank" rel="noopener noreferrer" className="text-accent underline-offset-4 hover:underline">
            GitHub →
          </a>
          <a href={personalInfo.linkedin} target="_blank" rel="noopener noreferrer" className="text-accent underline-offset-4 hover:underline">
            LinkedIn →
          </a>
        </motion.div>
      </motion.div>

      {/* "Product shot": the profile terminal */}
      <div className="relative mx-auto mt-16 max-w-[880px] px-5 pb-10 sm:mt-20 sm:pb-14" style={{ perspective: 1000 }}>
        {/* Entrance on load, timed to follow the last hero item; the inner layer keeps the scroll tilt. */}
        <motion.div
          initial={{ opacity: 0, y: 60 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1.1, delay: 0.7, ease: EASE }}
        >
          <motion.div style={{ scale, rotateX, transformOrigin: "50% 100%" }}>
            <ProfileTerminal className="shadow-product" />
          </motion.div>
        </motion.div>
      </div>
    </section>
  );
}
