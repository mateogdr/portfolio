"use client";

import { useEffect } from "react";
import { motion } from "framer-motion";
import { Download, X } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { personalInfo } from "@/lib/data";

const EASE: [number, number, number, number] = [0.21, 0.47, 0.32, 0.98];

export function CVModal({ onClose }: { onClose: () => void }) {
  // Lock page scroll and close on Escape while open.
  useEffect(() => {
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKey);
    };
  }, [onClose]);

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      role="dialog"
      aria-modal="true"
      aria-label="CV preview"
      className="fixed inset-0 z-[60] flex items-center justify-center bg-[#0c1018]/85 px-4 backdrop-blur-md"
      onClick={onClose}
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.98, y: 12 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.98, y: 12 }}
        transition={{ duration: 0.5, ease: EASE }}
        className="relative flex w-full max-w-3xl flex-col overflow-hidden rounded-2xl bg-[#222938] text-silk shadow-lift"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between gap-3 border-b border-white/10 px-5 py-3">
          <div className="flex min-w-0 items-center gap-2.5">
            <span className="truncate text-sm font-medium text-silk">{personalInfo.name}, CV</span>
          </div>
          <div className="flex items-center gap-2">
            <Button href="/cv.pdf" external size="sm" icon={<Download size={13} />}>
              Download PDF
            </Button>
            <button
              onClick={onClose}
              autoFocus
              className="ml-1 rounded-full p-2.5 text-ash transition-colors hover:bg-white/10 hover:text-silk"
              aria-label="Close"
            >
              <X size={16} aria-hidden="true" />
            </button>
          </div>
        </div>

        {/*
          The CV rendered as an image (public/cv-preview.webp) instead of the
          browser's PDF viewer, which adds dark margins around the page. It
          fills the width exactly and scrolls vertically. Regenerate the image
          whenever public/cv.pdf changes.
        */}
        <div className="max-h-[75vh] w-full overflow-y-auto overscroll-contain bg-white">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/cv-preview.webp"
            alt={`${personalInfo.name} — CV`}
            width={1818}
            height={2573}
            className="block h-auto w-full"
          />
        </div>
      </motion.div>
    </motion.div>
  );
}
