"use client";

import { cn } from "@/lib/utils";

/** A dark plate lit from the pointer: light on the near side, shadow on the far one. */
export function LightCard({ className, children }: { className?: string; children: React.ReactNode }) {
  return (
    <div
      className={cn("bp-card", className)}
      onPointerMove={(e) => {
        if (e.pointerType !== "mouse") return;
        const r = e.currentTarget.getBoundingClientRect();
        const x = (e.clientX - r.left) / r.width;
        const y = (e.clientY - r.top) / r.height;
        const s = e.currentTarget.style;
        s.setProperty("--mx", `${x * 100}%`);
        s.setProperty("--my", `${y * 100}%`);
        s.setProperty("--sx", `${(0.5 - x) * 36}px`);
        s.setProperty("--sy", `${(0.5 - y) * 24 + 26}px`);
      }}
    >
      {children}
    </div>
  );
}
