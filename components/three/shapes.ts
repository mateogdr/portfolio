import { bicimadDailyTrips as trips } from "@/lib/bicimad";
import type { ShapeId } from "@/lib/projectTheme";

/** One sphere per day of data. */
export const COUNT = trips.length;
const GOLDEN = Math.PI * (3 - Math.sqrt(5));
const TAU = Math.PI * 2;
const MIN = Math.min(...trips);
const MAX = Math.max(...trips);
const level = (i: number) => (trips[i] - MIN) / (MAX - MIN);

export interface Shape {
  /** x, y, z of every sphere. */
  pos: Float32Array;
  size: Float32Array;
  /** Place in the project's gradient, 0 to 1. Above 1 means white. */
  tone: Float32Array;
  /** Half width it needs, to scale it to the space available. */
  extent: number;
  /** Resting rotation. */
  rot: [x: number, y: number];
  /** Radians per second while idle. */
  spin: number;
  /** Changes targets over time. `t` in seconds. */
  tick?: (t: number, pos: Float32Array, size: Float32Array) => void;
}

const blank = (): Pick<Shape, "pos" | "size" | "tone"> => ({
  pos: new Float32Array(COUNT * 3),
  size: new Float32Array(COUNT),
  tone: new Float32Array(COUNT),
});

/** Evenly spread point `k` of `n` on a unit sphere, from bottom to top. */
function onSphere(k: number, n: number): [number, number, number] {
  const y = -1 + (2 * (k + 0.5)) / n;
  const r = Math.sqrt(1 - y * y);
  return [Math.cos(k * GOLDEN) * r, y, Math.sin(k * GOLDEN) * r];
}

/** Every day in order, wound from the bottom up. Bigger spheres are busier days. */
function days(): Shape {
  const s = blank();
  for (let i = 0; i < COUNT; i++) {
    const [x, y, z] = onSphere(i, COUNT);
    s.pos.set([x * 1.72, y * 1.72, z * 1.72], i * 3);
    s.size[i] = 0.034 + level(i) * 0.115;
    s.tone[i] = 0.5 + y * 0.42 + x * 0.12;
  }
  const base = s.pos.slice();
  return {
    ...s,
    extent: 1.95,
    rot: [0.16, 0],
    spin: 0.12,
    tick(t, pos) {
      for (let i = 0; i < COUNT; i++) {
        const k = i * 3;
        const f = 1 + 0.035 * Math.sin(t * 0.9 + base[k + 1] * 2.4 + base[k] * 1.6);
        pos[k] = base[k] * f;
        pos[k + 1] = base[k + 1] * f;
        pos[k + 2] = base[k + 2] * f;
      }
    },
  };
}

/** An assistant in the middle and the nine tools of the server around it. */
function network(): Shape {
  const s = blank();
  const TOOLS = 9;
  const SAT = 46;
  const LINK = 36;
  const core = COUNT - TOOLS * (SAT + LINK);
  let i = 0;
  for (let k = 0; k < core; k++, i++) {
    const [x, y, z] = onSphere(k, core);
    s.pos.set([x * 0.66, y * 0.66, z * 0.66], i * 3);
    s.size[i] = 0.075;
    s.tone[i] = 0.2 + y * 0.2;
  }
  const links = i;
  for (let n = 0; n < TOOLS; n++) {
    const d = onSphere(n, TOOLS);
    for (let k = 0; k < LINK; k++, i++) {
      const r = 0.78 + (k / LINK) * 0.86;
      s.pos.set([d[0] * r * 1.08, d[1] * r, d[2] * r * 1.08], i * 3);
      s.size[i] = 0.014;
      s.tone[i] = 0.75;
    }
  }
  const sats = i;
  for (let n = 0; n < TOOLS; n++) {
    const d = onSphere(n, TOOLS);
    for (let k = 0; k < SAT; k++, i++) {
      const [x, y, z] = onSphere(k, SAT);
      s.pos.set([d[0] * 1.98 + x * 0.27, d[1] * 1.84 + y * 0.27, d[2] * 1.98 + z * 0.27], i * 3);
      s.size[i] = 0.062;
      s.tone[i] = 0.62 + y * 0.3;
    }
  }
  return {
    ...s,
    extent: 2.3,
    rot: [0.2, 0],
    spin: 0.16,
    // A question leaves the centre, reaches one tool and comes back.
    tick(t, _pos, size) {
      const turn = t / 1.9;
      const active = (Math.floor(turn) * 4) % TOOLS;
      const p = turn % 1;
      const head = p < 0.5 ? p * 2 : 2 - p * 2;
      for (let n = 0; n < TOOLS; n++) {
        const on = n === active;
        for (let k = 0; k < LINK; k++) {
          const near = on ? Math.max(0, 1 - Math.abs(k / LINK - head) * 5) : 0;
          size[links + n * LINK + k] = 0.014 + near * 0.05;
        }
        const swell = on ? Math.sin(Math.min(1, Math.max(0, (p - 0.3) / 0.5)) * Math.PI) : 0;
        for (let k = 0; k < SAT; k++) size[sats + n * SAT + k] = 0.062 + swell * 0.034;
      }
    },
  };
}

/**
 * The real series as a ribbon: weeks along it, weekdays across it. Height is the
 * 7-day average (the trend) and the size of each sphere, that day's trips.
 */
function ribbon(): Shape {
  const s = blank();
  const weeks = Math.ceil(COUNT / 7);
  for (let i = 0; i < COUNT; i++) {
    const from = Math.max(0, i - 6);
    let avg = 0;
    for (let j = from; j <= i; j++) avg += level(j) / (i - from + 1);
    s.pos.set([(i / 7 / (weeks - 1) - 0.5) * 5.3, -1.5 + avg * 3.9, ((i % 7) - 3) * 0.17], i * 3);
    s.size[i] = 0.028 + level(i) * 0.062;
    s.tone[i] = Math.min(1, avg * 1.45 - 0.12);
  }
  return { ...s, extent: 2.75, rot: [0.3, -0.42], spin: 0 };
}

