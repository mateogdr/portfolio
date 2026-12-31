import { bicimadDailyTrips as trips, bicimadStart } from "@/lib/bicimad";
import type { ShapeId } from "@/lib/projectTheme";

/*
 * The forms of the 3D element. There are always the same COUNT pieces: rounded blocks whose
 * size and corner radius can change, so one piece can be a cube, a ball, a limb or a card.
 * No dependency on three here: labels are placed with this data even without WebGL.
 */
export const COUNT = 216;
const GOLDEN = Math.PI * (3 - Math.sqrt(5));
const TAU = Math.PI * 2;

type V3 = [number, number, number];
type Q = [number, number, number, number];

/** Colours outside the project's gradient. */
export const WHITE = 2;
export const PALE = 3;
export const BALL = 4;

/** Text that names a part of the form, in HTML over the canvas. */
export interface Label {
  text: string;
  sub?: string;
  at: V3;
  align?: "left" | "center" | "right";
  /** Whether the text sits on the point, above it or below it. */
  side?: "above" | "below";
  /** `chip` has a white background, for names that sit on top of the form. */
  kind?: "name" | "axis" | "value" | "chip";
}

export interface Pieces {
  pos: Float32Array;
  /** Half width, height and depth, and corner radius. */
  box: Float32Array;
  quat: Float32Array;
}

export interface Shape extends Pieces {
  /** Place in the project's gradient, 0 to 1, or one of the fixed colours above. */
  tone: Float32Array;
  /** Height of the floor that receives the shadow. */
  floor: number;
  labels: Label[];
  title?: string;
  /** Pieces give way to the pointer. Only where nothing has to be read. */
  loose?: boolean;
  /** Moves the pieces over time. `t` in seconds since the form was chosen. */
  tick?: (t: number, out: Pieces) => void;
  /** Named states the form goes through, and which one is on. */
  phases?: string[];
  phase?: (t: number) => number;
}

/* ── Small maths ── */

const axis = (x: number, y: number, z: number, a: number): Q => {
  const s = Math.sin(a / 2);
  return [x * s, y * s, z * s, Math.cos(a / 2)];
};
const rotX = (a: number) => axis(1, 0, 0, a);
const rotY = (a: number) => axis(0, 1, 0, a);
const rotZ = (a: number) => axis(0, 0, 1, a);
const mul = (a: Q, b: Q): Q => [
  a[3] * b[0] + a[0] * b[3] + a[1] * b[2] - a[2] * b[1],
  a[3] * b[1] - a[0] * b[2] + a[1] * b[3] + a[2] * b[0],
  a[3] * b[2] + a[0] * b[1] - a[1] * b[0] + a[2] * b[3],
  a[3] * b[3] - a[0] * b[0] - a[1] * b[1] - a[2] * b[2],
];
const turn = (q: Q, [x, y, z]: V3): V3 => {
  const tx = 2 * (q[1] * z - q[2] * y);
  const ty = 2 * (q[2] * x - q[0] * z);
  const tz = 2 * (q[0] * y - q[1] * x);
  return [x + q[3] * tx + q[1] * tz - q[2] * ty, y + q[3] * ty + q[2] * tx - q[0] * tz, z + q[3] * tz + q[0] * ty - q[1] * tx];
};
const add = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
const sub = (a: V3, b: V3): V3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const scale = (a: V3, k: number): V3 => [a[0] * k, a[1] * k, a[2] * k];
const len = (a: V3) => Math.hypot(a[0], a[1], a[2]);
const mix = (a: number, b: number, k: number) => a + (b - a) * k;
const smooth = (x: number) => {
  const k = Math.min(1, Math.max(0, x));
  return k * k * (3 - 2 * k);
};
/** Rotation that takes the vertical axis to `d`. */
const alongY = (d: V3): Q => {
  const l = len(d) || 1;
  const [x, y, z] = scale(d, 1 / l);
  if (y < -0.9999) return [1, 0, 0, 0];
  const q: Q = [z, 0, -x, 1 + y];
  const n = Math.hypot(...q);
  return q.map((v) => v / n) as Q;
};
/** Repeatable noise, 0 to 1. */
const noise = (i: number, k: number) => {
  const v = Math.sin(i * 127.1 + k * 311.7) * 43758.5453;
  return v - Math.floor(v);
};

