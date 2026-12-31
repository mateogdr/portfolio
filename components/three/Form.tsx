"use client";

import { useEffect, useRef, useState } from "react";
import type { PieceScene } from "@/components/three/scene";
import { getShape, type Label, monthAt, monthLabel, months, project } from "@/components/three/shapes";
import { introTheme, type ProjectTheme } from "@/lib/projectTheme";
import { usePrefersReducedMotion } from "@/lib/useReducedMotion";
import { cn } from "@/lib/utils";

interface Props {
  theme: ProjectTheme;
  /** Start from the hero's form and turn into this one when it comes into view. */
  fromIntro?: boolean;
  /** Only draw while this slot is the one in use. */
  className?: string;
}

/**
 * The 3D element. It fills its own box, so it never reaches the text around it.
 * Decorative for assistive technology: what it shows is also written next to it.
 * Loaded after the page, paused off screen, fixed with reduced motion, a picture without WebGL.
 */
export function Form({ theme, fromIntro, className }: Props) {
  const box = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const square = useRef<HTMLDivElement>(null);
  const scene = useRef<PieceScene | null>(null);
  const reduce = usePrefersReducedMotion();
  const [state, setState] = useState<"loading" | "live" | "picture">("loading");
  const [arrived, setArrived] = useState(!fromIntro);
  const [phase, setPhase] = useState(0);
  const [month, setMonth] = useState<number | null>(null);

  // With reduced motion or without WebGL there is nothing to turn into: show the final form.
  const shown = arrived || reduce || state === "picture" ? theme : introTheme;
  const latest = useRef(shown);
  const shape = getShape(shown.shape);

  useEffect(() => {
    latest.current = shown;
    scene.current?.setTheme(shown);
    setMonth(null);
    setPhase(0);
  }, [shown]);

  useEffect(() => {
    let gone = false;
    let started = false;
    let cleanup = () => {};
    const el = box.current!;

    const load = async () => {
      try {
        // Ask first: without WebGL there is no need to download the scene.
        if (!document.createElement("canvas").getContext("webgl2")) throw new Error("No WebGL");
        const { PieceScene } = await import("@/components/three/scene");
        if (gone || !canvas.current) return;
        const s = new PieceScene(canvas.current, latest.current, !!reduce, !!fromIntro);
        scene.current = s;
        (el as HTMLDivElement & { scene?: PieceScene }).scene = s;
        let lean = "";
        s.onFrame = () => {
          setPhase(s.phase);
          // Labels follow the form when it leans towards the pointer.
          const probe = s.place([1, 1, 0]);
          const key = `${probe.x.toFixed(4)},${probe.y.toFixed(4)}`;
          if (key === lean) return;
          lean = key;
          square.current?.querySelectorAll<HTMLElement>("[data-at]").forEach((n) => {
            const { x, y } = s.place(JSON.parse(n.dataset.at!));
            n.style.left = `${(x * 100).toFixed(2)}%`;
            n.style.top = `${(y * 100).toFixed(2)}%`;
          });
        };
        const layout = () => s.resize(el.clientWidth, el.clientHeight);
        layout();
        const ro = new ResizeObserver(layout);
        ro.observe(el);
        const run = () => (visible && !document.hidden ? s.start() : s.stop());
        onSeen = run;
        run();
        document.addEventListener("visibilitychange", run);
        setState("live");
        cleanup = () => {
          ro.disconnect();
          document.removeEventListener("visibilitychange", run);
          s.dispose();
          scene.current = null;
        };
      } catch {
        if (!gone) setState("picture");
      }
    };

    let visible = false;
    let onSeen = () => {};
    const io = new IntersectionObserver(
      ([e]) => {
        visible = e.isIntersecting;
        if (e.intersectionRatio > 0.5) setArrived(true);
        onSeen();
      },
      { threshold: [0, 0.55] },
    );
    io.observe(el);
    // Hidden boxes (the other layout's) never get near, so they load nothing.
    const near = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting || started) return;
        started = true;
        near.disconnect();
        const go = () => ("requestIdleCallback" in window ? requestIdleCallback(load, { timeout: 800 }) : setTimeout(load, 100));
        if (document.readyState === "complete") go();
        else addEventListener("load", go, { once: true });
      },
      { rootMargin: "50% 0px" },
    );
    near.observe(el);
    return () => {
      gone = true;
      io.disconnect();
      near.disconnect();
      cleanup();
    };
  }, [reduce, fromIntro]);

  /** The pointer over the framed square, from 0 to 1. */
  const inSquare = (e: React.PointerEvent) => {
    const r = square.current!.getBoundingClientRect();
    return { x: (e.clientX - r.left) / r.width, y: (e.clientY - r.top) / r.height };
  };
  const readMonth = (e: React.PointerEvent) => {
    if (shown.shape !== "chart") return;
    const { x, y } = inSquare(e);
    const at = (k: number) => project(monthAt(k, 0)).x;
    const k = Math.round(((x - at(0)) / (at(months.length - 1) - at(0))) * (months.length - 1));
    setMonth(k < 0 || k >= months.length || y < 0.12 || y > 0.86 ? null : k);
  };

  return (
    <div
      ref={box}
      data-form=""
      aria-hidden="true"
      className={cn("relative touch-pan-y select-none", className)}
      onPointerMove={(e) => {
        if (e.pointerType !== "mouse") return;
        const r = e.currentTarget.getBoundingClientRect();
        scene.current?.setPointer((e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height);
        readMonth(e);
      }}
      onPointerLeave={() => {
        scene.current?.setPointer(null);
        setMonth(null);
      }}
      onClick={() => scene.current?.scatter()}
      onPointerDown={(e) => e.pointerType !== "mouse" && readMonth(e)}
    >
      <div
        className="absolute inset-0 transition-opacity duration-700"
        style={{ background: `radial-gradient(closest-side, ${shown.tint}, transparent)` }}
      />
      <canvas
        ref={canvas}
        className={cn(
          "form-canvas absolute inset-0 h-full w-full transition-opacity duration-500",
          state === "live" ? "" : "opacity-0",
        )}
      />
      <div className="pointer-events-none absolute inset-0 grid place-items-center [container-type:size]">
        <div ref={square} className="relative aspect-square w-[min(100cqw,100cqh)]">
          {state === "picture" && <Picture shape={shown.shape} />}
          <noscript>
            <Picture shape={theme.shape} />
          </noscript>
          <div
            key={shown.shape}
            className={cn("form-labels", state === "loading" && "invisible")}
            data-still={reduce || state === "picture" || undefined}
          >
            {shape.title && (
              <p className="absolute inset-x-0 top-[5%] text-center text-[13px] font-medium text-ink lg:text-[17px]">
                {shape.title}
              </p>
            )}
            {shape.phases && (
              <p className="absolute inset-x-0 top-[3%] flex justify-center gap-1.5 text-[13px] font-medium lg:gap-2 lg:text-base">
                {shape.phases.map((name, i) => (
                  <span
                    key={name}
                    className={cn(
                      "rounded-full px-3.5 py-1.5 transition-colors duration-500 lg:px-5 lg:py-2",
                      i === phase ? "bg-ink text-white" : "bg-white/70 text-muted",
                    )}
                  >
                    {name}
                  </span>
                ))}
              </p>
            )}
            {shape.labels.map((l) => (month !== null && l.kind === "value" ? null : <Tag key={l.text + l.sub} label={l} />))}
            {month !== null && (
              <Tag
                label={{
                  text: monthLabel(months[month]),
                  sub: months[month].name,
                  kind: "chip",
                  at: monthAt(month, months[month].trips + 7200),
                }}
              />
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

function Picture({ shape }: { shape: string }) {
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={`/forms/${shape}.webp`} alt="" className="absolute inset-0 h-full w-full" />;
}

function Tag({ label }: { label: Label }) {
  const { x, y } = project(label.at);
  const { align = "center", side, kind = "name" } = label;
  return (
    <p
      data-at={JSON.stringify(label.at)}
      className={cn(
        "absolute w-max leading-[1.15] text-ink",
        side === "above" ? "-translate-y-full" : side === "below" ? "" : "-translate-y-1/2",
        align === "center" ? "-translate-x-1/2 text-center" : align === "right" ? "-translate-x-full text-right" : "",
        kind === "axis" ? "text-[11px] text-muted lg:text-[13px]" : "text-xs font-medium lg:text-[15px]",
        kind === "chip" && "z-10 rounded-full bg-white px-3 py-1.5 shadow-float",
        kind === "name" && (align === "center" ? "max-w-[5.6rem] lg:max-w-[8.5rem]" : "max-w-[4.1rem] lg:max-w-[5rem]"),
        label.sub && kind === "name" && "max-w-none lg:max-w-none",
      )}
      style={{ left: `${x * 100}%`, top: `${y * 100}%` }}
    >
      {label.text}
      {label.sub && (
        <span className={cn("block font-normal text-muted", kind !== "chip" && "mt-0.5 text-[11px] lg:text-[13px]")}>
          {label.sub}
        </span>
      )}
    </p>
  );
}
