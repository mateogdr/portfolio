"use client";

import { useMemo } from "react";
import { Spheres } from "@/components/three/Spheres";
import { introTheme, type ShapeId } from "@/lib/projectTheme";

const WIDE = { x: 0.72, y: 0.53, half: 0.24, tall: 0.36 };
const NARROW = { x: 0.5, y: 0.3, half: 0.42, tall: 0.2 };

/** The project's 3D form, behind the header of its page. */
export function ProjectForm({ shape, colors }: { shape: ShapeId; colors: [string, string, string] }) {
  const [a, b, c] = colors;
  const theme = useMemo(() => ({ shape, colors: [a, b, c] as [string, string, string] }), [shape, a, b, c]);
  return <Spheres theme={theme} wide={WIDE} narrow={NARROW} className="absolute inset-0" />;
}

/** For the 404 page. */
export function LostSpheres() {
  return <Spheres theme={introTheme} wide={WIDE} narrow={NARROW} className="absolute inset-0" />;
}