/** Places pieces one after another; `rot` and `off` move everything placed afterwards. */
class Builder {
  pos = new Float32Array(COUNT * 3);
  box = new Float32Array(COUNT * 4);
  quat = new Float32Array(COUNT * 4);
  tone = new Float32Array(COUNT);
  i = 0;
  rot: Q = [0, 0, 0, 1];
  off: V3 = [0, 0, 0];

  put(p: V3, half: V3, radius: number, tone: number, q: Q = [0, 0, 0, 1]) {
    const i = this.i++;
    if (i >= COUNT) throw new Error("Too many pieces in a form");
    this.move(this, i, p, q);
    this.box.set([...half, Math.min(radius, ...half)], i * 4);
    this.tone[i] = tone;
    return i;
  }
  move(out: Pieces, i: number, p: V3, q: Q = [0, 0, 0, 1]) {
    out.pos.set(add(turn(this.rot, p), this.off), i * 3);
    out.quat.set(mul(this.rot, q), i * 4);
  }
  ball(p: V3, r: number, tone: number) {
    return this.put(p, [r, r, r], r, tone);
  }
  /** A capsule between two points. */
  rod(a: V3, b: V3, r: number, tone: number) {
    const d = sub(b, a);
    return this.put(scale(add(a, b), 0.5), [r, len(d) / 2 + r, r], r, tone, alongY(d));
  }
  moveRod(out: Pieces, i: number, a: V3, b: V3) {
    this.move(out, i, scale(add(a, b), 0.5), alongY(sub(b, a)));
  }
  world(p: V3): V3 {
    return add(turn(this.rot, p), this.off);
  }
  /** Pieces the form doesn't need shrink away inside it. */
  done(rest: Omit<Shape, keyof Pieces | "tone">): Shape {
    const used = this.i;
    for (let i = used; i < COUNT; i++) {
      const j = (i * 7) % used;
      this.pos.set(this.pos.subarray(j * 3, j * 3 + 3), i * 3);
      this.quat.set([0, 0, 0, 1], i * 4);
      this.tone[i] = this.tone[j];
    }
    return { pos: this.pos, box: this.box, quat: this.quat, tone: this.tone, ...rest };
  }
}

