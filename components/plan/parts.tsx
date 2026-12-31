/*
 * Parts of the technical drawings. Every line is drawn between `s` and `s + d` of the scroll
 * progress (--p, set by useScrub; 1 by default, so a drawing is complete without JavaScript).
 */

/** The same drawing in two layouts: 1280 units wide for large screens, 342 for phones. */
export interface Layouts {
  /** Everything the drawing says, for screen readers. */
  description: string;
  wide: { height: number; Drawing: () => React.ReactNode };
  tall: { height: number; Drawing: () => React.ReactNode };
}

export const at = ({ s, d = 0.1 }: { s: number; d?: number }) => ({ "--s": s, "--d": d }) as React.CSSProperties;

export function Line({
  d: path,
  s,
  len,
  tone = "line",
}: {
  d: string;
  s: number;
  len?: number;
  tone?: "line" | "faint" | "accent";
}) {
  return <path d={path} pathLength={1} className={`draw ${tone}`} style={at({ s, d: len })} />;
}

export function T({
  x,
  y,
  s,
  children,
  tone = "ash",
  end,
  size = 15,
}: {
  x: number;
  y: number;
  s: number;
  children: React.ReactNode;
  tone?: "ash" | "silk";
  end?: boolean;
  size?: number;
}) {
  return (
    <text x={x} y={y} fontSize={size} textAnchor={end ? "end" : "start"} className={`show ${tone}`} style={at({ s, d: 0.06 })}>
      {children}
    </text>
  );
}

/** Name of a stage. */
export const Head = (props: { x: number; y: number; s: number; children: React.ReactNode }) => (
  <T {...props} tone="silk" size={20} />
);

export const rect = (x: number, y: number, w: number, h: number, r = 10) =>
  `M${x + r} ${y}H${x + w - r}a${r} ${r} 0 0 1 ${r} ${r}V${y + h - r}a${r} ${r} 0 0 1 ${-r} ${r}H${x + r}a${r} ${r} 0 0 1 ${-r} ${-r}V${y + r}a${r} ${r} 0 0 1 ${r} ${-r}Z`;

/** Dimension line: a measure with end ticks. */
export const measure = (x0: number, x1: number, y: number) => `M${x0} ${y - 5}v10M${x0} ${y}H${x1}M${x1} ${y - 5}v10`;

export const circle = (x: number, y: number, r: number) =>
  `M${x - r} ${y}a${r} ${r} 0 1 1 ${2 * r} 0a${r} ${r} 0 1 1 ${-2 * r} 0`;

/** A part with its name and up to a few lines of text. */
export function Plate({
  x,
  y,
  w,
  h,
  s,
  title,
  text,
}: {
  x: number;
  y: number;
  w: number;
  h: number;
  s: number;
  title: string;
  text: string | string[];
}) {
  const lines = [text].flat();
  const top = y + h / 2 - (lines.length * 21) / 2 + 5;
  return (
    <>
      <Line d={rect(x, y, w, h)} s={s} len={0.12} />
      <T x={x + 18} y={top} s={s + 0.05} tone="silk">
        {title}
      </T>
      {lines.map((line, i) => (
        <T key={line} x={x + 18} y={top + 21 * (i + 1)} s={s + 0.06}>
          {line}
        </T>
      ))}
    </>
  );
}
