import { at, Line, measure, Plate, rect, type Layouts, T } from "./parts";
import { bicimadDailyTrips as trips, bicimadForecast as forecast, bicimadModels, bicimadTestStart } from "@/lib/bicimad";

// The BiciMAD pipeline, from the real data in lib/bicimad.ts. Curves and lengths are to scale.

const MAX = Math.max(...trips);
/** Daily values as a path inside a box, on a zero-based scale. */
function curve(values: number[], x: number, y: number, w: number, h: number) {
  return values
    .map((v, i) => `${i ? "L" : "M"}${(x + (i / (values.length - 1)) * w).toFixed(1)} ${(y + h - (v / MAX) * h).toFixed(1)}`)
    .join("");
}
const testShare = bicimadTestStart / trips.length;
const testDays = trips.slice(bicimadTestStart);
const model = bicimadModels.find((m) => m.best)!;
const baseline = bicimadModels[0];

const SOURCES = [
  ["EMT open data", "Daily trip totals"],
  ["Open-Meteo", "Observed weather"],
  ["Public holidays", "Madrid"],
];

function Dataset({ x, y, w, h, s }: { x: number; y: number; w: number; h: number; s: number }) {
  const cut = x + w * testShare;
  const hatch = [];
  for (let k = cut - h; k < x + w; k += 9) {
    const [x0, x1] = [Math.max(k, cut), Math.min(k + h, x + w)];
    if (x1 - x0 > 1)
      hatch.push(`M${x0.toFixed(1)} ${(y + h - (x0 - k)).toFixed(1)}L${x1.toFixed(1)} ${(y + h - (x1 - k)).toFixed(1)}`);
  }
  return (
    <>
      <Line d={rect(x, y, w, h)} s={s} len={0.14} />
      <g className="show" style={at({ s: s + 0.22, d: 0.06 })}>
        <path d={hatch.join("")} className="hatch" />
      </g>
      <path
        d={curve(trips, x + 1, y + 18, w - 2, h - 34)}
        pathLength={1}
        className="draw series"
        style={at({ s: s + 0.04, d: 0.2 })}
      />
      <Line d={`M${cut} ${y}V${y + h}`} s={s + 0.21} len={0.05} />
      <Line d={measure(x, x + w, y - 16)} s={s + 0.02} len={0.1} tone="faint" />
      <T x={x} y={y - 30} s={s + 0.08} tone="silk">
        973 days <tspan className="ash">Feb 2024 – Sep 2026</tspan>
      </T>
      <Line d={measure(cut, x + w, y + h + 16)} s={s + 0.23} len={0.05} tone="faint" />
    </>
  );
}

/** A forest as a stack of plates; the front one shows how a tree cuts up the data. */
function Forest({ x, y, w, h, s }: { x: number; y: number; w: number; h: number; s: number }) {
  return (
    <>
      {[3, 2, 1].map((k) => (
        <Line
          key={k}
          d={`M${x + k * 9 + 10} ${y - k * 9}H${x + w + k * 9 - 10}a10 10 0 0 1 10 10V${y + h - k * 9 - 10}`}
          s={s + 0.02 * k}
          len={0.1}
          tone="faint"
        />
      ))}
      <Line d={rect(x, y, w, h)} s={s} len={0.12} />
      <Line d={`M${x + w * 0.42} ${y}V${y + h}`} s={s + 0.07} len={0.05} />
      <Line d={`M${x + w * 0.42} ${y + h * 0.36}H${x + w}M${x} ${y + h * 0.62}H${x + w * 0.42}`} s={s + 0.1} len={0.05} />
      <Line
        d={`M${x + w * 0.74} ${y + h * 0.36}V${y + h}M${x + w * 0.42} ${y + h * 0.7}H${x + w * 0.74}`}
        s={s + 0.13}
        len={0.05}
      />
    </>
  );
}

function Forecast({ x, y, w, h, s }: { x: number; y: number; w: number; h: number; s: number }) {
  return (
    <>
      <Line d={`M${x} ${y}V${y + h}H${x + w}`} s={s} len={0.08} tone="faint" />
      <path d={curve(testDays, x, y, w, h)} pathLength={1} className="draw series" style={at({ s: s + 0.03, d: 0.14 })} />
      <path d={curve(forecast, x, y, w, h)} pathLength={1} className="draw accent" style={at({ s: s + 0.05, d: 0.16 })} />
      <T x={x + 10} y={y + h - 34} s={s + 0.14}>
        Actual trips
      </T>
      <T x={x + 10} y={y + h - 13} s={s + 0.16}>
        <tspan className="accent-text">Forecast</tspan>
      </T>
    </>
  );
}

/** The two errors, drawn to the same scale. */
function Errors({ x, y, w, s }: { x: number; y: number; w: number; s: number }) {
  return (
    <>
      <T x={x} y={y} s={s} tone="silk" size={22}>
        {model.mape}% MAPE
      </T>
      <Line d={measure(x, x + (w * model.mape) / baseline.mape, y + 18)} s={s} len={0.05} tone="accent" />
      <T x={x} y={y + 54} s={s + 0.03}>
        {baseline.mape}% baseline
      </T>
      <Line d={measure(x, x + w, y + 70)} s={s + 0.03} len={0.05} tone="faint" />
    </>
  );
}

/** Height of the first forecast value, where the data line becomes the forecast. */
const firstY = (y: number, h: number) => y + h - (forecast[0] / MAX) * h;