/* ── Hero: loose data that settles into an ordered block ── */
function order(): Shape {
  const b = new Builder();
  const N = 6;
  const LAYERS = 4;
  const PITCH = 0.385;
  b.rot = mul(rotX(0.2), rotY(-0.62));
  b.off = [0, -1.18, 0];
  // In the top layer some places are taken by pieces that keep coming down from the cloud.
  const falling: { i: number; to: V3 }[] = [];
  for (let y = 0; y < LAYERS; y++)
    for (let x = 0; x < N; x++)
      for (let z = 0; z < N; z++) {
        const p: V3 = [(x - (N - 1) / 2) * PITCH, (y - (LAYERS - 1) / 2) * PITCH, (z - (N - 1) / 2) * PITCH];
        const i = b.put(p, [0.165, 0.165, 0.165], 0.045, 0.06 + (y / (LAYERS - 1)) * 0.46 + (x / N) * 0.08);
        if (y === LAYERS - 1 && (x * 5 + z * 7) % 3 === 0) falling.push({ i, to: b.world(p) });
      }
  const settled = b.rot;
  const loose = b.i;
  b.rot = [0, 0, 0, 1];
  b.off = [0, 0, 0];
  for (let i = loose; i < COUNT; i++) {
    const k = (i - loose) / (COUNT - loose);
    // Wider and more spread the higher they are.
    const reach = 0.75 + k * 1.25;
    const a = i * GOLDEN;
    const r = Math.sqrt(noise(i, 1)) * reach;
    const h = 0.055 + noise(i, 2) * 0.1;
    const kind = noise(i, 3);
    const half: V3 = kind < 0.4 ? [h, h, h] : kind < 0.75 ? [h, h * 0.55, h * 0.8] : [h * 0.5, h * 1.5, h * 0.5];
    b.put(
      [Math.cos(a) * r, 0.12 + k * 2.15 + (noise(i, 4) - 0.5) * 0.2, Math.sin(a) * r * 0.6],
      half,
      kind < 0.4 ? h : 0.035,
      noise(i, 5),
      mul(rotX(noise(i, 6) * TAU), rotY(noise(i, 7) * TAU)),
    );
  }
  const base = b.pos.slice();
  const quat = b.quat.slice();
  return b.done({
    floor: -2.12,
    loose: true,
    labels: [
      { text: "Loose data", at: [0, 2.62, 0] },
      { text: "Structured data", at: [1.5, -1.9, 0.6], align: "left" },
    ],
    tick(t, out) {
      for (let i = loose; i < COUNT; i++) {
        out.pos[i * 3 + 1] = base[i * 3 + 1] + Math.sin(t * 0.7 + i) * 0.055;
        const q = mul(rotY(Math.sin(t * 0.35 + i * 2) * 0.5), quat.slice(i * 4, i * 4 + 4) as unknown as Q);
        out.quat.set(q, i * 4);
      }
      falling.forEach(({ i, to }, n) => {
        // In place first; then it fades out of the block and a new one comes down.
        const u = (t / 11 + 1 - n / falling.length) % 1;
        const down = smooth((u - 0.3) / 0.3);
        const size = 0.165 * (u < 0.1 ? 1 - smooth(u / 0.06) : smooth((u - 0.12) / 0.12));
        const angle = n * GOLDEN;
        const from: V3 = [Math.cos(angle) * 1.1, 1.5 + noise(n, 8) * 0.7, Math.sin(angle) * 0.6];
        const inBlock = u < 0.1;
        const k = inBlock ? 1 : down;
        out.pos.set([mix(from[0], to[0], k), mix(from[1], to[1], k * k), mix(from[2], to[2], k)], i * 3);
        out.box.set([size, size, size, Math.min(size, mix(size, 0.045, k))], i * 4);
        out.quat.set(mul(settled, mul(rotX((1 - k) * 2.2), rotY((1 - k) * 2.8))), i * 4);
      });
    },
  });
}

/* ── Moodle MCP: the server and its nine tools ── */
const TOOLS = [
  "Courses",
  "Course contents",
  "Assignments",
  "Assignment status",
  "Upcoming deadlines",
  "Grades",
  "Announcements",
  "Wikis",
  "File downloads",
];

