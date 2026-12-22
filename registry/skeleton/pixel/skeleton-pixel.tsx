"use client";

import { motion, useTime, useTransform, type MotionValue } from "motion/react";
import type { ComponentPropsWithRef, CSSProperties } from "react";

type Shape = "text" | "rect" | "circle";

export type SkeletonProps = Omit<ComponentPropsWithRef<"div">, "children"> & {
  /** Lines of text, a block for a picture or card, or a circle for an avatar. Set the size with className. */
  shape?: Shape;
  /** How many lines a text shape draws. The last one is shorter, like the end of a paragraph. */
  lines?: number;
  /** Moves gently to show work is under way. Always still under reduced motion. */
  animated?: boolean;
  /** Read by screen readers. Pass an empty string when something around it already says it is loading. */
  label?: string;
};

/*
 * Pixel: blocks with notched corners in faint ink, like the unlit blocks of the Pixel progress bar. A
 * brighter block steps along each shape one whole cell at a time, never gliding, then rests. On text
 * the lines follow one step apart, so the block walks down the paragraph like a staircase. The corners
 * are cut with a clip path rather than the four flat shadows of other Pixel skins: a placeholder has no
 * focus ring to keep, and the clip keeps the moving block inside the notched shape. A circle is drawn on
 * a grid of sixteen square pixels. Reduced motion holds every block still and unlit.
 * Put aria-busy on the region that is loading; the skeleton itself only says "Loading" once.
 */
const FILL = "relative block overflow-hidden bg-black/8 dark:bg-white/10";

// Corners cut one pixel step deep, the same notch the other Pixel skins draw with shadows.
const notch = (px: number): CSSProperties => {
  const a = `${px}px`;
  const b = `calc(100% - ${px}px)`;
  return { clipPath: `polygon(0 ${a},${a} ${a},${a} 0,${b} 0,${b} ${a},100% ${a},100% ${b},${b} ${b},${b} 100%,${a} 100%,${a} ${b},0 ${b})` };
};

// A circle on a sixteen by sixteen grid: at the default 48px each step is one 3px pixel.
const ROUND: Array<[number, number]> = [
  [5, 0], [11, 0], [11, 1], [13, 1], [13, 2], [14, 2], [14, 3], [15, 3], [15, 5], [16, 5],
  [16, 11], [15, 11], [15, 13], [14, 13], [14, 14], [13, 14], [13, 15], [11, 15], [11, 16], [5, 16],
  [5, 15], [3, 15], [3, 14], [2, 14], [2, 13], [1, 13], [1, 11], [0, 11], [0, 5], [1, 5],
  [1, 3], [2, 3], [2, 2], [3, 2], [3, 1], [5, 1],
];
const CIRCLE: CSSProperties = { clipPath: `polygon(${ROUND.map(([x, y]) => `${x * 6.25}% ${y * 6.25}%`).join(",")})` };

// Blocks and circles keep the stepped bevel of the Pixel card along their bottom edge. Lines are too
// thin for one.
const BEVEL = "inset-shadow-black/6 dark:inset-shadow-black/50";

const SHAPES: Record<Shape, string> = {
  text: "@container grid w-72 max-w-full gap-3",
  rect: FILL + " " + BEVEL + " inset-shadow-[0_-4px_0_0] h-32 w-72 max-w-full",
  circle: FILL + " " + BEVEL + " inset-shadow-[0_-3px_0_0] size-12 shrink-0",
};

// The lit block: the faint ink again on top, so it is a step brighter on dark pages and deeper on light.
// Reduced motion hides it with CSS rather than leaving it out, so the server and the browser draw the
// same markup.
const CELL = "pointer-events-none absolute inset-y-0 left-0 bg-black/8 dark:bg-white/8 motion-reduce:hidden";

const join = (...parts: Array<string | false | undefined>) => parts.filter(Boolean).join(" ");

const pick = <T extends string>(value: T | undefined, allowed: readonly T[], fallback: T): T =>
  value && allowed.includes(value) ? value : fallback;

const countOf = (lines: number) => (Number.isFinite(lines) ? Math.min(12, Math.max(1, Math.round(lines))) : 1);

// One step every 220ms, the slow motion speed and the same beat the lines of other skins keep: eight
// cells across, then four steps of rest before the next walk.
const STEP = 220;
const CELLS = 8;
const REST = 4;

// Which cell is lit at this moment, or none. Every shape reads one clock, so a line added later
// still walks in step with the lines above it. All start at rest; each line sets off one step after the
// line above.
const cellAt = (ms: number, delay: number, cells: number) => {
  const since = ms - (REST + delay) * STEP;
  if (since < 0) return -1;
  const step = Math.floor((since % ((cells + REST) * STEP)) / STEP);
  return step < cells ? step : -1;
};

// On text the cell is measured against the whole block, so every line steps through the same columns.
// It moves by its own width, one whole cell per step.
function Cell({ time, delay, cells, unit }: { time: MotionValue<number>; delay: number; cells: number; unit: "cqw" | "%" }) {
  const x = useTransform(time, (ms) => {
    const step = cellAt(ms, delay, cells);
    // Past the right end while resting, so nothing is lit.
    return `${(step < 0 ? cells : step) * 100}%`;
  });
  return <motion.span aria-hidden="true" className={CELL} style={{ x, width: `${100 / cells}${unit}` }} />;
}

export function Skeleton({ shape, lines = 1, animated = true, label = "Loading", className, ...rest }: SkeletonProps) {
  const kind = pick(shape, ["text", "rect", "circle"], "text");
  const count = kind === "text" ? countOf(lines) : 0;
  const time = useTime();
  const style = kind === "rect" ? notch(4) : kind === "circle" ? CIRCLE : undefined;
  return (
    <div
      {...rest}
      role={label ? "status" : undefined}
      aria-hidden={label ? undefined : true}
      className={join(SHAPES[kind], className)}
      style={style ? { ...style, ...rest.style } : rest.style}
    >
      {kind === "text"
        ? Array.from({ length: count }, (_, i) => (
            <span key={i} aria-hidden="true" className={join(FILL, "h-3", count > 1 && i === count - 1 ? "w-3/5" : "w-full")} style={notch(3)}>
              {animated && <Cell time={time} delay={i} cells={CELLS} unit="cqw" />}
            </span>
          ))
        : animated && <Cell time={time} delay={0} cells={kind === "circle" ? 4 : CELLS} unit="%" />}
      {label && <span className="sr-only">{label}</span>}
    </div>
  );
}
