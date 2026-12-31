"use client";

import { useEffect, useRef, useState } from "react";
import { animate, motion, useMotionValue, useMotionValueEvent, useTransform, type MotionValue, type PanInfo } from "framer-motion";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { usePrefersReducedMotion } from "@/lib/useReducedMotion";
import { cn } from "@/lib/utils";

/** Degrees between neighbouring cards on the cylinder. */
const STEP = 18;
const rad = (deg: number) => (deg * Math.PI) / 180;
/** Distance to a neighbour, in card widths. */
const SPACING = 1.02;
/** How much smaller each card is than the one in front of it, on top of the perspective. */
const SHRINK = 0.07;
/** Radius of the cylinder, in card widths. */
const RADIUS = SPACING / Math.sin(rad(STEP));
const mod = (n: number, m: number) => ((n % m) + m) % m;

interface Item {
  id: string;
  label: string;
  content: React.ReactNode;
}

/** One card on the cylinder. `position` counts cards and has no limits: the row loops. */
function Slide({ index, count, position, children }: { index: number; count: number; position: MotionValue<number>; children: React.ReactNode }) {
  // Distance to the front, from -count/2 to count/2.
  const offset = useTransform(position, (p) => mod(index - p + count / 2, count) - count / 2);
  const transform = useTransform(offset, (o) => {
    const angle = Math.max(-90, Math.min(90, o * STEP));
    const x = RADIUS * Math.sin(rad(angle));
    const z = RADIUS * (Math.cos(rad(angle)) - 1);
    return `translate3d(calc(var(--card) * ${x.toFixed(4)}), 0, calc(var(--card) * ${z.toFixed(4)})) rotateY(${angle.toFixed(2)}deg) scale(${(1 - SHRINK * Math.abs(o)).toFixed(4)})`;
  });
  // Distance blurs the far cards. The blur moves in a few steps and sits on an inner element, so it is
  // painted a handful of times per slide instead of on every frame.
  const filter = useTransform(offset, (o) => {
    const blur = Math.round(Math.max(0, Math.min(1, Math.abs(o) - 1)) * 4) * 0.5;
    return blur ? `blur(${blur}px)` : "none";
  });
  // Cards fade out only where the row loops, behind the far ones.
  const opacity = useTransform(offset, (o) => Math.max(0, Math.min(1, (2.45 - Math.abs(o)) / 0.4)));
  const zIndex = useTransform(offset, (o) => 10 - Math.round(Math.abs(o) * 2));
  const pointerEvents = useTransform(offset, (o) => (Math.abs(o) > 2.3 ? "none" : "auto"));
  return (
    <motion.li data-index={index} style={{ transform, opacity, zIndex, pointerEvents }} className="w-[var(--card)] will-change-transform [grid-area:1/1]">
      <motion.div style={{ filter }} className="h-full">
        {children}
      </motion.div>
    </motion.li>
  );
}

/**
 * Cards on a curved row, one in front and the others turning away and blurring with distance.
 * Moves by dragging, sideways scrolling, the arrow keys, the buttons or a side card; it loops.
 */