/** A small sign for each tool, in bars: x, y, half width, half height, angle, and 1 if it is text. */
const SIGNS: number[][][] = [
  // Books
  [
    [0, -0.11, 0.15, 0.036],
    [0.02, 0, 0.15, 0.036],
    [0, 0.11, 0.15, 0.036],
  ],
  // List
  [
    [-0.12, -0.1, 0.025, 0.025],
    [0.045, -0.1, 0.105, 0.022],
    [-0.12, 0, 0.025, 0.025],
    [0.045, 0, 0.105, 0.022],
    [-0.12, 0.1, 0.025, 0.025],
    [0.045, 0.1, 0.105, 0.022],
  ],
  // Sheet
  [
    [0, 0, 0.125, 0.165],
    [0, 0.06, 0.07, 0.014, 0, 1],
    [0, 0, 0.07, 0.014, 0, 1],
  ],
  // Tick
  [
    [-0.075, -0.035, 0.075, 0.026, -0.8],
    [0.055, 0.01, 0.13, 0.026, 0.8],
  ],
  // Calendar
  [
    [0, 0.125, 0.15, 0.03],
    [-0.1, 0.03, 0.03, 0.03],
    [0, 0.03, 0.03, 0.03],
    [0.1, 0.03, 0.03, 0.03],
    [-0.1, -0.075, 0.03, 0.03],
    [0, -0.075, 0.03, 0.03],
    [0.1, -0.075, 0.03, 0.03],
  ],
  // Bars
  [
    [-0.105, -0.09, 0.034, 0.06],
    [0, -0.05, 0.034, 0.1],
    [0.105, 0, 0.034, 0.15],
  ],
  // Speech
  [
    [0, 0.03, 0.155, 0.095],
    [-0.07, -0.105, 0.05, 0.026, 0.8],
  ],
  // Linked pages
  [
    [0, 0.1, 0.045, 0.045],
    [-0.11, -0.08, 0.045, 0.045],
    [0.11, -0.08, 0.045, 0.045],
    [-0.055, 0.01, 0.018, 0.09, -0.55],
    [0.055, 0.01, 0.018, 0.09, 0.55],
  ],
  // Download
  [
    [0, 0.055, 0.026, 0.1],
    [-0.045, -0.035, 0.075, 0.026, -0.8],
    [0.045, -0.035, 0.075, 0.026, 0.8],
    [0, -0.145, 0.13, 0.022],
  ],
];

function tools(): Shape {
  const b = new Builder();
  const CENTRE: V3 = [0, 0.22, 0];
  const labels: Label[] = [{ text: "MCP server", at: [CENTRE[0], CENTRE[1] - 0.72, 0.6], kind: "chip" }];
  const core: { i: number; p: V3 }[] = [];
  for (let k = 0; k < 27; k++) {
    const p: V3 = [((k % 3) - 1) * 0.27, ((Math.floor(k / 3) % 3) - 1) * 0.27, (Math.floor(k / 9) - 1) * 0.27];
    core.push({ i: b.put(add(CENTRE, p), [0.122, 0.122, 0.122], 0.035, 0.1 + (p[1] + 0.27) * 0.5), p });
  }
  const nodes = TOOLS.map((_, n): V3 => {
    const a = Math.PI / 2 - (n * TAU) / TOOLS.length;
    return [Math.cos(a) * 2.02, CENTRE[1] + 0.1 + Math.sin(a) * 1.78, 0];
  });
  const back = (p: V3): V3 => [p[0], p[1], p[2] - 0.12];
  nodes.forEach((p) => {
    b.rod(back(add(CENTRE, scale(sub(p, CENTRE), 0.3))), back(add(CENTRE, scale(sub(p, CENTRE), 0.92))), 0.016, 0.5);
  });
  const pulse = b.ball(CENTRE, 0.055, 0.05);

  nodes.forEach((p, n) => {
    b.put(p, [0.27, 0.27, 0.06], 0.06, 0.42 + (n % 2) * 0.1);
    // Text on a white plate takes the colour of the tile and sits above it.
    for (const [x, y, w, h, a = 0, ink = 0] of SIGNS[n])
      b.put(add(p, [x, y, ink ? 0.095 : 0.075]), [w, h, 0.02], 0.02, ink ? 0.3 : WHITE, rotZ(a));
    // Names go on the outer side, away from the line that joins each tool to the server.
    const above = p[1] > CENTRE[1];
    labels.push({ text: TOOLS[n], at: add(p, [0, above ? 0.33 : -0.33, 0]), side: above ? "above" : "below" });
  });

  return b.done({
    // Everything hangs in the air: no floor in sight.
    floor: -9,
    labels,
    tick(t, out) {
      const spin = rotY(t * 0.35);
      const tilt = mul(rotX(0.35), spin);
      for (const { i, p } of core) {
        out.pos.set(add(CENTRE, turn(tilt, p)), i * 3);
        out.quat.set(tilt, i * 4);
      }
      // A request goes out to one tool and its answer comes back.
      const u = (t / 2.4) % 1;
      const to = nodes[(Math.floor(t / 2.4) * 4) % nodes.length];
      const k = 0.24 + 0.66 * smooth(u < 0.5 ? u * 2 : 2 - u * 2);
      out.pos.set(back(add(CENTRE, scale(sub(to, CENTRE), k))), pulse * 3);
    },
  });
}

