"use client";

import { useEffect, useRef, useState } from "react";
import type { BlockRenderer } from "@/lib/block/renderer";

/** Bottom to top, the way data travels through the block. */
const LAYERS = ["Ingestion", "Storage", "Model", "Product"];
/** Height of each label on the picture (from `anchors` in lib/block/renderer.ts), closed and open. */
const CLOSED = [0.6153, 0.568, 0.5034, 0.4423];
const OPEN = [0.752, 0.5957, 0.4131, 0.2229];
/** Time constant of the smoothing, in ms. It only ever approaches the target: no overshoot. */
const LAG = 110;
/** A frame that takes this long, in ms, cannot be smooth at any resolution worth showing. */
const TOO_SLOW = 45;
const MAX_PIXELS = 2_600_000;
const clamp = (v: number) => Math.min(1, Math.max(0, v));

/**
 * The block of glass and metal. It is drawn in real time and opens with the first scroll.
 * A still picture stands in for it until it is ready, and for good with reduced motion,
 * without a graphics card, or if this device cannot keep it smooth.
 */
export function Block() {
  const box = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const labels = useRef<(HTMLLIElement | null)[]>([]);
  const [state, setState] = useState<"waiting" | "live" | "still">("waiting");

  useEffect(() => {
    const el = box.current!;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    let block: BlockRenderer | null = null;
    let anchors: (p: number, sway?: number) => number[][];
    let gone = false;
    let raf = 0;
    let last = 0;
    let visible = false;
    let open = 0;
    let sway = 0;
    let swayTo = 0;
    let [from, to] = [0, 1]; // scroll positions between which the block opens
    // Resolution: full to begin with, lower if the device falls behind.
    let scale = 1;
    let settled = false;
    let before = 0;
    let times: number[] = [];

    const giveUp = () => {
      gone = true;
      cancelAnimationFrame(raf);
      setState("still");
    };
    const measure = () => {
      const r = el.getBoundingClientRect();
      // Where it rests before any scroll: on large screens it is sticky, so its own position moves.
      const css = getComputedStyle(el);
      const top = css.position === "sticky" ? el.parentElement!.getBoundingClientRect().top + parseFloat(css.marginTop) : r.top;
      const middle = top + scrollY + r.height / 2;
      to = Math.max(60, middle - innerHeight * 0.42);
      from = Math.max(0, middle - innerHeight * 0.85);
      if (block) {
        // Ordinary screens get half as much again, for clean edges.
        const sharp = devicePixelRatio < 1.5 ? devicePixelRatio * 1.5 : Math.min(devicePixelRatio, 2);
        const density = Math.min(sharp, Math.sqrt(MAX_PIXELS / (r.width * r.height))) * scale;
        block.resize(Math.round(r.width * density), Math.round(r.height * density));
      }
    };
    /** Lowers the resolution if frames take too long, and gives up on the animation if that is not enough. */
    const watch = (dt: number) => {
      times.push(dt);
      if (times.length < 16) return;
      const median = times.sort((a, b) => a - b)[8];
      times = [];
      if (median > 48 && (scale < 0.7 || median > 90)) return giveUp();
      if (settled || median < 22) return;
      if (before && median > before * 0.85 && median < 40) {
        // No gain (a screen limited to 30 Hz, for example): back to full resolution.
        scale = 1;
        settled = true;
      } else if (scale > 0.5) {
        before = median;
        scale *= 0.75;
      }
      measure();
    };
    const frame = (now: number) => {
      const dt = now - last;
      last = now;
      if (dt < 1000) watch(dt);
      if (gone || !block) return;
      const k = 1 - Math.exp(-Math.min(dt, 64) / LAG);
      const target = clamp((scrollY - from) / (to - from));
      open += (target - open) * k;
      sway += (swayTo - sway) * k * 0.35;
      if (Math.abs(target - open) < 0.0005) open = target;
      if (Math.abs(swayTo - sway) < 0.0004) sway = swayTo;
      draw();
      raf = open === target && sway === swayTo ? 0 : requestAnimationFrame(frame);
    };
    const draw = () => {
      block!.draw(open, sway);
      anchors(open, sway).forEach(([, y], i) => labels.current[i]?.style.setProperty("--y", y.toFixed(4)));
    };
    const wake = () => {
      if (raf || !block || !visible || gone || document.hidden) return;
      last = performance.now();
      times = [];
      raf = requestAnimationFrame(frame);
    };
    const onPointer = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      swayTo = (e.clientX / innerWidth - 0.5) * 0.16;
      wake();
    };
    const onResize = () => {
      measure();
      if (block) draw();
      wake();
    };
    const onHide = () => {
      cancelAnimationFrame(raf);
      raf = 0;
      wake();
    };

    const start = async () => {
      const library = await import("@/lib/block/renderer");
      if (gone || !canvas.current) return;
      const made = await library.createBlock(canvas.current);
      if (gone) return made?.dispose();
      if (!made) return giveUp();
      block = made;
      measure();
      if (block.time() > TOO_SLOW) return giveUp();
      anchors = library.anchors;
      canvas.current.addEventListener("webglcontextlost", giveUp);
      onResize();
      setState("live");
    };
    const idle = () => ("requestIdleCallback" in window ? requestIdleCallback(start, { timeout: 1000 }) : setTimeout(start, 150));
    if (document.readyState === "complete") idle();
    else addEventListener("load", idle, { once: true });

    const io = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible) wake();
      else {
        cancelAnimationFrame(raf);
        raf = 0;
      }
    });
    io.observe(el);
    const ro = new ResizeObserver(onResize);
    ro.observe(document.body);
    addEventListener("scroll", wake, { passive: true });
    addEventListener("resize", onResize);
    addEventListener("pointermove", onPointer, { passive: true });
    document.addEventListener("visibilitychange", onHide);
    const picture = canvas.current;
    return () => {
      gone = true;
      cancelAnimationFrame(raf);
      io.disconnect();
      ro.disconnect();
      removeEventListener("load", idle);
      removeEventListener("scroll", wake);
      removeEventListener("resize", onResize);
      removeEventListener("pointermove", onPointer);
      document.removeEventListener("visibilitychange", onHide);
      picture?.removeEventListener("webglcontextlost", giveUp);
      block?.dispose();
    };
  }, []);

  return (
    <div ref={box} className="bp-block" data-state={state}>
      <picture>
        {state !== "still" && <source media="(prefers-reduced-motion: no-preference)" srcSet="/block/closed.webp" />}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/block/open.webp" width={1200} height={1600} alt="A block of four stacked layers in glass and dark metal" />
      </picture>
      {state !== "still" && <canvas ref={canvas} aria-hidden="true" />}
      <ol aria-label="Layers of the block, from bottom to top">
        {LAYERS.map((name, i) => (
          <li
            key={name}
            ref={(li) => {
              labels.current[i] = li;
            }}
            style={{ "--closed": CLOSED[i], "--open": OPEN[i] } as React.CSSProperties}
          >
            <span aria-hidden="true" />
            {name}
          </li>
        ))}
      </ol>
    </div>
  );
}
