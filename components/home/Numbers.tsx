"use client";

import { useEffect, useRef, useState } from "react";
import { animate, motion, useInView } from "framer-motion";

const stats = [
  { value: 3, suffix: "", label: "Projects built" },
  { value: 2, suffix: "+", label: "Years coding" },
  { text: "3rd year", label: "Data Systems Eng. · UPM" },
  { text: "C1", label: "English · IELTS 7.0" },
];

function CountUp({ to, suffix, start }: { to: number; suffix: string; start: boolean }) {
  const [v, setV] = useState(0);
  useEffect(() => {
    if (!start) return;
    const controls = animate(0, to, { duration: 1.2, ease: "easeOut", onUpdate: (n) => setV(Math.round(n)) });
    return () => controls.stop();
  }, [start, to]);
  return (
    <>
      {v}
      {suffix}
    </>
  );
}

export function Numbers() {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, margin: "-80px" });

  return (
    <section className="bg-frost py-20 sm:py-28">
      <div ref={ref} className="mx-auto grid max-w-[980px] grid-cols-2 gap-y-12 px-5 text-center md:grid-cols-4">
        {stats.map((s, i) => (
          <motion.div
            key={s.label}
            initial={{ opacity: 0, y: 20 }}
            animate={inView ? { opacity: 1, y: 0 } : {}}
            transition={{ duration: 0.6, delay: i * 0.1 }}
          >
            <p className="text-5xl font-semibold tracking-display text-ink sm:text-6xl">
              {"value" in s ? <CountUp to={s.value!} suffix={s.suffix!} start={inView} /> : s.text}
            </p>
            <p className="mt-2 text-[15px] text-muted">{s.label}</p>
          </motion.div>
        ))}
      </div>
    </section>
  );
}