/* ── BiciMAD: average trips per day in each month, in blocks of 10,000 ── */
export interface Month {
  name: string;
  /** Average trips per day. */
  trips: number;
}
export const months: Month[] = (() => {
  const groups = new Map<string, number[]>();
  const start = new Date(`${bicimadStart}T00:00:00Z`);
  trips.forEach((v, i) => {
    const d = new Date(start);
    d.setUTCDate(d.getUTCDate() + i);
    const name = d.toLocaleDateString("en-GB", { month: "short", year: "numeric", timeZone: "UTC" }).replace("Sept", "Sep");
    if (!groups.has(name)) groups.set(name, []);
    groups.get(name)!.push(v);
  });
  return [...groups].map(([name, v]) => ({ name, trips: v.reduce((a, c) => a + c, 0) / v.length }));
})();
const fmt = new Intl.NumberFormat("en-US");
export const monthLabel = (m: Month) => `${fmt.format(Math.round(m.trips))} trips a day`;

const CHART = { left: -1.93, pitch: 0.129, base: -1.72, unit: 0.47 };
const chartRot = rotY(-0.16);
export const monthAt = (k: number, trips: number): V3 =>
  turn(chartRot, [CHART.left + (k + 0.5) * CHART.pitch, CHART.base + (trips / 10000) * CHART.unit, 0.07]);

function chart(): Shape {
  const b = new Builder();
  const { left, pitch, base, unit } = CHART;
  const right = left + months.length * pitch;
  b.rot = chartRot;
  const labels: Label[] = [];
  for (let k = 0; k <= 60; k += 20) {
    const y = base + (k / 10) * unit;
    b.rod([left - 0.06, y - 0.004, -0.09], [right + 0.06, y - 0.004, -0.09], 0.006, PALE);
    labels.push({ text: k ? `${k}k` : "0", at: b.world([left - 0.14, y, -0.09]), align: "right", kind: "axis" });
  }
  months.forEach((m, k) => {
    for (let level = 0; level * 10000 < m.trips; level++) {
      const h = (Math.min(1, m.trips / 10000 - level) * unit) / 2 - 0.008;
      b.put(
        [left + (k + 0.5) * pitch, base + level * unit + h + 0.008, 0],
        [pitch * 0.4, Math.max(h, 0.008), 0.075],
        0.028,
        0.05 + level * 0.115,
      );
    }
    if (k === 0 || k === months.length - 1 || m.name.startsWith("Jan"))
      labels.push({
        text: m.name,
        at: b.world([left + (k + 0.5) * pitch, base - 0.24, 0.07]),
        kind: "axis",
        align: k ? "center" : "left",
      });
  });
  // The best month of every year, with its value.
  for (const year of new Set(months.map((m) => m.name.slice(-4)))) {
    const best = months.reduce((a, m, k) => (m.name.endsWith(year) && (a < 0 || m.trips > months[a].trips) ? k : a), -1);
    const last = best === months.length - 1;
    labels.push({
      text: fmt.format(Math.round(months[best].trips)),
      sub: months[best].name,
      at: b.world([left + (best + (last ? 1 : 0.5)) * pitch, base + (months[best].trips / 10000) * unit + 0.07, 0.07]),
      align: last ? "right" : "center",
      side: "above",
      kind: "value",
    });
  }
  return b.done({ floor: base - 0.01, labels, title: "Average BiciMAD trips per day, by month" });
}

