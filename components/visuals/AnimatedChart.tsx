"use client";

import {
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  type KeyboardEvent,
  type PointerEvent,
} from "react";
import { animate, motion } from "motion/react";
import type { SensorReading } from "@/content/types";
import { cn } from "@/lib/cn";
import { formatClock } from "@/lib/demoData";
import { ease, s, timing } from "@/lib/motion";

export interface ChartSeries {
  id: string;
  label: string;
  color: string;
  decimals: number;
  readings: readonly SensorReading[];
  visible: boolean;
  /** Dashed line style, so series differ by more than colour (audit issue 21). */
  dashed?: boolean;
  /** Unit shown on the y axis and in the legend, for example "°C". */
  unit: string;
}

export interface AnimatedChartProps {
  series: readonly ChartSeries[];
  /** Accessible plain language summary of what the chart shows. */
  summary: string;
  /**
   * The story's "visualise" step. The data lines are always shown (an empty chart read as broken);
   * when this turns true a trace runs along each line once and fades (audit follow-up 4).
   */
  drawn: boolean;
  /** Skip the draw animations tied to the story and range changes (reduced motion). */
  instant?: boolean;
  /**
   * Animate each new live reading: the lines slide left by one step and a short trace draws the
   * newest segment in. Defaults to `!instant`; the dashboard keeps it on under the system's
   * reduced motion setting, where the live data has a visible pause button.
   */
  liveMotion?: boolean;
  /** Changes when the range changes, so a new range redraws instead of shifting. */
  rangeKey: string;
  className?: string;
}

const VIEW_W = 1000;
const VIEW_H = 300;
const PAD_Y = 24;

function rangeOf(readings: readonly SensorReading[]): { lo: number; hi: number } {
  const values = readings.map((reading) => reading.value);
  const min = Math.min(...values);
  const max = Math.max(...values);
  const pad = (max - min || 1) * 0.25;
  return { lo: min - pad, hi: max + pad };
}

function scaleY(readings: readonly SensorReading[]): (value: number) => number {
  const { lo, hi } = rangeOf(readings);
  return (value) => PAD_Y + (1 - (value - lo) / (hi - lo)) * (VIEW_H - PAD_Y * 2);
}

/** Gridline positions, as fractions of the plot height from the top. */
const GRID = [0.25, 0.5, 0.75] as const;

/** Value at a gridline fraction, the inverse of scaleY. */
function valueAt(readings: readonly SensorReading[], fraction: number): number {
  const { lo, hi } = rangeOf(readings);
  return lo + (1 - (fraction * VIEW_H - PAD_Y) / (VIEW_H - PAD_Y * 2)) * (hi - lo);
}

/** Legend swatch: a short line in the series colour and style. */
function Swatch({ color, dashed }: { color: string; dashed: boolean }) {
  return (
    <svg width="24" height="8" viewBox="0 0 24 8" aria-hidden="true" className="shrink-0">
      <line
        x1="1"
        y1="4"
        x2="23"
        y2="4"
        stroke={color}
        strokeWidth="2"
        strokeLinecap="round"
        strokeDasharray={dashed ? "4 4" : undefined}
      />
    </svg>
  );
}

/**
 * SVG path through the readings from index `from` to `to` (inclusive), scaled to the whole
 * series, so a part lines up exactly with the full line.
 */
function pathFor(readings: readonly SensorReading[], from = 0, to = readings.length - 1): string {
  if (readings.length < 2 || to - from < 1) return "";
  const y = scaleY(readings);
  const step = VIEW_W / (readings.length - 1);
  return readings
    .slice(from, to + 1)
    .map((reading, offset) => {
      const index = from + offset;
      return `${offset === 0 ? "M" : "L"}${(index * step).toFixed(2)} ${y(reading.value).toFixed(2)}`;
    })
    .join(" ");
}

/**
 * Decimals for the y axis labels: as few as keep the three gridline values distinct (a
 * temperature range of a degree or two needs one decimal; humidity needs none).
 */