export function CurvedCarousel({ items, label, className }: { items: Item[]; label: string; className?: string }) {
  const count = items.length;
  const reduce = usePrefersReducedMotion();
  const list = useRef<HTMLUListElement>(null);
  const position = useMotionValue(0);
  const target = useRef(0);
  const [active, setActive] = useState(0);
  const dragged = useRef(false);
  const dragFrom = useRef(0);

  useMotionValueEvent(position, "change", (p) => setActive(mod(Math.round(p), count)));

  const goTo = (to: number) => {
    target.current = to;
    if (reduce) position.jump(to);
    else animate(position, to, { type: "spring", stiffness: 170, damping: 26 });
  };
  /** Brings a card to the front by the shortest way round. */
  const show = (index: number) => goTo(target.current + mod(index - target.current + Math.floor(count / 2), count) - Math.floor(count / 2));
  /** Width in pixels that moves the row by one card. */
  const pitch = () => (list.current?.querySelector("li")?.offsetWidth ?? 380) * SPACING;

  const onPanStart = () => {
    dragged.current = true;
    position.stop();
    dragFrom.current = position.get();
  };
  const onPan = (_: PointerEvent, info: PanInfo) => position.set(dragFrom.current - info.offset.x / pitch());
  const onPanEnd = (_: PointerEvent, info: PanInfo) => {
    const from = Math.round(dragFrom.current);
    const landing = Math.round(position.get() - (info.velocity.x * 0.18) / pitch());
    goTo(Math.max(from - 2, Math.min(from + 2, landing)));
  };

  // Sideways scrolling (trackpads). Vertical scrolling is left to the page.
  const settle = useRef(goTo);
  useEffect(() => {
    settle.current = goTo;
  });
  useEffect(() => {
    const el = list.current!;
    let timer: ReturnType<typeof setTimeout>;
    const onWheel = (e: WheelEvent) => {
      if (Math.abs(e.deltaX) <= Math.abs(e.deltaY)) return;
      e.preventDefault();
      position.stop();
      position.set(position.get() + e.deltaX / pitch());
      clearTimeout(timer);
      timer = setTimeout(() => settle.current(Math.round(position.get())), 110);
    };
    el.addEventListener("wheel", onWheel, { passive: false });
    return () => {
      clearTimeout(timer);
      el.removeEventListener("wheel", onWheel);
    };
  }, [position]);

  const indexOf = (e: React.SyntheticEvent) => Number((e.target as HTMLElement).closest("li")?.dataset.index ?? -1);
  /** A drag is not a click, and a side card comes to the front before it opens. */
  const onClickCapture = (e: React.MouseEvent) => {
    const index = indexOf(e);
    if (e.detail === 0 || index < 0) return; // keyboard: the focused card is already in front
    if (!dragged.current && index === mod(target.current, count)) return;
    e.preventDefault();
    e.stopPropagation();
    if (!dragged.current) show(index);
  };
  const onFocus = (e: React.FocusEvent) => {
    const index = indexOf(e);
    if (index >= 0 && (e.target as HTMLElement).matches(":focus-visible")) show(index);
  };
  const onKeyDown = (e: React.KeyboardEvent) => {
    const by = { ArrowLeft: -1, ArrowRight: 1 }[e.key];
    if (!by) return;
    e.preventDefault();
    const next = target.current + by;
    // From a card, focus moves along with the row; from a button it stays there.
    const card = indexOf(e) >= 0 && list.current?.querySelector<HTMLElement>(`[data-index="${mod(next, count)}"] a`);
    if (card) card.focus({ preventScroll: true });
    goTo(next);
  };

  const arrow = "flex h-11 w-11 items-center justify-center rounded-full bg-white text-ink shadow-[0_1px_2px_rgba(0,0,0,0.06)] transition-colors hover:bg-pebble focus-visible:!rounded-full";

  return (
    <div role="group" aria-roledescription="carousel" aria-label={label} onKeyDown={onKeyDown} className={className}>
      <motion.ul
        ref={list}
        onPointerDownCapture={() => {
          dragged.current = false;
        }}
        onPanStart={onPanStart}
        onPan={onPan}
        onPanEnd={onPanEnd}
        onClickCapture={onClickCapture}
        onFocus={onFocus}
        onDragStartCapture={(e) => e.preventDefault()}
        className="grid cursor-grab touch-pan-y select-none justify-center [--card:clamp(250px,70vw,340px)] lg:[--card:clamp(300px,23.5vw,400px)] [perspective:1500px] active:cursor-grabbing"
      >
        {items.map((item, i) => (
          <Slide key={item.id} index={i} count={count} position={position}>
            {item.content}
          </Slide>
        ))}
      </motion.ul>

      <div className="mt-9 flex items-center justify-center gap-3">
        <button type="button" aria-label="Previous project" onClick={() => goTo(target.current - 1)} className={arrow}>
          <ChevronLeft size={20} aria-hidden="true" />
        </button>
        <div className="flex">
          {items.map((item, i) => (
            <button
              key={item.id}
              type="button"
              aria-label={item.label}
              aria-current={active === i}
              onClick={() => show(i)}
              className="group/dot flex h-11 w-7 items-center justify-center"
            >
              <span
                className={cn(
                  "h-2 rounded-full transition-all duration-300",
                  active === i ? "w-5 bg-ink" : "w-2 bg-[#8e8e93] group-hover/dot:bg-ink",
                )}
              />
            </button>
          ))}
        </div>
        <button type="button" aria-label="Next project" onClick={() => goTo(target.current + 1)} className={arrow}>
          <ChevronRight size={20} aria-hidden="true" />
        </button>
      </div>
      <p aria-live="polite" className="sr-only">
        {items[active].label}, {active + 1} of {count}
      </p>
    </div>
  );
}
