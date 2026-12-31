import { circle, Head, type Layouts, Line, Plate, T } from "./parts";

/** What the camera sees: a body reduced to its joints, arms out, with the angle being measured. */
function Pose({ cx, y, k, s }: { cx: number; y: number; k: number; s: number }) {
  const P = (dx: number, dy: number): [number, number] => [cx + dx * k, y + dy * k];
  const joints = {
    sl: P(-26, 62),
    sr: P(26, 62),
    el: P(-66, 58),
    er: P(66, 58),
    wl: P(-104, 52),
    wr: P(104, 52),
    hl: P(-17, 142),
    hr: P(17, 142),
    kl: P(-20, 196),
    kr: P(20, 196),
    al: P(-21, 250),
    ar: P(21, 250),
  };
  const j = Object.fromEntries(Object.entries(joints).map(([n, [a, b]]) => [n, `${a.toFixed(1)} ${b.toFixed(1)}`]));
  const [sx, sy] = joints.sr;
  const r = 38 * k;
  return (
    <>
      <Line d={circle(cx, y + 24 * k, 17 * k)} s={s} len={0.06} />
      <Line d={`M${j.sl}L${j.sr}L${j.hr}L${j.hl}Z`} s={s + 0.02} len={0.08} />
      <Line d={`M${j.hl}L${j.kl}L${j.al}M${j.hr}L${j.kr}L${j.ar}`} s={s + 0.05} len={0.08} />
      <Line d={`M${j.sl}L${j.el}L${j.wl}`} s={s + 0.07} len={0.08} />
      <Line d={`M${j.sr}L${j.er}L${j.wr}`} s={s + 0.07} len={0.08} tone="accent" />
      <Line
        d={`M${sx} ${sy + r}A${r} ${r} 0 0 0 ${(sx + r * 0.994).toFixed(1)} ${(sy - r * 0.1).toFixed(1)}`}
        s={s + 0.12}
        len={0.05}
        tone="accent"
      />
      {Object.values(joints).map(([a, b], i) => (
        <Line key={i} d={circle(a, b, 3)} s={s + 0.08 + i * 0.006} len={0.02} />
      ))}
    </>
  );
}
const corners = (x: number, y: number, w: number, h: number, c = 26) =>
  `M${x} ${y + c}V${y}H${x + c}M${x + w - c} ${y}H${x + w}V${y + c}M${x + w} ${y + h - c}V${y + h}H${x + w - c}M${x + c} ${y + h}H${x}V${y + h - c}`;

/* The three checks, each with a small figure in a 72×64 box. */
function ArmFigure({ x, y, s }: { x: number; y: number; s: number }) {
  return (
    <>
      <Line d={`M${x + 12} ${y + 8}V${y + 60}`} s={s} len={0.05} />
      <Line d={`M${x + 12} ${y + 14}H${x + 68}`} s={s + 0.02} len={0.05} tone="accent" />
      <Line d={`M${x + 12} ${y + 44}A30 30 0 0 0 ${x + 42} ${y + 14}`} s={s + 0.04} len={0.04} tone="faint" />
    </>
  );
}
function SquatFigure({ x, y, s }: { x: number; y: number; s: number }) {
  return (
    <>
      <Line d={`M${x + 30} ${y + 4}V${y + 24}`} s={s} len={0.04} tone="accent" />
      <Line d={`M${x + 30} ${y + 24}V${y + 60}`} s={s + 0.02} len={0.04} />
      <Line d={circle(x + 30, y + 24, 3)} s={s + 0.03} len={0.02} />
      <Line
        d={`M${x + 45} ${y + 4}h10M${x + 50} ${y + 4}V${y + 24}M${x + 45} ${y + 24}h10M${x + 50} ${y + 24}V${y + 60}M${x + 45} ${y + 60}h10`}
        s={s + 0.04}
        len={0.05}
        tone="faint"
      />
    </>
  );
}
/** Hysteresis: switches on at 15° and off at 10° (horizontal axis to scale). */
function LoopFigure({ x, y, s }: { x: number; y: number; s: number }) {
  const [off, on] = [x + 32, x + 48];
  return (
    <>
      <Line d={`M${x} ${y + 54}H${on}V${y + 14}H${x + 72}`} s={s} len={0.06} tone="accent" />
      <Line d={`M${on} ${y + 14}H${off}V${y + 54}`} s={s + 0.04} len={0.05} />
    </>
  );
}

const CHECKS = [
  {
    title: "Shoulder abduction",
    text: ["Straight elbow, elevation, no forward raise", "Held 0.3 s, counted on the way down"],
    short: ["Straight elbow, elevation,", "no forward raise.", "Held 0.3 s, counted", "on the way down"],
    Figure: ArmFigure,
    count: 9,
    unit: "abductions",
  },
  {
    title: "Squat",
    text: ["Thigh shortens relative to the shin", "Feet-level check stops kicks"],
    short: ["Thigh shortens relative", "to the shin.", "Feet-level check", "stops kicks"],
    Figure: SquatFigure,
    count: 10,
    unit: "squats",
  },
  {
    title: "Trunk compensation",
    text: ["EMA filter with hysteresis:", "15° in, 10° out"],
    short: ["EMA filter with", "hysteresis:", "15° in, 10° out"],
    Figure: LoopFigure,
    count: 2,
    unit: "compensations",
  },
];

