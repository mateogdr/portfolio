"use client";

import { useMemo, useRef, useState } from "react";
import {
  bicimadDailyTrips as trips,
  bicimadForecast,
  bicimadRounds as rounds,
  bicimadStart,
  bicimadTestStart,
} from "@/lib/bicimad";
import { Button } from "@/components/ui/Button";
import { cn } from "@/lib/utils";

const MAX = 90000;
const HISTORY = 14;
const fmt = new Intl.NumberFormat("en-US");
const pct = (guess: number, actual: number) => (Math.abs(guess - actual) / actual) * 100;
const mean = (v: number[]) => v.reduce((a, b) => a + b, 0) / v.length;

function dateOf(day: number) {
  const d = new Date(`${bicimadStart}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + day);
  return d;
}
const longDate = (day: number) =>
  dateOf(day).toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });
const weekday = (day: number) => dateOf(day).toLocaleDateString("en-GB", { weekday: "narrow", timeZone: "UTC" });

/** Last week's average rounded to the slider's step: a neutral place to start. */
const startGuess = (day: number) => Math.round(mean(trips.slice(day - 7, day)) / 500) * 500;

/** Five real test days. The visitor forecasts, then sees the actual total, the model and the baseline. */
export function BeatModel() {
  const [round, setRound] = useState(0);
  const [guess, setGuess] = useState(() => startGuess(rounds[0].day));
  const [revealed, setRevealed] = useState(false);
  const [errors, setErrors] = useState<number[]>([]);
  const plot = useRef<HTMLDivElement>(null);
  const dragging = useRef(false);

  const r = rounds[round];
  const actual = trips[r.day];
  const model = bicimadForecast[r.day - bicimadTestStart];
  const baseline = trips[r.day - 7];
  const history = useMemo(() => trips.slice(r.day - HISTORY, r.day), [r.day]);
  const last = round === rounds.length - 1;

  const played = rounds.slice(0, errors.length);
  const modelMean = mean(played.map((q) => pct(bicimadForecast[q.day - bicimadTestStart], trips[q.day])));
  const baseMean = mean(played.map((q) => pct(trips[q.day - 7], trips[q.day])));
  const youMean = mean(errors);

  const lock = () => {
    setRevealed(true);
    setErrors((e) => [...e, pct(guess, actual)]);
  };
  const go = (to: number) => {
    setRound(to);
    setGuess(startGuess(rounds[to].day));
    setRevealed(false);
    if (to === 0) setErrors([]);
  };
  const drag = (clientY: number) => {
    const box = plot.current?.getBoundingClientRect();
    if (!box || revealed) return;
    const v = (1 - (clientY - box.top) / box.height) * MAX;
    setGuess(Math.min(MAX, Math.max(0, Math.round(v / 500) * 500)));
  };

  const results = [
    { name: "You", value: guess, fill: "bg-silk" },
    { name: "The model", value: model, fill: "bg-beam" },
    { name: "Same day last week", value: baseline, fill: "bg-white/35" },
  ].map((x) => ({ ...x, error: pct(x.value, actual) }));
  const best = Math.min(...results.map((x) => x.error));

  return (
    <section id="forecast" aria-labelledby="forecast-title" className="bp-card scroll-mt-24">
      <div className="grid gap-8 lg:grid-cols-[1.25fr_1fr] lg:grid-rows-[auto_1fr] lg:gap-x-16">
        <div className="lg:order-2">
          <h2 id="forecast-title" className="bp-title">
            Can you beat my model?
          </h2>
          <p className="mt-3 max-w-[46ch] text-pretty text-[17px] leading-relaxed text-ash">
            Five real days it was tested on. Forecast how many bike trips Madrid made, then compare.
          </p>
        </div>

        {/* Chart */}
        <div className="lg:order-1 lg:row-span-2">
          <div
            ref={plot}
            className={cn(
              "relative ml-12 flex h-[250px] touch-pan-x items-end gap-1 sm:h-[340px] sm:gap-2 lg:h-[430px]",
              !revealed && "cursor-ns-resize",
            )}
            onPointerDown={(e) => {
              dragging.current = true;
              e.currentTarget.setPointerCapture(e.pointerId);
              drag(e.clientY);
            }}
            onPointerMove={(e) => dragging.current && drag(e.clientY)}
            onPointerUp={() => (dragging.current = false)}
            onPointerCancel={() => (dragging.current = false)}
            aria-hidden="true"
          >
            {[30000, 60000].map((v) => (
              <div key={v} className="absolute inset-x-0 border-t border-white/10" style={{ bottom: `${(v / MAX) * 100}%` }}>
                <span className="absolute -left-12 -top-2.5 text-[13px] text-ash">{fmt.format(v)}</span>
              </div>
            ))}
            {history.map((v, i) => (
              <div
                key={i}
                className="relative flex-1 rounded-[3px] bg-white/25 transition-[height] duration-700 ease-out"
                style={{ height: `${(v / MAX) * 100}%` }}
              />
            ))}
            {/* The day to forecast */}
            <div className="relative h-full flex-[2.6]">
              <div className="absolute inset-0 rounded-lg bg-white/[0.05] ring-1 ring-inset ring-white/15" />
              <div
                className={cn(
                  "absolute inset-x-0 bottom-0 rounded-lg bg-[#6d6e77] transition-[height] duration-1000 ease-out",
                  !revealed && "!duration-0",
                )}
                style={{ height: revealed ? `${(actual / MAX) * 100}%` : 0 }}
              />
              {revealed && (
                <div
                  className="absolute inset-x-2 h-[3px] rounded-full bg-beam"
                  style={{ bottom: `calc(${(model / MAX) * 100}% - 2px)` }}
                />
              )}
              <div
                className="absolute -left-1 -right-1 h-[3px] rounded-full bg-silk"
                style={{ bottom: `calc(${(guess / MAX) * 100}% - 2px)` }}
              >
                {!revealed && (
                  <span className="absolute left-1/2 top-1/2 h-8 w-8 -translate-x-1/2 -translate-y-1/2 rounded-full bg-silk shadow-lift" />
                )}
              </div>
            </div>
          </div>
          <div className="ml-12 mt-3 flex gap-1 text-center text-[13px] text-ash sm:gap-2" aria-hidden="true">
            {history.map((_, i) => (
              <span key={i} className="flex-1">
                {weekday(r.day - HISTORY + i)}
              </span>
            ))}
            <span className="flex-[2.6] font-medium text-silk">{weekday(r.day)}</span>
          </div>
          <p className="mt-4 text-[15px] text-ash">
            {revealed
              ? "The grey bar is what happened, the blue line is the model and the white line is you."
              : "Daily BiciMAD trip totals for the two weeks before."}
          </p>
        </div>

        {/* Controls */}
        <div className="flex flex-col lg:order-3 lg:min-h-[400px]">
          <p className="text-lg font-medium tracking-[-0.01em] text-silk">{longDate(r.day)}</p>
          <p className="mt-0.5 text-[17px] text-ash">
            High of {Math.round(r.tempMax)} °C, {r.rainMm ? `${r.rainMm} mm of rain` : "no rain"}
            {r.holiday && `, ${r.holiday} (public holiday)`}. Day {round + 1} of {rounds.length}.
          </p>

          {!revealed ? (
            <div className="mt-6">
              <label htmlFor="guess" className="block text-[15px] text-ash">
                Your forecast
              </label>
              <output htmlFor="guess" className="block text-6xl font-medium tracking-[-0.03em] text-silk">
                {fmt.format(guess)}
              </output>
              <input
                id="guess"
                type="range"
                min={0}
                max={MAX}
                step={500}
                value={guess}
                onChange={(e) => setGuess(Number(e.target.value))}
                aria-valuetext={`${fmt.format(guess)} trips`}
                className="forecast-range mt-3 block"
              />
              <Button onClick={lock} className="mt-5">
                Lock in my forecast
              </Button>
            </div>
          ) : (
            <div className="mt-6" role="status">
              <p className="text-5xl font-medium tracking-[-0.03em] text-silk">{fmt.format(actual)} trips</p>
              {r.note && <p className="mt-2 max-w-[48ch] text-[15px] leading-relaxed text-ash">{r.note}</p>}
              <dl className="mt-5 space-y-3">
                {results.map((x) => (
                  <div key={x.name} className="grid grid-cols-[9.5rem_1fr] items-center gap-3 text-[15px]">
                    <dt className={x.error === best ? "font-medium text-silk" : "text-ash"}>{x.name}</dt>
                    <dd className="flex items-center gap-3 text-silk">
                      <span
                        className={cn("h-1 min-w-1 rounded-full", x.fill)}
                        style={{ width: `${Math.min(68, x.error * 1.3)}%` }}
                      />
                      <span className={cn("whitespace-nowrap", x.error === best && "font-medium")}>
                        {x.error.toFixed(1)}% off
                      </span>
                    </dd>
                  </div>
                ))}
              </dl>
              {last && (
                <p className="mt-5 max-w-[48ch] text-[17px] leading-snug text-silk">
                  <span className="font-medium">{youMean < modelMean ? "You beat it." : "The model wins this time."}</span>{" "}
                  Average error over the five days: you {youMean.toFixed(1)}%, the model {modelMean.toFixed(1)}%, last week&apos;s
                  figure {baseMean.toFixed(1)}%.
                </p>
              )}
              <Button onClick={() => go(last ? 0 : round + 1)} className="mt-6">
                {last ? "Play again" : "Next day"}
              </Button>
            </div>
          )}

          <p className="mt-auto max-w-[56ch] pt-8 text-[15px] leading-relaxed text-ash">
            You and the model both see the weather that was actually observed that day. Used live, it would depend on a weather
            forecast, so expect more than its 8.3% test error.
          </p>
        </div>
      </div>
    </section>
  );
}
