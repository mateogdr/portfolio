import { bicimadForecast } from "@/lib/bicimad";

/*
 * The block of the hero: four layers of glass and dark metal, bottom to top the way data travels.
 * Units are arbitrary (the block is 3 wide); z is up. Everything goes into one vertex buffer
 * except the thin lid of the third layer, which is blended on top: a frame is two draw calls.
 */

/** Material of each vertex; the shader reads the same numbers. */
export const MAT = { metal: 0, steel: 1, slot: 2, seam: 3, lid: 4, slab: 5, cell: 6, frost: 7 } as const;

/** Floats per vertex: position 3, normal 3, layer, material, height inside its part (0 to 1). */
export const STRIDE = 9;

const TRAY = 0.2;
const GLASS = 0.3;
const PITCH = TRAY + GLASS + 0.035;
/** Height of each tray, and distance to the next layer when the block is closed. */
export const TRAYS = [TRAY + 0.1, TRAY, TRAY, 0.12];
const CLOSED = [TRAY + 0.1 + 0.15, PITCH, PITCH];
const OPENING = 1.0;
const TOP = 0.46;

const smooth = (x: number) => {
  const t = Math.min(1, Math.max(0, x));
  return t * t * (3 - 2 * t);
};

/** Height of every layer, and turn of the block, for p from 0 (closed) to 1 (open). The top leaves first. */
export function pose(p: number) {
  const gaps = [smooth((p - 0.16) / 0.84), smooth((p - 0.08) / 0.84), smooth(p / 0.84)];
  const z = [0];
  for (let i = 0; i < 3; i++) z.push(z[i] + CLOSED[i] + gaps[i] * OPENING);
  const middle = (z[3] + TOP) / 2;
  return { z: z.map((v) => v - middle), turn: ((38 + 14 * smooth(p)) * Math.PI) / 180 };
}

type Mesh = { vertices: number[]; triangles: number[][] };

interface Box {
  /** Half sizes, base height and height. */
  x: number;
  y: number;
  z: number;
  h: number;
  /** Radius of the vertical corners and of the machined edges. */
  corner: number;
  edge: number;
  at?: [number, number];
  layer: number;
  material: number;
  steps?: number;
  edgeSteps?: number;
}

/** A box with rounded corners and edges, with smooth normals. */
function box(mesh: Mesh, { x, y, z, h, corner, edge, at = [0, 0], layer, material, steps = 8, edgeSteps = 2 }: Box) {
  const outline: [number, number, number, number][] = [];
  for (const [sx, sy, start] of [
    [1, 1, 0],
    [-1, 1, 90],
    [-1, -1, 180],
    [1, -1, 270],
  ])
    for (let i = 0; i <= steps; i++) {
      const a = ((start + (90 * i) / steps) * Math.PI) / 180;
      outline.push([sx * (x - corner), sy * (y - corner), Math.cos(a), Math.sin(a)]);
    }
  const n = outline.length;
  const base = mesh.vertices.length / STRIDE;
  const put = (px: number, py: number, pz: number, nx: number, ny: number, nz: number) =>
    mesh.vertices.push(at[0] + px, at[1] + py, pz, nx, ny, nz, layer, material, (pz - z) / h);
  // Rings from the bottom edge to the top one.
  const rings: [number, number, number][] = []; // outward normal, vertical normal, height
  for (let i = 0; i <= edgeSteps; i++) {
    const t = (1 - i / edgeSteps) * (Math.PI / 2);
    rings.push([Math.cos(t), -Math.sin(t), z + edge - edge * Math.sin(t)]);
  }
  for (let i = 0; i <= edgeSteps; i++) {
    const t = (i / edgeSteps) * (Math.PI / 2);
    rings.push([Math.cos(t), Math.sin(t), z + h - edge + edge * Math.sin(t)]);
  }
  for (const [out, up, height] of rings)
    for (const [cx, cy, dx, dy] of outline) {
      const r = corner - edge + edge * out;
      put(cx + dx * r, cy + dy * r, height, dx * out, dy * out, up);
    }
  for (let r = 0; r < rings.length - 1; r++)
    for (let i = 0; i < n; i++) {
      const [a, b] = [base + r * n + i, base + r * n + ((i + 1) % n)];
      mesh.triangles.push([a, b, b + n], [a, b + n, a + n]);
    }
  // Caps share the vertices of the last rings, whose normals are already vertical.
  const last = base + (rings.length - 1) * n;
  for (let i = 1; i < n - 1; i++) mesh.triangles.push([last, last + i, last + i + 1], [base, base + i + 1, base + i]);
}

function pin(mesh: Mesh, at: [number, number], layer: number) {
  box(mesh, {
    x: 0.036,
    y: 0.036,
    z: -0.4,
    h: 0.41,
    corner: 0.036,
    edge: 0.008,
    at,
    layer,
    material: MAT.steel,
    steps: 4,
    edgeSteps: 1,
  });
}

