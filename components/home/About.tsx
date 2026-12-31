"use client";

import { Fragment, useRef } from "react";
import { motion, useScroll, useTransform, type MotionValue } from "framer-motion";
import { usePrefersReducedMotion } from "@/lib/useReducedMotion";
import { personalInfo, skills, skillCategories } from "@/lib/data";
import { TechBadge } from "@/components/ui/Badge";
import { FadeIn } from "@/components/animations/FadeIn";
import { Eyebrow } from "@/components/ui/Eyebrow";

const values = [
  "Data-driven",
  "Builder mindset",
  "Fast learner",
  "Quant finance",
  "Tennis · 11 yrs",
  "Strength · 6 yrs",
];

function Word({ children, progress, range }: { children: string; progress: MotionValue<number>; range: [number, number] }) {
  const opacity = useTransform(progress, range, [0.18, 1]);
  return (
    <motion.span style={{ opacity }}>
      {children}
    </motion.span>
  );
}

/** Text whose words light up one by one as it scrolls through the viewport. */
function ScrollRevealText({ text }: { text: string }) {
  const ref = useRef<HTMLParagraphElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 0.85", "end 0.45"] });
  const words = text.split(" ");
  const reduce = usePrefersReducedMotion();
  if (reduce) {
    // No word-by-word reveal: show the paragraph fully.
    return (
      <p ref={ref} className="text-[28px] font-semibold leading-[1.2] tracking-display text-ink sm:text-[40px]">
        {text}
      </p>
    );
  }
  return (
    <p ref={ref} className="text-[28px] font-semibold leading-[1.2] tracking-display text-ink sm:text-[40px]">
      {/* Real spaces between words so screen readers and search engines read normal text. */}
      {words.map((w, i) => (
        <Fragment key={i}>
          <Word progress={scrollYProgress} range={[i / words.length, (i + 1) / words.length]}>
            {w}
          </Word>
          {i < words.length - 1 && " "}
        </Fragment>
      ))}
    </p>
  );
}

export function About() {
  const [first, ...rest] = personalInfo.bio;
  const categories = Object.keys(skillCategories) as (keyof typeof skillCategories)[];

  return (
    <>
      <section id="about" className="scroll-mt-12 bg-paper pb-24 pt-20 sm:pb-36 sm:pt-28">
        <div className="mx-auto max-w-[980px] px-5">
          <FadeIn>
            <Eyebrow index="01">About</Eyebrow>
            <h2 className="mt-3 text-balance text-4xl font-semibold tracking-display text-ink sm:text-[56px] sm:leading-[1.07]">
              From raw data to working models.
            </h2>
          </FadeIn>

          <div className="mt-14 sm:mt-20">
            <ScrollRevealText text={first} />
          </div>

          <div className="mt-14 grid gap-8 sm:mt-20 md:grid-cols-2 md:gap-12">
            {rest.map((p, i) => (
              <FadeIn key={i} delay={i * 0.1}>
                <p className="text-[17px] leading-relaxed text-muted">{p}</p>
              </FadeIn>
            ))}
          </div>

          <FadeIn delay={0.1}>
            <div className="mt-12 flex flex-wrap gap-2">
              {values.map((v) => (
                <span key={v} className="rounded-full border border-line px-4 py-2 text-[15px] text-ink">
                  {v}
                </span>
              ))}
            </div>
          </FadeIn>
        </div>
      </section>

      <section className="bg-frost py-24 sm:py-32">
        <div className="mx-auto max-w-[980px] px-5">
          <FadeIn>
            <h2 className="text-center text-4xl font-semibold tracking-display text-ink sm:text-[56px]">
              Tech stack.
            </h2>
            <p className="mt-3 text-center text-[21px] font-light text-muted">
              {skills.length} tools across four areas.
            </p>
          </FadeIn>
          <div className="mt-14 divide-y divide-line border-y border-line">
            {categories.map((c, i) => (
              <FadeIn key={c} delay={i * 0.06}>
                <div className="grid gap-4 py-6 md:grid-cols-[200px_1fr] md:items-center">
                  <p className="text-[17px] font-semibold text-ink">{skillCategories[c]}</p>
                  <div className="flex flex-wrap gap-2">
                    {skills
                      .filter((s) => s.category === c)
                      .map((s, j) => (
                        <motion.span
                          key={s.name}
                          initial={{ opacity: 0, y: 12, scale: 0.85 }}
                          whileInView={{ opacity: 1, y: 0, scale: 1 }}
                          viewport={{ once: true, margin: "-40px" }}
                          transition={{ type: "spring", stiffness: 260, damping: 20, delay: 0.15 + j * 0.04 }}
                          whileHover={{ y: -3 }}
                          className="inline-flex"
                        >
                          <TechBadge name={s.name} />
                        </motion.span>
                      ))}
                  </div>
                </div>
              </FadeIn>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