/** A person doing shoulder abductions, the exercise the project counts. */
function figure(): Shape {
  const s = blank();
  const arm: { i: number; side: number; x: number; y: number }[] = [];
  let i = 0;
  const put = (x: number, y: number, z: number, size = 0.066) => {
    if (i >= COUNT) return;
    s.pos.set([x, y, z], i * 3);
    s.size[i] = size;
    s.tone[i] = 0.42 + y * 0.28;
    i++;
  };
  /** Points around a tapered limb between two points of the body plane. */
  const limb = (n: number, a: [number, number], b: [number, number], ra: number, rb: number, zf = 1, side = 0) => {
    const len = Math.hypot(b[0] - a[0], b[1] - a[1]);
    const nx = -(b[1] - a[1]) / len;
    const ny = (b[0] - a[0]) / len;
    for (let k = 0; k < n; k++) {
      const u = (k + 0.5) / n;
      const taper = Math.min(1, Math.sqrt(Math.max(0, Math.min(u, 1 - u) * 9)));
      const r = (ra + (rb - ra) * u) * (0.55 + 0.45 * taper);
      const c = Math.cos(k * GOLDEN) * r;
      const x = a[0] + (b[0] - a[0]) * u + nx * c;
      const y = a[1] + (b[1] - a[1]) * u + ny * c;
      if (side) arm.push({ i, side, x, y });
      put(x, y, Math.sin(k * GOLDEN) * r * zf);
    }
  };
  for (let k = 0; k < 96; k++) {
    const [x, y, z] = onSphere(k, 96);
    put(x * 0.27, 1.55 + y * 0.31, z * 0.27);
  }
  limb(270, [0, 1.12], [0, -0.22], 0.47, 0.31, 0.6);
  for (const d of [-1, 1]) {
    limb(98, [d * 0.19, -0.2], [d * 0.27, -1.05], 0.185, 0.135);
    limb(82, [d * 0.27, -1.05], [d * 0.3, -1.86], 0.135, 0.09);
    // Arms are laid out horizontally and turned around the shoulder in `tick`.
    limb(66, [d * 0.5, 0.95], [d * 1.02, 0.95], 0.13, 0.1, 1, d);
  }
  const rest = Math.floor((COUNT - i) / 2);
  limb(rest, [-1.02, 0.95], [-1.56, 0.95], 0.1, 0.075, 1, -1);
  limb(COUNT - i, [1.02, 0.95], [1.56, 0.95], 0.1, 0.075, 1, 1);

  const pose = (t: number, pos: Float32Array) => {
    // From hanging (78° down) to just above horizontal.
    const down = 1.36 - (0.5 - 0.5 * Math.cos((t * TAU) / 2.6)) * 1.62;
    for (const p of arm) {
      const dx = p.x - p.side * 0.47;
      const dy = p.y - 0.95;
      const a = -p.side * down;
      pos[p.i * 3] = p.side * 0.47 + dx * Math.cos(a) - dy * Math.sin(a);
      pos[p.i * 3 + 1] = 0.95 + dx * Math.sin(a) + dy * Math.cos(a);
    }
  };
  pose(0.75, s.pos);
  return { ...s, extent: 1.7, rot: [0.05, -0.35], spin: 0, tick: (t, pos) => pose(t, pos) };
}

/** A tennis ball: one line of spheres follows the seam. */
function ball(): Shape {
  const s = blank();
  const SEAM = 190;
  const seam: [number, number, number][] = [];
  for (let k = 0; k < SEAM; k++) {
    const a = (k / SEAM) * TAU;
    seam.push([
      0.75 * Math.cos(a) + 0.25 * Math.cos(3 * a),
      0.75 * Math.sin(a) - 0.25 * Math.sin(3 * a),
      0.866 * Math.sin(2 * a),
    ]);
  }
  // Fill the rest of the surface, leaving a clear band next to the seam.
  const need = COUNT - SEAM;
  let field: [number, number, number][] = [];
  for (let n = need; field.length < need; n += 8) {
    field = [];
    for (let k = 0; k < n; k++) {
      const p = onSphere(k, n);
      if (seam.every((q) => (p[0] - q[0]) ** 2 + (p[1] - q[1]) ** 2 + (p[2] - q[2]) ** 2 > 0.016)) field.push(p);
    }
  }
  for (let i = 0; i < COUNT; i++) {
    const isSeam = i < SEAM;
    const [x, y, z] = isSeam ? seam[i] : field[i - SEAM];
    const R = isSeam ? 1.62 : 1.6;
    s.pos.set([x * R, y * R, z * R], i * 3);
    s.size[i] = isSeam ? 0.05 : 0.098;
    s.tone[i] = isSeam ? 2 : 0.5 + y * 0.45;
  }
  const base = s.pos.slice();
  return {
    ...s,
    extent: 1.8,
    rot: [0.35, 0.5],
    spin: 0.45,
    tick(t, pos) {
      const lift = Math.abs(Math.sin(t * 1.9)) * 0.34 - 0.12;
      for (let i = 0; i < COUNT; i++) pos[i * 3 + 1] = base[i * 3 + 1] + lift;
    },
  };
}

const builders: Record<ShapeId, () => Shape> = { days, network, ribbon, figure, ball };
const cache = new Map<ShapeId, Shape>();

export function getShape(id: ShapeId): Shape {
  let shape = cache.get(id);
  if (!shape) cache.set(id, (shape = builders[id]()));
  return shape;
}
