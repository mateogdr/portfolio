"use client";

import { useState } from "react";
import { AnimatePresence } from "framer-motion";
import { Button } from "@/components/ui/Button";
import { FadeIn } from "@/components/animations/FadeIn";
import { CVModal } from "@/components/home/CVModal";

export function CVBlock() {
  const [open, setOpen] = useState(false);

  return (
    <section id="cv" className="bg-frost py-24 sm:py-32">
      <FadeIn>
        <div className="mx-auto max-w-[980px] px-5 text-center">
          <h2 className="text-4xl font-semibold tracking-display text-ink sm:text-[56px]">Curriculum Vitae</h2>
          <p className="mx-auto mt-4 max-w-md text-[21px] font-light leading-snug text-muted">
            A summary of my education, projects, skills, and experience — ready for recruiters and engineers alike.
          </p>
          <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
            <Button href="/cv.pdf" external variant="primary" size="lg">
              Download PDF
            </Button>
            <Button onClick={() => setOpen(true)} variant="secondary" size="lg">
              Preview CV
            </Button>
          </div>
          <p className="mt-6 text-sm text-subtle">Last updated: Nov 2026</p>
        </div>
      </FadeIn>
      <AnimatePresence>{open && <CVModal onClose={() => setOpen(false)} />}</AnimatePresence>
    </section>
  );
}
