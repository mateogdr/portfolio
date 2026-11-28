"use client";

import { useEffect } from "react";
import { motion } from "framer-motion";
import { Download, FileText, X } from "lucide-react";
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
      className="fixed inset-0 z-[60] flex items-center justify-center bg-ink/80 px-4 backdrop-blur-sm"
      onClick={onClose}
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.96, y: 16 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.96, y: 16 }}
        transition={{ duration: 0.25, ease: EASE }}
        className="relative flex w-full max-w-3xl flex-col overflow-hidden rounded-xl border border-line-strong bg-surface shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-line px-5 py-3">
          <div className="flex items-center gap-2.5">
            <FileText size={14} className="text-signal" />
            <span className="font-mono text-xs text-ash">{personalInfo.name} — cv.pdf</span>
          </div>
          <div className="flex items-center gap-2">
            <Button href="/cv.pdf" external variant="secondary" size="sm" icon={<Download size={13} />}>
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

        {/* PDF iframe, slightly oversized to hide the viewer chrome */}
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
  );
}
