"use client";

import { useEffect, useRef, useState } from "react";
import type { Placement, SceneTheme, SpheresScene } from "@/components/three/scene";
import { bicimadDailyTrips, bicimadStart } from "@/lib/bicimad";
import { usePrefersReducedMotion } from "@/lib/useReducedMotion";
import { cn } from "@/lib/utils";

const fmt = new Intl.NumberFormat("en-US");
function dayLabel(i: number) {
  const d = new Date(`${bicimadStart}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + i);
  return d.toLocaleDateString("en-GB", { weekday: "short", day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });
}

interface Props {
  theme: SceneTheme;
  /** Where the form sits on wide and on narrow canvases. */
  wide: Placement;
  narrow: Placement;
  className?: string;
}

/**
 * The 3D form. Decorative: everything it says is also in the text next to it.
 * Loaded after the page; paused while off screen; static with reduced motion.
 */
export function Spheres({ theme, wide, narrow, className }: Props) {
  const box = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const scene = useRef<SpheresScene | null>(null);
  const current = useRef(theme);
  const spots = useRef({ wide, narrow });
  const reduce = usePrefersReducedMotion();
  const [ready, setReady] = useState(false);
  const [day, setDay] = useState<{ i: number; x: number; y: number } | null>(null);
  const press = useRef<{ x: number; y: number; moved: boolean } | null>(null);
  // Only these two forms place a day where its data says.
  const readable = theme.shape === "days" || theme.shape === "ribbon";

  useEffect(() => {
    current.current = theme;
    scene.current?.setTheme(theme);
    setDay(null);
  }, [theme]);

  useEffect(() => {
    spots.current = { wide, narrow };
    if (box.current) scene.current?.setPlacement(box.current.clientWidth >= 1024 ? wide : narrow);
  }, [wide, narrow]);

  useEffect(() => {
    let gone = false;
    let cleanup = () => {};
    import("@/components/three/scene")
      .then(({ SpheresScene }) => {
        if (gone || !box.current || !canvas.current) return;
        const s = new SpheresScene(canvas.current, current.current, !!reduce);
        scene.current = s;
        const layout = () => {
          if (!box.current) return;
          const { clientWidth: w, clientHeight: h } = box.current;
          s.setPlacement(w >= 1024 ? spots.current.wide : spots.current.narrow);
          s.resize(w, h);
        };
        layout();
        const ro = new ResizeObserver(layout);
        ro.observe(box.current);
        let seen = false;
        const run = () => (seen && !document.hidden ? s.start() : s.stop());
        const io = new IntersectionObserver(([e]) => {
          seen = e.isIntersecting;
          run();
        });
        io.observe(box.current);
        document.addEventListener("visibilitychange", run);
        setReady(true);
        cleanup = () => {
          ro.disconnect();
          io.disconnect();
          document.removeEventListener("visibilitychange", run);
          s.dispose();
          scene.current = null;
        };
      })
      .catch(() => {}); // Without WebGL the soft gradient stays.
    return () => {
      gone = true;
      cleanup();
    };
  }, [reduce]);

  const at = (e: React.PointerEvent) => {
    const r = e.currentTarget.getBoundingClientRect();
    return { x: (e.clientX - r.left) / r.width, y: (e.clientY - r.top) / r.height };
  };

  return (
    <div
      ref={box}
      aria-hidden="true"
      className={cn("touch-pan-y select-none", className)}
      onPointerDown={(e) => {
        press.current = { ...at(e), moved: false };
      }}
      onPointerMove={(e) => {
        const p = at(e);
        const s = scene.current;
        if (!s) return;
        s.setPointer(p.x, p.y);
        if (press.current) {
          const dx = p.x - press.current.x;
          if (press.current.moved || Math.abs(dx) > 0.006) {
            press.current.moved = true;
            s.drag(dx);
            press.current.x = p.x;
          }
        } else if (readable && e.pointerType === "mouse") {
          const i = s.pick();
          setDay(i === null ? null : { i, ...p });
        }
      }}
      onPointerUp={(e) => {
        if (press.current && !press.current.moved) scene.current?.scatter();
        press.current = null;
        if (e.pointerType !== "mouse") scene.current?.setPointer(null);
      }}
      onPointerCancel={() => {
        press.current = null;
        scene.current?.setPointer(null);
      }}
      onPointerLeave={() => {
        press.current = null;
        scene.current?.setPointer(null);
        setDay(null);
      }}
    >
      <canvas
        ref={canvas}
        className={cn("block h-full w-full transition-opacity duration-700", ready ? "opacity-100" : "opacity-0")}
      />
      {day && (
        <div
          className="pointer-events-none absolute z-10 -translate-x-1/2 -translate-y-[calc(100%+18px)] whitespace-nowrap rounded-full bg-white px-4 py-2 text-sm text-ink shadow-float"
          style={{ left: `${day.x * 100}%`, top: `${day.y * 100}%` }}
        >
          {dayLabel(day.i)}: <span className="font-medium tabular-nums">{fmt.format(bicimadDailyTrips[day.i])} trips</span>
        </div>
      )}
    </div>
  );
}
