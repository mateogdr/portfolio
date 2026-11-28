"use client";

import { useRef } from "react";
import { motion, useScroll, useTransform, type Variants } from "framer-motion";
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
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  // The terminal tilts back and grows slightly as it scrolls into place.
  const scale = useTransform(scrollYProgress, [0, 0.45], [0.86, 1]);
  const rotateX = useTransform(scrollYProgress, [0, 0.45], [18, 0]);
  const opacity = useTransform(scrollYProgress, [0, 0.25], [0.3, 1]);

  return (
    <section className="overflow-hidden bg-paper pt-28 sm:pt-36">
      <motion.div
        variants={container}
        initial="hidden"
        animate="show"
        className="mx-auto max-w-[980px] px-5 text-center"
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
          <Button href="#projects" variant="primary" size="lg">
            View projects
          </Button>
          <Button href="/cv.pdf" external variant="secondary" size="lg">
            Download CV
          </Button>
        </motion.div>
        <motion.div variants={item} className="mt-5 flex justify-center gap-6 text-[15px]">
          <a href={personalInfo.github} target="_blank" rel="noopener noreferrer" className="text-blue-link hover:underline">
            GitHub ›
          </a>
          <a href={personalInfo.linkedin} target="_blank" rel="noopener noreferrer" className="text-blue-link hover:underline">
            LinkedIn ›
          </a>
        </motion.div>
      </motion.div>

      {/* "Product shot": the profile terminal */}
      <div ref={ref} className="mx-auto mt-16 max-w-[880px] px-5 pb-24 sm:mt-20 sm:pb-32" style={{ perspective: 1200 }}>
        <motion.div style={{ scale, rotateX, opacity, transformOrigin: "50% 100%" }}>
          <ProfileTerminal className="shadow-product" />
        </motion.div>
      </div>
    </section>
  );
}