function axisDecimals(readings: readonly SensorReading[]): number {
  const spacing = Math.abs(valueAt(readings, GRID[0]) - valueAt(readings, GRID[1]));
  if (spacing >= 1) return 0;
  if (spacing >= 0.1) return 1;
  return 2;
}

/** Y axis labels at the three gridlines, in the series colour's unit (decorative; the slider and
 * summary carry the values for assistive technology). */
function YAxis({ series, side }: { series: ChartSeries; side: "left" | "right" }) {
  const decimals = axisDecimals(series.readings);
  return (
    <div
      aria-hidden="true"
      className={cn(
        "tabular relative w-12 shrink-0 font-sans text-small text-fg-muted",
        side === "left" ? "pr-1.5 text-right" : "pl-1.5 text-left",
      )}
    >
      {GRID.map((fraction) => (
        <span
          key={fraction}
          className="absolute inset-x-0 -translate-y-1/2 whitespace-nowrap"
          style={{ top: `${String(fraction * 100)}%` }}
        >
          {valueAt(series.readings, fraction).toFixed(decimals)}
          {series.unit}
        </span>
      ))}
    </div>
  );
}

/** Hand built SVG line chart with crosshair, tooltip and keyboard scrubbing. No chart library. */
export function AnimatedChart({
  series,
  summary,
  drawn,
  instant = false,
  liveMotion = !instant,
  rangeKey,
  className,
}: AnimatedChartProps) {
  const plotRef = useRef<HTMLDivElement>(null);
  const shiftRef = useRef<SVGGElement>(null);
  const summaryId = useId();
  const [active, setActive] = useState<number | null>(null);
  const reference = series[0]?.readings ?? [];
  const pointCount = reference.length;
  const firstTimestamp = reference[0]?.timestamp;
  const lastTimestamp = reference[pointCount - 1]?.timestamp ?? 0;
  const previous = useRef({ lastTimestamp, rangeKey });

  const paths = useMemo(
    () =>
      series.map((item) => ({
        ...item,
        d: pathFor(item.readings),
        head: pathFor(item.readings, item.readings.length - 2),
      })),
    [series],
  );

  // A new live point: the line moves left by one step (the head trace below draws the newest
  // segment in at the same time).
  useEffect(() => {
    const prev = previous.current;
    previous.current = { lastTimestamp, rangeKey };
    const group = shiftRef.current;
    if (!group || !liveMotion || prev.rangeKey !== rangeKey || prev.lastTimestamp === lastTimestamp)
      return;
    const step = VIEW_W / Math.max(1, pointCount - 1);
    const controls = animate(
      group,
      { x: [step, 0] },
      { duration: s(timing.dataTween), ease: ease.out },
    );
    return () => {
      controls.stop();
    };
  }, [lastTimestamp, rangeKey, pointCount, liveMotion]);

  const indexFromPointer = (event: PointerEvent<HTMLDivElement>): number => {
    const rect = event.currentTarget.getBoundingClientRect();
    const ratio = Math.min(1, Math.max(0, (event.clientX - rect.left) / rect.width));
    return Math.round(ratio * (pointCount - 1));
  };

  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>): void => {
    const current = active ?? pointCount - 1;
    let next = current;
    if (event.key === "ArrowLeft" || event.key === "ArrowDown") next = Math.max(0, current - 1);
    else if (event.key === "ArrowRight" || event.key === "ArrowUp")
      next = Math.min(pointCount - 1, current + 1);
    else if (event.key === "Home") next = 0;
    else if (event.key === "End") next = pointCount - 1;
    else if (event.key === "Escape") {
      setActive(null);
      return;
    } else return;
    event.preventDefault();
    setActive(next);
  };

  const visibleSeries = series.filter((item) => item.visible);
  const activeReading = active !== null ? reference[active] : undefined;
  const valueText =
    active !== null && activeReading
      ? `${formatClock(activeReading.timestamp)}, ${visibleSeries
          .map((item) => {
            const reading = item.readings[active];
            return reading
              ? `${item.label} ${reading.value.toFixed(item.decimals)} ${reading.unit}`
              : "";
          })
          .join(", ")}`
      : "Use arrow keys to read values";

  const axisLeft = visibleSeries[0];
  const axisRight = visibleSeries[1];

  const leftPercent = active !== null && pointCount > 1 ? (active / (pointCount - 1)) * 100 : 0;

  return (
    <figure className={cn("relative flex h-full min-h-0 flex-col", className)}>
      <figcaption id={summaryId} className="sr-only">
        {summary}
      </figcaption>
      {/* Legend: colour, line style and unit, so the series never differ by colour alone. */}
      <ul
        aria-hidden="true"
        className="tabular mb-2 flex flex-wrap gap-x-4 gap-y-1 font-sans text-small text-fg-muted"
      >
        {visibleSeries.map((item) => (
          <li key={item.id} className="flex items-center gap-2">
            <Swatch color={item.color} dashed={item.dashed ?? false} />
            {item.label} ({item.unit})
          </li>
        ))}
      </ul>
      <div className="relative flex min-h-0 flex-1">
        {/* Y axis values for the first visible series (left) and the second (right). */}
        {axisLeft ? <YAxis series={axisLeft} side="left" /> : null}
        <div className="relative min-h-0 flex-1">
          <div
            ref={plotRef}
            role="slider"
            tabIndex={0}
            aria-label="Chart readings"
            aria-describedby={summaryId}
            aria-valuemin={0}
            aria-valuemax={Math.max(0, pointCount - 1)}
            aria-valuenow={active ?? pointCount - 1}
            aria-valuetext={valueText}
            onKeyDown={onKeyDown}
            onFocus={() => {
              if (active === null) setActive(pointCount - 1);
            }}
            onBlur={() => {
              setActive(null);
            }}
            onPointerMove={(event) => {
              if (event.pointerType === "mouse") setActive(indexFromPointer(event));
            }}
            onPointerDown={(event) => {
              setActive(indexFromPointer(event));
            }}
            onPointerLeave={(event) => {
              if (event.pointerType === "mouse") setActive(null);
            }}
            className="absolute inset-0 cursor-crosshair touch-pan-y rounded-sm"
          >
            <svg
              viewBox={`0 0 ${String(VIEW_W)} ${String(VIEW_H)}`}
              preserveAspectRatio="none"
              aria-hidden="true"
              className="absolute inset-0 h-full w-full overflow-hidden"
            >
              {GRID.map((fraction) => (
                <line
                  key={fraction}
                  x1="0"
                  x2={VIEW_W}
                  y1={VIEW_H * fraction}
                  y2={VIEW_H * fraction}
                  className="stroke-neutral-400/10"
                  strokeWidth="1"
                  vectorEffect="non-scaling-stroke"
                />
              ))}
              <g ref={shiftRef}>
                {paths.map((item) => (
                  <motion.g
                    key={item.id}
                    initial={false}
                    animate={{ opacity: item.visible ? 1 : 0 }}
                    transition={{ duration: s(timing.solutionBar), ease: ease.out }}
                  >
                    <motion.path
                      key={rangeKey}
                      d={item.d}
                      fill="none"
                      stroke={item.color}
                      strokeWidth="2"
                      strokeLinejoin="round"
                      strokeLinecap="round"
                      strokeDasharray={item.dashed ? "6 5" : undefined}
                      vectorEffect="non-scaling-stroke"
                      {...(item.dashed
                        ? {}
                        : {
                            initial: instant ? false : { pathLength: 0 },
                            animate: { pathLength: 1 },
                          })}
                      transition={{
                        duration: instant ? 0 : s(timing.chartDraw),
                        ease: ease.out,
                      }}
                    />
                    {/* Live head: a short glow draws the newest segment in and fades, once per
                        reading (keyed by its time), so the chart reads as live. */}
                    {liveMotion && item.head ? (
                      <motion.path
                        key={`head-${String(lastTimestamp)}`}
                        d={item.head}
                        fill="none"
                        stroke={item.color}
                        strokeWidth="4"
                        strokeLinejoin="round"
                        strokeLinecap="round"
                        vectorEffect="non-scaling-stroke"
                        initial={{ pathLength: 0, opacity: 0.55 }}
                        animate={{ pathLength: 1, opacity: [0.55, 0.55, 0] }}
                        transition={{
                          pathLength: { duration: s(timing.chartDraw), ease: ease.out },
                          opacity: {
                            duration: s(timing.chartDraw + timing.dataTween),
                            times: [0, 0.6, 1],
                          },
                        }}
                      />
                    ) : null}
                    {drawn && !instant ? (
                      <motion.path
                        key={`trace-${rangeKey}`}
                        d={item.d}
                        fill="none"
                        stroke={item.color}
                        strokeWidth="5"
                        strokeLinejoin="round"
                        strokeLinecap="round"
                        vectorEffect="non-scaling-stroke"
                        initial={{ pathLength: 0, opacity: 0.45 }}
                        animate={{ pathLength: 1, opacity: [0.45, 0.45, 0] }}
                        transition={{
                          pathLength: { duration: s(timing.chartDraw), ease: ease.out },
                          opacity: {
                            duration: s(timing.chartDraw + timing.dataTween),
                            times: [0, 0.7, 1],
                          },
                        }}
                      />
                    ) : null}
                  </motion.g>
                ))}
              </g>
              {active !== null ? (
                <line
                  x1={(leftPercent / 100) * VIEW_W}
                  x2={(leftPercent / 100) * VIEW_W}
                  y1="0"
                  y2={VIEW_H}
                  className="stroke-neutral-400/40"
                  strokeWidth="1"
                  vectorEffect="non-scaling-stroke"
                />
              ) : null}
            </svg>

            {active !== null && activeReading
              ? visibleSeries.map((item) => {
                  const reading = item.readings[active];
                  if (!reading) return null;
                  const top = (scaleY(item.readings)(reading.value) / VIEW_H) * 100;
                  return (
                    <span
                      key={item.id}
                      aria-hidden="true"
                      className="pointer-events-none absolute size-2.5 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-neutral-900"
                      style={{
                        left: `${String(leftPercent)}%`,
                        top: `${String(top)}%`,
                        backgroundColor: item.color,
                      }}
                    />
                  );
                })
              : null}

            {active !== null && activeReading ? (
              <div
                aria-hidden="true"
                className={cn(
                  "tabular pointer-events-none absolute top-2 z-10 rounded-sm border border-line bg-canvas/95 px-3 py-2 font-sans text-small whitespace-nowrap text-fg",
                  leftPercent > 60 ? "-translate-x-[calc(100%+12px)]" : "translate-x-3",
                )}
                style={{ left: `${String(leftPercent)}%` }}
              >
                <p className="text-fg-muted">{formatClock(activeReading.timestamp)}</p>
                {visibleSeries.map((item) => {
                  const reading = item.readings[active];
                  return reading ? (
                    <p key={item.id} className="tabular flex items-center gap-2">
                      <span
                        className="size-2 rounded-full"
                        style={{ backgroundColor: item.color }}
                      />
                      {item.label} {reading.value.toFixed(item.decimals)} {reading.unit}
                    </p>
                  ) : null;
                })}
              </div>
            ) : null}
          </div>
        </div>
        {axisRight ? <YAxis series={axisRight} side="right" /> : null}
      </div>
      {/* Time axis: the first, middle and last reading times (UTC). Readings are evenly spaced,
          so the middle label is the exact time at the centre of the plot. */}
      <div
        aria-hidden="true"
        className={cn(
          "tabular mt-2 flex justify-between font-sans text-small text-fg-muted",
          axisLeft && "pl-12",
          axisRight && "pr-12",
        )}
      >
        <span>{firstTimestamp !== undefined ? formatClock(firstTimestamp) : ""}</span>
        <span>
          {firstTimestamp !== undefined && pointCount > 2
            ? formatClock((firstTimestamp + lastTimestamp) / 2)
            : ""}
        </span>
        <span>{pointCount > 1 ? formatClock(lastTimestamp) : ""}</span>
      </div>
    </figure>
  );
}
