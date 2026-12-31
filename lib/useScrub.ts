"use client";

import { type RefObject, useEffect } from "react";

/** Time constant of the smoothing, in ms. It only ever approaches the target: no overshoot. */
const LAG = 130;

/**
 * Follows the scroll through `section` as a number from 0 to 1.
 * If its `[data-pin]` child is pinned, 0 to 1 is the pinned stretch; if not, it is the
 * `[data-track]` child passing up through the screen. Does nothing with reduced motion: the CSS shows the final state.
 */
export function useScrub(section: RefObject<HTMLElement | null>, onProgress: (p: number) => void) {
  useEffect(() => {
    const el = section.current;
    const pin = el?.querySelector<HTMLElement>("[data-pin]");
    if (!el || !pin || matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    let current = -1;
    let raf = 0;
    let last = 0;

    const target = () => {
      let p: number;
      if (getComputedStyle(pin).position === "sticky") {
        p = -el.getBoundingClientRect().top / (el.offsetHeight - pin.offsetHeight);
      } else {
        const r = (el.querySelector("[data-track]") ?? el).getBoundingClientRect();
        p = (innerHeight * 0.8 - r.top) / r.height;
      }
      return Math.min(1, Math.max(0, p));
    };
    const tick = (now: number) => {
      const t = target();
      const dt = Math.min(64, now - last);
      last = now;
      current += (t - current) * (1 - Math.exp(-dt / LAG));
      if (Math.abs(t - current) < 0.0004) current = t;
      onProgress(current);
      raf = current === t ? 0 : requestAnimationFrame(tick);
    };
    const wake = () => {
      if (raf) return;
      last = performance.now();
      raf = requestAnimationFrame(tick);
    };

    current = target();
    onProgress(current);
    // Only listen while the section is near the screen.
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          addEventListener("scroll", wake, { passive: true });
          addEventListener("resize", wake);
        } else {
          removeEventListener("scroll", wake);
          removeEventListener("resize", wake);
        }
        wake();
      },
      { rootMargin: "20% 0px" },
    );
    io.observe(el);
    return () => {
      io.disconnect();
      removeEventListener("scroll", wake);
      removeEventListener("resize", wake);
      cancelAnimationFrame(raf);
    };
  }, [section, onProgress]);
}