/* ── EURIChallenge: a person doing the two exercises it counts ── */
const REP = 2.9;
const HALF = REP * 2 + 0.8;
function figure(): Shape {
  const b = new Builder();
  const GROUND = -1.92;
  // The mat stays still; the person is drawn again at every moment.
  for (let x = 0; x < 8; x++)
    for (let z = 0; z < 5; z++)
      b.put([(x - 3.5) * 0.35, GROUND - 0.03, (z - 2) * 0.35 + 0.05], [0.165, 0.028, 0.165], 0.025, PALE);

  const SHIN = 0.8;
  const THIGH = 0.8;
  const ANKLE = GROUND + 0.13;
  const HIP = ANKLE + SHIN + THIGH - 0.02;

  // Every part is created once and then only moved.
  const part = {
    chest: b.put([0, 0, 0], [0.36, 0.29, 0.18], 0.17, 0.42),
    waist: b.put([0, 0, 0], [0.265, 0.24, 0.15], 0.14, 0.34),
    pelvis: b.put([0, 0, 0], [0.29, 0.16, 0.17], 0.15, 0.22),
    neck: b.put([0, 0, 0], [0.075, 0.13, 0.075], 0.075, 0.62),
    head: b.put([0, 0, 0], [0.2, 0.245, 0.215], 0.2, 0.72),
    sides: [-1, 1].map((side) => ({
      side,
      upper: b.put([0, 0, 0], [0.098, 0.27 + 0.05, 0.098], 0.098, 0.5),
      fore: b.put([0, 0, 0], [0.078, 0.245 + 0.04, 0.078], 0.078, 0.62),
      hand: b.put([0, 0, 0], [0.075, 0.1, 0.05], 0.05, 0.78),
      thigh: b.put([0, 0, 0], [0.142, THIGH / 2 + 0.06, 0.142], 0.142, 0.24),
      shin: b.put([0, 0, 0], [0.1, SHIN / 2 + 0.05, 0.1], 0.1, 0.14),
      foot: b.put([0, 0, 0], [0.1, 0.07, 0.22], 0.065, 0.04),
      // Joints: what the pose model tracks.
      joints: [0.135, 0.105, 0.085, 0.12, 0.1].map((r) => b.ball([0, 0, 0], r, WHITE)),
    })),
  };

  const pose = (t: number, out: Pieces) => {
    const inCycle = t % (HALF * 2);
    const squatting = inCycle >= HALF;
    const u = inCycle % HALF;
    const amount = u < REP * 2 ? 0.5 - 0.5 * Math.cos((u / REP) * TAU) : 0;
    const raise = squatting ? 0 : amount;
    const sit = squatting ? amount : 0;
    // Front view for the arms, more from the side for the squat.
    const side = squatting ? smooth(u / 0.8) * (1 - smooth((u - HALF + 0.8) / 0.8)) : 0;
    b.rot = rotY(mix(-0.32, -1.0, side));

    const hip: V3 = [0, HIP - sit * 0.78, -sit * 0.46];
    const lean = sit * 0.62;
    const up: V3 = [0, Math.cos(lean), Math.sin(lean)];
    const tilt = rotX(lean);
    const spine = (k: number): V3 => add(hip, scale(up, k));
    b.move(out, part.pelvis, spine(0.04), tilt);
    b.move(out, part.waist, spine(0.34), tilt);
    b.move(out, part.chest, spine(0.74), tilt);
    b.move(out, part.neck, spine(1.09), tilt);
    b.move(out, part.head, add(spine(1.2), [0, 0.22, 0.03]), rotX(lean * 0.35));

    for (const p of part.sides) {
      const s = p.side;
      const shoulder = add(spine(0.92), [s * 0.43, 0, 0]);
      const a = mix(0.14, 1.72, raise);
      const down: V3 = [s * Math.sin(a), -Math.cos(a), 0];
      // In the squat the arms reach forward to keep the balance.
      const f = smooth(sit * 1.2) * 1.45;
      const dir: V3 = sit > 0 ? [s * 0.14 * Math.cos(f), -Math.cos(f), Math.sin(f)] : down;
      const elbow = add(shoulder, scale(dir, 0.54));
      const wrist = add(shoulder, scale(dir, 1.03));
      b.moveRod(out, p.upper, shoulder, elbow);
      b.moveRod(out, p.fore, elbow, wrist);
      b.move(out, p.hand, add(shoulder, scale(dir, 1.16)), alongY(dir));

      const top = add(hip, [s * 0.17, -0.02, 0]);
      const ankle: V3 = [s * 0.25, ANKLE, 0];
      const leg = sub(ankle, top);
      const d = Math.min(len(leg), SHIN + THIGH - 0.001);
      const out1 = Math.sqrt(Math.max(0, THIGH * THIGH - (d * d) / 4));
      const n = scale(leg, 1 / len(leg));
      const fwd = sub([0, 0, 1], scale(n, n[2]));
      const knee = add(scale(add(top, ankle), 0.5), scale(fwd, out1 / len(fwd)));
      b.moveRod(out, p.thigh, top, knee);
      b.moveRod(out, p.shin, knee, ankle);
      b.move(out, p.foot, [s * 0.25, GROUND + 0.07, 0.1]);
      [shoulder, elbow, wrist, knee, ankle].forEach((q, k) => b.move(out, p.joints[k], q));
    }
  };
  pose(REP / 2, b);
  return b.done({
    floor: GROUND - 0.06,
    labels: [],
    phases: ["Shoulder abduction", "Squat"],
    phase: (t) => (t % (HALF * 2) < HALF ? 0 : 1),
    tick: pose,
  });
}

