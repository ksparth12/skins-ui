"use client";

import { motion, useReducedMotion } from "motion/react";
import type { ComponentPropsWithRef } from "react";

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
 * Glass: frosted panes that blur what is behind them. In light they are pressed into the glass like the
 * track of the Glass switch: milky, with a soft shade under the top edge. In the dark they are lit panes
 * like the chosen segment of the Glass segmented control, so they show on a deep backdrop and on a plain
 * dark page alike. A soft band of light passes across them now and then, the way light slides over glass.
 * Under reduced motion the band is never drawn and the panes stay still.
 * Put aria-busy on the region that is loading; the skeleton itself only says "Loading" once.
 */
const PANE =
  "relative isolate block overflow-hidden backdrop-blur-md backdrop-saturate-150 " +
  "bg-white/55 inset-ring inset-ring-white/70 inset-shadow-[0_1px_2px_0] inset-shadow-black/14 " +
  "shadow-[0_0_0_1px] shadow-black/4 " +
  "dark:bg-white/22 dark:backdrop-saturate-100 dark:inset-ring-white/22 dark:inset-shadow-[0_1px_0_0] dark:inset-shadow-white/30 " +
  "dark:shadow-[0_1px_2px_0] dark:shadow-black/30";

const SHAPES: Record<Shape, string> = {
  text: "@container grid w-72 max-w-full gap-3",
  rect: PANE + " h-32 w-72 max-w-full rounded-2xl",
  circle: PANE + " size-12 shrink-0 rounded-full",
};

// The band is half as wide as the shape, with a clear edge on both sides, so it never shows a seam.
// On text lines it is measured against the whole block, so one band sweeps every line at one pace.
const BAND =
  "pointer-events-none absolute inset-y-0 left-0 bg-linear-to-r from-transparent via-white/60 to-transparent " +
  "dark:via-white/20 motion-reduce:hidden";

const join = (...parts: Array<string | false | undefined>) => parts.filter(Boolean).join(" ");

const pick = <T extends string>(value: T | undefined, allowed: readonly T[], fallback: T): T =>
  value && allowed.includes(value) ? value : fallback;

const countOf = (lines: number) => (Number.isFinite(lines) ? Math.min(12, Math.max(1, Math.round(lines))) : 1);

// It starts out of sight on the left, crosses at an even pace, then rests before the next pass.
const PASS = { duration: 1.4, ease: "easeInOut", repeat: Infinity, repeatDelay: 0.6 } as const;

function Band({ lines }: { lines: boolean }) {
  return lines ? (
    <motion.span aria-hidden="true" className={join(BAND, "w-[50cqw]")} initial={{ x: "-50cqw" }} animate={{ x: "100cqw" }} transition={PASS} />
  ) : (
    <motion.span aria-hidden="true" className={join(BAND, "w-1/2")} initial={{ x: "-100%" }} animate={{ x: "200%" }} transition={PASS} />
  );
}

export function Skeleton({ shape, lines = 1, animated = true, label = "Loading", className, ...rest }: SkeletonProps) {
  const kind = pick(shape, ["text", "rect", "circle"], "text");
  const count = kind === "text" ? countOf(lines) : 0;
  const reduce = useReducedMotion();
  const moving = animated && !reduce;
  return (
    <div {...rest} role={label ? "status" : undefined} aria-hidden={label ? undefined : true} className={join(SHAPES[kind], className)}>
      {kind === "text"
        ? Array.from({ length: count }, (_, i) => (
            <span key={i} aria-hidden="true" className={join(PANE, "h-3 rounded-full", count > 1 && i === count - 1 ? "w-3/5" : "w-full")}>
              {moving && <Band lines />}
            </span>
          ))
        : moving && <Band lines={false} />}
      {label && <span className="sr-only">{label}</span>}
    </div>
  );
}
