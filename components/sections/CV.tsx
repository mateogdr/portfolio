"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";

const EASE: [number, number, number, number] = [0.21, 0.47, 0.32, 0.98];
import { Download, Eye, X, FileText } from "lucide-react";
import { SectionWrapper } from "@/components/ui/SectionWrapper";
import { Button } from "@/components/ui/Button";
import { FadeIn } from "@/components/animations/FadeIn";
import { personalInfo } from "@/lib/data";

function CVPreviewModal({ onClose }: { onClose: () => void }) {
  // Bloquea el scroll del body mientras el modal está abierto
  useEffect(() => {
    document.body.style.overflow = "hidden";
    return () => { document.body.style.overflow = ""; };
  }, []);

  return (
    <AnimatePresence>
      <motion.div
        key="overlay"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-50 flex items-center justify-center bg-ink/75 px-4 backdrop-blur-sm"
        onClick={onClose}
      >
        <motion.div
          key="modal"
          initial={{ opacity: 0, scale: 0.96, y: 16 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.96, y: 16 }}
          transition={{ duration: 0.25, ease: EASE }}
          className="relative flex w-full max-w-3xl flex-col overflow-hidden rounded-xl border border-line-strong bg-surface shadow-2xl"
          onClick={(e) => e.stopPropagation()}
        >
          {/* Modal header */}
          <div className="flex items-center justify-between border-b border-line px-5 py-3.5">
            <div className="flex items-center gap-2.5">
              <FileText size={14} className="text-signal" />
              <span className="font-mono text-xs text-ash">
                {personalInfo.name} — cv.pdf
              </span>
            </div>
            <div className="flex items-center gap-2">
              <Button
                href="/cv.pdf"
                external
                variant="secondary"
                size="sm"
                icon={<Download size={13} />}
              >
                Download PDF
              </Button>
              <button
                onClick={onClose}
                className="ml-1 rounded-lg p-2 text-mist transition-colors hover:bg-raised hover:text-bone"
                aria-label="Close"
              >
                <X size={16} />
              </button>
            </div>
          </div>

          {/* PDF iframe — centrado y expandido para ocultar chrome del visor */}
          <div className="relative h-[70vh] w-full overflow-hidden bg-white">
            <iframe
              src="/cv.pdf#toolbar=0&navpanes=0&scrollbar=0"
              className="absolute"
              style={{
                top: "-48px",
                left: "50%",
                transform: "translateX(-50%)",
                width: "calc(100% + 40px)",
                height: "calc(100% + 68px)",
              }}
              title="CV Preview"
            />
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}

export function CV() {
  const [previewOpen, setPreviewOpen] = useState(false);

  return (
    <>
      <SectionWrapper id="cv">
        <FadeIn>
          <div className="relative overflow-hidden rounded-xl border border-line bg-surface">
            <div
              className="mask-fade pointer-events-none absolute inset-0 bg-grid-pattern bg-grid-sm"
              aria-hidden="true"
            />
            <div
              className="pointer-events-none absolute left-1/2 top-0 h-64 w-[36rem] -translate-x-1/2 -translate-y-1/2 rounded-full opacity-[0.10] blur-[100px]"
              style={{ background: "#d4ff3f" }}
              aria-hidden="true"
            />

            <div className="relative z-10 flex flex-col items-center px-8 py-16 text-center sm:py-20">
              <div className="mb-6 flex h-14 w-14 items-center justify-center rounded-xl border border-line-strong bg-raised">
                <FileText size={22} className="text-signal" />
              </div>

              <h2 className="text-3xl font-medium tracking-display text-bone sm:text-4xl">
                Curriculum Vitae
              </h2>
              <p className="mt-4 max-w-md text-base leading-relaxed text-ash">
                A summary of my education, projects, skills, and experience —
                ready for recruiters and engineers alike.
              </p>

              <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
                <Button
                  onClick={() => setPreviewOpen(true)}
                  variant="secondary"
                  size="lg"
                  icon={<Eye size={16} />}
                  iconPosition="left"
                >
                  Preview CV
                </Button>
                <Button
                  href="/cv.pdf"
                  external
                  variant="primary"
                  size="lg"
                  icon={<Download size={16} />}
                  iconPosition="left"
                >
                  Download PDF
                </Button>
              </div>

              <p className="mt-7 font-mono text-[11px] uppercase tracking-stamp text-mist">
                cv.pdf <span className="text-smoke">·</span> Last updated: Nov 2026
              </p>
            </div>
          </div>
        </FadeIn>
      </SectionWrapper>

      {previewOpen && <CVPreviewModal onClose={() => setPreviewOpen(false)} />}
    </>
  );
}