/* ── Mundo Tenis: a court, and the cards the app keeps ── */
function court(): Shape {
  const b = new Builder();
  const M = 0.168; // metres to units
  const L = 11.885 * M; // half length
  const W = 5.485 * M; // half width, doubles
  const S = 4.115 * M; // half width, singles
  const SERVE = 6.4 * M;
  b.rot = mul(rotX(0.5), rotY(-0.42));
  b.off = [0, -0.92, 0];
  const NX = 8;
  const NZ = 4;
  const tx = (L + 0.32) / NX;
  const tz = (W + 0.26) / NZ;
  for (let x = 0; x < NX; x++)
    for (let z = 0; z < NZ; z++)
      b.put([(2 * x + 1 - NX) * tx, 0, (2 * z + 1 - NZ) * tz], [tx - 0.004, 0.06, tz - 0.004], 0.012, 0.36);
  const y = 0.063;
  const line = (x: number, z: number, hx: number, hz: number) => b.put([x, y, z], [hx, 0.007, hz], 0.007, WHITE);
  for (const s of [-1, 1]) {
    line(s * L, 0, 0.014, W); // baselines
    line(0, s * W, L, 0.012);
    line(0, s * S, L, 0.012);
    line(s * SERVE, 0, 0.012, S);
    line(s * (L - 0.05), 0, 0.05, 0.01); // centre marks
  }
  line(0, 0, SERVE, 0.012);
  // Net
  const NET = 0.17;
  for (const s of [-1, 1]) b.rod([0, 0, s * (W + 0.08)], [0, NET + 0.08, s * (W + 0.08)], 0.02, 0.05);
  b.put([0, y + NET, 0], [0.012, 0.018, W + 0.08], 0.012, WHITE);
  for (let k = 0; k < 23; k++) b.put([0, y + NET / 2, (k / 11 - 1) * W], [0.004, NET / 2, 0.004], 0.004, PALE);
  for (let k = 1; k < 4; k++) b.put([0, y + (NET * k) / 4, 0], [0.004, 0.004, W], 0.004, PALE);
  const ball = b.ball([0.6, 0.5, 0], 0.062, BALL);
  const rally = (t: number, out: Pieces) => {
    const T = 1.5;
    const n = Math.floor(t / T);
    const u = t / T - n;
    const dir = n % 2 ? -1 : 1;
    // From racket height, over the net, to one bounce and up again.
    const x = dir * mix(-L * 0.98, L * 0.98, u);
    const bounce = 0.74;
    const h =
      u < bounce
        ? 0.3 + 1.7 * u - ((0.3 + 1.7 * bounce - 0.13) / (bounce * bounce)) * u * u
        : 0.13 + (u - bounce) * (0.17 / (1 - bounce));
    b.move(out, ball, [x, h, dir * mix(-0.34, 0.34, u) * (n % 4 < 2 ? 1 : -1)]);
  };
  const courtRot = b.rot;
  const courtOff = b.off;

  // Cards face the visitor.
  const card = (
    x: number,
    yy: number,
    z: number,
    lean: number,
    draw?: (at: (p: V3, half: V3, r: number, tone: number) => void) => void,
  ) => {
    b.rot = rotZ(lean);
    b.off = [x, yy, z];
    b.put([0, 0, 0], [0.44, 0.56, 0.028], 0.028, draw ? WHITE : PALE);
    draw?.((p, half, r, tone) => b.put(p, half, r, tone));
  };
  const X = 1.22;
  const Y = 1.12;
  for (const s of [-1, 1]) {
    card(s * X - 0.2, Y - 0.05, -0.16, 0.2);
    card(s * X + 0.2, Y - 0.05, -0.1, -0.2);
  }
  card(-X, Y, 0, 0, (at) => {
    at([0, 0.25, 0.05], [0.12, 0.12, 0.12], 0.12, 0.3); // head
    at([0, -0.01, 0.05], [0.21, 0.1, 0.1], 0.1, 0.3); // shoulders
    [0.28, 0.2, 0.24].forEach((w, k) => at([w - 0.3, -0.24 - k * 0.095, 0.035], [w, 0.02, 0.012], 0.012, k ? PALE : 0.05));
  });
  card(X, Y, 0, 0, (at) => {
    at([0, 0.18, 0.03], [0.32, 0.23, 0.02], 0.02, 0.36);
    for (const v of [-0.24, 0.24]) at([v, 0.18, 0.054], [0.008, 0.16, 0.006], 0.006, WHITE);
    for (const v of [-0.15, 0.15]) at([0, 0.18 + v, 0.054], [0.24, 0.008, 0.006], 0.006, WHITE);
    at([0, 0.18, 0.054], [0.01, 0.19, 0.012], 0.01, WHITE);
    [0.28, 0.2, 0.24].forEach((w, k) => at([w - 0.3, -0.2 - k * 0.095, 0.035], [w, 0.02, 0.012], 0.012, k ? PALE : 0.05));
  });
  b.rot = courtRot;
  b.off = courtOff;
  rally(0.55, b);
  return b.done({
    floor: -2.35,
    labels: [
      { text: "Player cards", sub: "Name, nationality, points", at: [-X, Y + 0.98, 0] },
      { text: "Court cards", sub: "Name, surface, tournament", at: [X, Y + 0.98, 0] },
    ],
    tick: (t, out) => rally(t + 0.55, out),
  });
}

const builders: Record<ShapeId, () => Shape> = { order, tools, chart, figure, court };
const cache = new Map<ShapeId, Shape>();

export function getShape(id: ShapeId): Shape {
  let shape = cache.get(id);
  if (!shape) cache.set(id, (shape = builders[id]()));
  return shape;
}

/* ── Camera, shared by the scene and the labels ── */
export const CAMERA = { y: 1.5, z: 12, fov: 26 };
const PITCH = Math.atan2(CAMERA.y, CAMERA.z);
const DISTANCE = Math.hypot(CAMERA.y, CAMERA.z);
const ZOOM = 1 / Math.tan((CAMERA.fov * Math.PI) / 360);

/** Where a point falls in the square that frames every form, from 0 to 1. */
export function project([x, y, z]: V3): { x: number; y: number } {
  const depth = DISTANCE - (y * Math.sin(PITCH) + z * Math.cos(PITCH));
  const up = y * Math.cos(PITCH) - z * Math.sin(PITCH);
  return { x: 0.5 + (x * ZOOM) / depth / 2, y: 0.5 - (up * ZOOM) / depth / 2 };
}