/** One stroke per repetition counted. */
function Tally({ x, y, i, s }: { x: number; y: number; i: number; s: number }) {
  const { count, unit } = CHECKS[i];
  return (
    <>
      <T x={x} y={y - 12} s={s} tone="silk" size={22}>
        {count}{" "}
        <tspan className="ash" fontSize={15}>
          {unit}
        </tspan>
      </T>
      {Array.from({ length: count }, (_, n) => (
        <Line key={n} d={`M${x + 1 + n * 14} ${y + 2}v22`} s={s + 0.02 + n * 0.008} len={0.03} tone="accent" />
      ))}
    </>
  );
}

function Wide() {
  const rows = [124, 233, 342];
  return (
    <>
      <Head x={0} y={16} s={0}>
        Webcam
      </Head>
      <Line d={corners(0, 76, 280, 314)} s={0} len={0.1} />
      <Pose cx={140} y={98} k={1.05} s={0.06} />
      <T x={0} y={434} s={0.2}>
        MediaPipe Pose
      </T>
      <Line d="M280 233H400" s={0.26} len={0.07} tone="accent" />
      <Line d="M340 233V134a10 10 0 0 1 10 -10H400M340 233V332a10 10 0 0 0 10 10H400" s={0.29} len={0.08} tone="accent" />

      <Head x={400} y={16} s={0.32}>
        Exercise engine
      </Head>
      {CHECKS.map(({ title, text, Figure }, i) => (
        <g key={title}>
          <Plate x={400} y={rows[i] - 48} w={470} h={96} s={0.36 + i * 0.1} title={title} text={text} />
          <Figure x={776} y={rows[i] - 32} s={0.44 + i * 0.1} />
          <Line d={`M870 ${rows[i]}H990`} s={0.72 + i * 0.05} len={0.06} tone="accent" />
          <Tally x={1010} y={rows[i]} i={i} s={0.77 + i * 0.05} />
        </g>
      ))}
      <T x={400} y={434} s={0.68}>
        Simulated tests: front-facing squats went from 0/6 to 6/6
      </T>
      <Head x={1010} y={16} s={0.72}>
        Count
      </Head>
      <T x={1010} y={434} s={0.92}>
        On our own 2-minute test video
      </T>
    </>
  );
}

function Tall() {
  const rows = [386, 526, 666];
  return (
    <>
      <Head x={0} y={16} s={0}>
        Webcam
      </Head>
      <Line d={corners(0, 36, 342, 264)} s={0} len={0.08} />
      <Pose cx={171} y={48} k={0.92} s={0.04} />
      <T x={0} y={326} s={0.2}>
        MediaPipe Pose
      </T>
      <Line d="M318 300V386M318 512V526M318 652V666" s={0.24} len={0.3} tone="accent" />

      <Head x={0} y={370} s={0.28}>
        Exercise engine
      </Head>
      {CHECKS.map(({ title, short, Figure }, i) => (
        <g key={title}>
          <Plate x={0} y={rows[i]} w={342} h={126} s={0.3 + i * 0.13} title={title} text={short} />
          <Figure x={252} y={rows[i] + 31} s={0.36 + i * 0.13} />
        </g>
      ))}
      <T x={0} y={820} s={0.68}>
        Simulated tests: front-facing squats
      </T>
      <T x={0} y={841} s={0.69}>
        went from 0/6 to 6/6
      </T>
      <Line d="M318 792V880a10 10 0 0 1 -10 10H76" s={0.68} len={0.06} tone="accent" />

      <Head x={0} y={896} s={0.74}>
        Count
      </Head>
      {CHECKS.map((c, i) => (
        <Tally key={c.title} x={0} y={948 + i * 70} i={i} s={0.78 + i * 0.05} />
      ))}
      <T x={0} y={1146} s={0.93}>
        On our own 2-minute test video
      </T>
    </>
  );
}

export const euriPlan: Layouts = {
  description:
    "Technical drawing of the EURIChallenge 2026 system. A webcam and MediaPipe Pose feed an exercise engine with three checks. Shoulder abduction: straight elbow, elevation and no forward raise, held for 0.3 seconds and counted on the way down. Squat: the thigh shortens relative to the shin, and a feet-level check stops kicks from counting. Trunk compensation: EMA filter with hysteresis, 15 degrees in and 10 degrees out. In simulated tests, front-facing squats went from 0 of 6 to 6 of 6. On the team's own 2-minute test video it counted 9 abductions, 10 squats and 2 compensations.",
  wide: { height: 440, Drawing: Wide },
  tall: { height: 1152, Drawing: Tall },
};
