"use client";

import { useRef } from "react";
import Image from "next/image";

/** The CV as a sheet of paper lying in perspective. It lifts and faces the pointer. */
export function CVSheet({ onOpen }: { onOpen: () => void }) {
  const sheet = useRef<HTMLSpanElement>(null);
  const set = (x: number, y: number, z: number) => {
    const s = sheet.current?.style;
    s?.setProperty("--rx", `${x}deg`);
    s?.setProperty("--ry", `${y}deg`);
    s?.setProperty("--rz", `${z}deg`);
  };
  const rest = () => set(18, -22, 6);

  return (
    <button
      type="button"
      onClick={onOpen}
      aria-label="Preview CV"
      className="group relative ml-3 block w-full max-w-[220px] sm:ml-0 rounded-xl [perspective:1000px]"
      onPointerMove={(e) => {
        if (e.pointerType !== "mouse") return;
        const r = e.currentTarget.getBoundingClientRect();
        set(-((e.clientY - r.top) / r.height - 0.5) * 16, ((e.clientX - r.left) / r.width - 0.5) * 22, 0);
      }}
      onPointerLeave={rest}
    >
      <span
        ref={sheet}
        className="relative block aspect-[1/1.414] transition-transform duration-500 ease-out [transform-style:preserve-3d] [transform:rotateX(var(--rx,18deg))_rotateY(var(--ry,-22deg))_rotateZ(var(--rz,6deg))]"
      >
        <span className="absolute inset-3 rounded-lg bg-ink/25 blur-2xl transition-all duration-500 [transform:translateZ(-60px)_translateY(34px)] group-hover:[transform:translateZ(-90px)_translateY(52px)]" />
        <span className="absolute inset-0 rounded-lg bg-white shadow-[0_1px_2px_rgba(0,0,0,.06),0_8px_20px_-6px_rgba(0,0,0,.14)] [transform:translateZ(-14px)_translate(5px,6px)]" />
        <span className="absolute inset-0 overflow-hidden rounded-lg bg-white shadow-[0_1px_2px_rgba(0,0,0,.06),0_8px_20px_-6px_rgba(0,0,0,.14)] transition-transform duration-500 group-hover:[transform:translateZ(36px)]">
          <Image src="/cv-preview.webp" alt="" fill sizes="220px" className="object-cover object-top" />
          <span className="absolute inset-0 bg-gradient-to-br from-white/50 via-transparent to-ink/5" />
        </span>
      </span>
    </button>
  );
}
