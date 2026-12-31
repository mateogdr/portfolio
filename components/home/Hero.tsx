"use client";

import { useCallback, useEffect, useRef } from "react";
import Link from "next/link";
import { personalInfo } from "@/lib/data";
import anchors from "@/lib/blockAnchors.json";
import { useScrub } from "@/lib/useScrub";

/** Bottom to top, the way data travels through the block. */
const LAYERS = ["Ingestion", "Storage", "Model", "Product"];
const LAST = anchors.length - 1;
/** Path-traced frames (see scripts/block). Phones get every other one, smaller. */
const SETS = {
  wide: { dir: "/block/wide", step: 1 },
  narrow: { dir: "/block/narrow", step: 2 },
};
const NARROW = "(max-width: 1023px)";
const src = (dir: string, frame: number) => `${dir}/${String(frame).padStart(2, "0")}.webp`;
const clamp = (v: number) => Math.min(1, Math.max(0, v));

export function Hero() {
  const section = useRef<HTMLElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const labels = useRef<(HTMLLIElement | null)[]>([]);
  const frames = useRef<(HTMLImageElement | undefined)[]>([]);
  const wanted = useRef(0);
  const drawn = useRef<HTMLImageElement>(undefined);

  /** Paints the wanted frame, or the closest one already loaded. */
  const paint = useCallback(() => {
    const f = frames.current;
    let img: HTMLImageElement | undefined;
    for (let d = 0; d <= LAST && !img; d++) img = f[wanted.current - d] ?? f[wanted.current + d];
    const c = canvas.current;
    if (!img || !c || img === drawn.current) return;
    if (c.width !== img.naturalWidth) {
      c.width = img.naturalWidth;
      c.height = img.naturalHeight;
    }
    c.getContext("2d", { alpha: false })!.drawImage(img, 0, 0);
    c.style.opacity = "1";
    drawn.current = img;
  }, []);

  useScrub(
    section,
    useCallback(
      (p) => {
        const el = section.current;
        if (!el) return; // leaving the page
        // The sequence itself starts very gently; the exponent makes it answer the first scroll sooner.
        const open = clamp((p - 0.01) / 0.82) ** 0.72;
        const frame = open * LAST;
        wanted.current = Math.round(frame);
        paint();
        el.style.setProperty("--p", p.toFixed(4));
        el.toggleAttribute("data-moved", p > 0.3);
        const [a, b] = [anchors[Math.floor(frame)], anchors[Math.ceil(frame)]];
        labels.current.forEach((label, i) => {
          if (!label) return;
          const y = a[i][1] + (b[i][1] - a[i][1]) * (frame % 1);
          label.style.setProperty("--y", y.toFixed(4));
          label.style.setProperty("--on", clamp((p - 0.42 - i * 0.1) / 0.12).toFixed(3));
        });
      },
      [paint],
    ),
  );

  // Load the sequence once the page is idle: a coarse pass first, then the frames in between.
  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const narrow = matchMedia(NARROW);
    let run = 0;
    const load = () => {
      const id = ++run;
      const { dir, step } = narrow.matches ? SETS.narrow : SETS.wide;
      frames.current = [];
      const queue: number[] = [];
      for (const stride of [8, 4, 2, 1]) for (let f = 0; f <= LAST; f += stride * step) if (!queue.includes(f)) queue.push(f);
      const next = async () => {
        const f = queue.shift();
        if (f === undefined || id !== run) return;
        const img = new Image();
        img.src = src(dir, f);
        try {
          await img.decode();
          if (id !== run) return;
          frames.current[f] = img;
          paint();
        } catch {
          // A missing frame is covered by its neighbours.
        }
        next();
      };
      for (let i = 0; i < 6; i++) next();
    };
    const start = () => ("requestIdleCallback" in window ? requestIdleCallback(load, { timeout: 1200 }) : setTimeout(load, 200));
    if (document.readyState === "complete") start();
    else addEventListener("load", start, { once: true });
    narrow.addEventListener("change", load);
    return () => {
      run = -1;
      removeEventListener("load", start);
      narrow.removeEventListener("change", load);
    };
  }, [paint]);

  return (
    <section ref={section} className="bp-hero">
      <div data-pin className="bp-hero-pin">
        <div className="bp-shell bp-hero-text">
          <h1 className="bp-display">{personalInfo.name}</h1>
          <p className="mt-6 max-w-[40ch] text-pretty text-[17px] leading-[1.5] text-ash lg:mt-8 lg:text-[21px]">
            {personalInfo.subtitle.split(/(ETSIT-UPM)/).map((part, i) =>
              i % 2 ? (
                <span key={i} className="whitespace-nowrap">
                  {part}
                </span>
              ) : (
                part
              ),
            )}
          </p>
          <div className="mt-7 flex items-center gap-7 lg:mt-10">
            <Link href="#projects" className="bp-button">
              See my work
            </Link>
            <Link href="#contact" className="bp-link">
              Get in touch
            </Link>
          </div>
          <p className="mt-10 hidden text-[15px] text-ash lg:block">Available for internships &amp; junior roles</p>
        </div>

        <div className="bp-block">
          <picture>
            <source media={`(prefers-reduced-motion: reduce) and ${NARROW}`} srcSet={src(SETS.narrow.dir, LAST - 1)} />
            <source media="(prefers-reduced-motion: reduce)" srcSet={src(SETS.wide.dir, LAST)} />
            <source media={NARROW} srcSet={src(SETS.narrow.dir, 0)} />
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={src(SETS.wide.dir, 0)}
              width={900}
              height={1200}
              fetchPriority="high"
              alt="A block of four stacked layers in glass and dark metal"
            />
          </picture>
          <canvas ref={canvas} aria-hidden="true" />
          <ol aria-label="Layers of the block, from bottom to top">
            {LAYERS.map((name, i) => (
              <li
                key={name}
                ref={(el) => {
                  labels.current[i] = el;
                }}
                style={{ "--y": anchors[LAST][i][1] } as React.CSSProperties}
              >
                <span aria-hidden="true" />
                {name}
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}