/** A flat rounded mark laid on a surface: the slots and channels of the base, and the line of light. */
function plate(
  mesh: Mesh,
  {
    center,
    u,
    v,
    normal,
    w,
    h,
    layer,
    material,
  }: { center: number[]; u: number[]; v: number[]; normal: number[]; w: number; h: number; layer: number; material: number },
) {
  const base = mesh.vertices.length / STRIDE;
  const r = Math.min(w, h) * (material === MAT.seam ? 0.1 : 0.98);
  const points: number[][] = [];
  for (const [sx, sy, start] of [
    [1, 1, 0],
    [-1, 1, 90],
    [-1, -1, 180],
    [1, -1, 270],
  ])
    for (let i = 0; i <= 4; i++) {
      const a = ((start + (90 * i) / 4) * Math.PI) / 180;
      points.push([sx * (w - r) + r * Math.cos(a), sy * (h - r) + r * Math.sin(a)]);
    }
  for (const [a, b] of points)
    mesh.vertices.push(
      ...center.map((c, k) => c + u[k] * a + v[k] * b + normal[k] * 0.003),
      ...normal,
      layer,
      material,
      0.5 + (b / h) * 0.5,
    );
  for (let i = 1; i < points.length - 1; i++) mesh.triangles.push([base, base + i, base + i + 1]);
}

export function buildBlock() {
  const solid: Mesh = { vertices: [], triangles: [] };
  const lid: Mesh = { vertices: [], triangles: [] };
  const X = [1, 0, 0];
  const Z = [0, 0, 1];

  TRAYS.forEach((h, layer) => {
    box(solid, { x: 1.5, y: 1.5, z: 0, h, corner: 0.34, edge: 0.02, layer, material: MAT.metal, steps: 12, edgeSteps: 3 });
    // The line of light that runs through the four layers.
    plate(solid, {
      center: [0, -1.5, h / 2],
      u: X,
      v: Z,
      normal: [0, -1, 0],
      w: 0.024,
      h: h / 2 - 0.03,
      layer,
      material: MAT.seam,
    });
    if (layer) for (const x of [-1.3, 1.3]) for (const y of [-1.3, 1.3]) pin(solid, [x, y], layer);
  });

  // 1. Ingestion: input slots on both faces, and channels milled across the plate, under glass.
  for (let k = 0; k < 11; k++) {
    const u = -1.05 + k * 0.21;
    if (k !== 5)
      plate(solid, { center: [u, -1.5, 0.15], u: X, v: Z, normal: [0, -1, 0], w: 0.066, h: 0.04, layer: 0, material: MAT.slot });
    plate(solid, {
      center: [-1.5, u, 0.15],
      u: [0, -1, 0],
      v: Z,
      normal: [-1, 0, 0],
      w: 0.066,
      h: 0.04,
      layer: 0,
      material: MAT.slot,
    });
  }
  for (let k = 0; k < 9; k++)
    plate(solid, {
      center: [0, -1 + k * 0.25, TRAYS[0]],
      u: X,
      v: [0, 1, 0],
      normal: Z,
      w: 1.12,
      h: 0.048,
      layer: 0,
      material: MAT.slot,
    });
  box(solid, {
    x: 1.36,
    y: 1.36,
    z: TRAYS[0] + 0.012,
    h: 0.12,
    corner: 0.29,
    edge: 0.024,
    layer: 0,
    material: MAT.slab,
    steps: 10,
  });

  // 2. Storage: a grid of glass cells.
  for (let a = 0; a < 5; a++)
    for (let b = 0; b < 5; b++)
      box(solid, {
        x: 0.236,
        y: 0.236,
        z: TRAY + 0.004,
        h: GLASS - 0.03,
        corner: 0.05,
        edge: 0.022,
        at: [-1.08 + a * 0.54, -1.08 + b * 0.54],
        layer: 1,
        material: (a + b) % 2 ? MAT.cell : MAT.frost,
        steps: 3,
      });

  // 3. Model: metal columns under a glass lid. Their heights are 144 real forecast values.
  const values = bicimadForecast.slice(0, 144);
  const [low, high] = [Math.min(...bicimadForecast), Math.max(...bicimadForecast)];
  values.forEach((v, i) =>
    box(solid, {
      x: 0.066,
      y: 0.066,
      z: TRAY,
      h: 0.03 + (0.21 * (v - low)) / (high - low),
      corner: 0.018,
      edge: 0.012,
      at: [-1.1 + Math.floor(i / 12) * 0.2, -1.1 + (i % 12) * 0.2],
      layer: 2,
      material: MAT.steel,
      steps: 1,
      edgeSteps: 1,
    }),
  );
  box(lid, {
    x: 1.38,
    y: 1.38,
    z: TRAY + GLASS - 0.05,
    h: 0.045,
    corner: 0.3,
    edge: 0.014,
    layer: 2,
    material: MAT.lid,
    steps: 10,
  });

  // 4. Product: one clean slab.
  box(solid, {
    x: 1.42,
    y: 1.42,
    z: 0.125,
    h: GLASS + 0.04,
    corner: 0.31,
    edge: 0.035,
    layer: 3,
    material: MAT.slab,
    steps: 12,
    edgeSteps: 3,
  });

  return [solid, lid].map((m) => ({ vertices: new Float32Array(m.vertices), indices: new Uint16Array(m.triangles.flat()) }));
}
