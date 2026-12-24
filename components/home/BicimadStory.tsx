"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion, useMotionValueEvent, useScroll, useTransform } from "framer-motion";
import { TripsChart } from "@/components/charts/TripsChart";
import { ModelChart } from "@/components/charts/ModelChart";
import { Eyebrow } from "@/components/ui/Eyebrow";

/** Facts from the project README (github.com/mateogdr/proyecto_bicimad). */
const steps = [
  {
    title: "973 days of open data.",
    body: "Every daily BiciMAD trip from February 2024 to September 2026, from Madrid's open data portal, joined with weather and public holidays.",
  },
  {
    title: "Usage nearly tripled.",
    body: "From about 20,000 to more than 60,000 trips a day, with jumps every September and dips in August and at Christmas.",
  },
  {
    title: "A record 85,882 trips.",
    body: "8 September 2026, the busiest day in the series.",
  },
  {
    title: "8.3% error. Down from 13.2%.",
    body: "Tested on April–September 2026, a random forest that predicts the ratio to last week's average beat the same-weekday-last-week baseline.",
  },
];

export function BicimadStory() {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end end"] });
  // The chart draws over the first ~65% of the section.
  const draw = useTransform(scrollYProgress, [0.05, 0.65], [0, 1]);
  const [step, setStep] = useState(0);

  useMotionValueEvent(scrollYProgress, "change", (p) => {
    const next = p < 0.28 ? 0 : p < 0.56 ? 1 : p < 0.74 ? 2 : 3;
    setStep((s) => (s === next ? s : next));
  });

  return (
    <section className="bg-paper">
      <div ref={ref} className="relative h-[420vh]">
        <div className="sticky top-0 flex h-screen flex-col justify-center overflow-hidden px-5 pt-12">
          <div className="dot-grid pointer-events-none absolute inset-0" aria-hidden="true" />
          <div className="relative mx-auto w-full max-w-[980px]">
            <div className="text-center">
              <Eyebrow index="02">Featured project · Nov 2026</Eyebrow>
              <h2 className="mt-3 text-3xl font-semibold tracking-display text-ink sm:text-5xl">
                BiciMAD Demand Forecast
              </h2>
            </div>

            <div className="relative mt-8 sm:mt-10">
              <AnimatePresence mode="wait">
                {step < 3 ? (
                  <motion.div
                    key="chart"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0, scale: 0.98 }}
                    transition={{ duration: 0.4 }}
                  >
                    <TripsChart progress={draw} interactive={false} />
                  </motion.div>
                ) : (
                  <motion.div
                    key="models"
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.5 }}
                    className="mx-auto max-w-[640px] py-4 sm:py-10"
                  >
                    <ModelChart />
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Step copy */}
            <div className="mx-auto mt-6 min-h-[132px] max-w-[640px] text-center sm:mt-8">
              <AnimatePresence mode="wait">
                <motion.div
                  key={step}
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  transition={{ duration: 0.35 }}
                >
                  <p className="text-2xl font-semibold tracking-display text-ink sm:text-[32px]">
                    {steps[step].title}
                  </p>
                  <p className="mt-2 text-[17px] leading-relaxed text-muted">{steps[step].body}</p>
                </motion.div>
              </AnimatePresence>
            </div>

            {/* Progress dots + link */}
            <div className="mt-4 flex flex-col items-center gap-4">
              <div className="flex gap-2" aria-hidden="true">
                {steps.map((_, i) => (
                  <span
                    key={i}
                    className={`h-1.5 rounded-full transition-all duration-300 ${i === step ? "w-6 bg-ink" : "w-1.5 bg-line"}`}
                  />
                ))}
              </div>
              <Link href="/projects/bicimad-forecast" className="text-[17px] text-accent underline-offset-4 hover:underline">
                Read the case study <span aria-hidden="true">→</span>
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