const description =
  "Technical drawing of the BiciMAD pipeline. Ingestion: daily trip totals from EMT open data, observed weather from Open-Meteo and Madrid public holidays. Storage: a joined dataset of 973 days, checked for gaps, duplicates and nulls, with the 183 later days kept for testing. Model: a random forest that uses the trips 7 days before, the previous week's average and the observed weather, and predicts the ratio to last week's average. Product: a forecast one day ahead, with an 8.3% MAPE against 13.2% for the baseline, tested with observed weather.";

function Wide() {
  const fy = firstY(76, 196);
  return (
    <>
      <T x={0} y={16} s={0} tone="silk" size={20}>
        Ingestion
      </T>
      <T x={280} y={16} s={0.18} tone="silk" size={20}>
        Storage
      </T>
      <T x={760} y={16} s={0.48} tone="silk" size={20}>
        Model
      </T>
      <T x={1040} y={16} s={0.7} tone="silk" size={20}>
        Product
      </T>

      {SOURCES.map(([title, text], i) => (
        <Plate key={title} x={0} y={76 + i * 118} w={200} h={78} s={i * 0.03} title={title} text={text} />
      ))}
      <Line d="M200 115H230a10 10 0 0 1 10 10V233H280" s={0.13} len={0.08} tone="accent" />
      <Line d="M200 233H240" s={0.13} len={0.05} tone="accent" />
      <Line d="M200 351H230a10 10 0 0 0 10 -10V233" s={0.13} len={0.06} tone="accent" />

      <Dataset x={280} y={76} w={400} h={314} s={0.2} />
      <T x={280} y={434} s={0.36}>
        Checked for gaps, duplicates and nulls
      </T>
      <T x={680} y={434} s={0.44} end>
        183 test days
      </T>

      <Line d="M680 233H760" s={0.48} len={0.06} tone="accent" />
      <Forest x={760} y={122} w={150} h={222} s={0.52} />
      <T x={760} y={42} s={0.53}>
        Trips 7 days before
      </T>
      <T x={760} y={63} s={0.54}>
        Previous week&apos;s average
      </T>
      <T x={760} y={84} s={0.55}>
        Observed weather
      </T>
      <T x={760} y={390} s={0.6} tone="silk">
        Random forest
      </T>
      <T x={760} y={412} s={0.62}>
        Predicts the ratio to
      </T>
      <T x={760} y={434} s={0.62}>
        last week&apos;s average
      </T>

      <Line
        d={`M910 233H990a10 10 0 0 0 10 -10V${fy + 10}a10 10 0 0 1 10 -10H1040`.replace(
          "a10 10 0 0 1 10 -10H",
          fy < 233 ? "a10 10 0 0 1 10 -10H" : "a10 10 0 0 0 10 10H",
        )}
        s={0.67}
        len={0.06}
        tone="accent"
      />
      <Forecast x={1040} y={76} w={240} h={196} s={0.7} />
      <Errors x={1040} y={322} w={240} s={0.88} />
      <T x={1040} y={434} s={0.93}>
        One day ahead, observed weather
      </T>
    </>
  );
}

function Tall() {
  const fy = firstY(962, 170);
  return (
    <>
      <T x={0} y={16} s={0} tone="silk" size={20}>
        Ingestion
      </T>
      {SOURCES.map(([title, text], i) => (
        <Plate key={title} x={0} y={36 + i * 80} w={342} h={66} s={i * 0.03} title={title} text={text} />
      ))}
      <Line d="M318 102V116M318 182V196M318 262V362" s={0.13} len={0.07} tone="accent" />

      <T x={0} y={306} s={0.18} tone="silk" size={20}>
        Storage
      </T>
      <Dataset x={0} y={362} w={342} h={190} s={0.2} />
      <T x={268} y={573} s={0.44} end>
        183 test days
      </T>
      <T x={0} y={602} s={0.4}>
        Checked for gaps, duplicates and nulls
      </T>

      <Line d="M318 552V664" s={0.48} len={0.06} tone="accent" />
      <T x={0} y={664} s={0.5} tone="silk" size={20}>
        Model
      </T>
      <Forest x={184} y={692} w={130} h={180} s={0.52} />
      <T x={0} y={700} s={0.54}>
        Trips 7 days before
      </T>
      <T x={0} y={722} s={0.55}>
        Previous week&apos;s
      </T>
      <T x={0} y={743} s={0.55}>
        average
      </T>
      <T x={0} y={765} s={0.56}>
        Observed weather
      </T>
      <T x={0} y={806} s={0.6} tone="silk">
        Random forest
      </T>
      <T x={0} y={828} s={0.62}>
        Predicts the ratio
      </T>
      <T x={0} y={849} s={0.62}>
        to last week&apos;s
      </T>
      <T x={0} y={870} s={0.62}>
        average
      </T>

      <Line d={`M249 872V932a10 10 0 0 1 -10 10H10a10 10 0 0 0 -10 10V${fy}`} s={0.67} len={0.08} tone="accent" />
      <T x={0} y={924} s={0.7} tone="silk" size={20}>
        Product
      </T>
      <Forecast x={0} y={962} w={342} h={170} s={0.72} />
      <Errors x={0} y={1176} w={342} s={0.88} />
      <T x={0} y={1276} s={0.93}>
        One day ahead, observed weather
      </T>
    </>
  );
}

export const bicimadPlan: Layouts = {
  description,
  wide: { height: 440, Drawing: Wide },
  tall: { height: 1282, Drawing: Tall },
};
