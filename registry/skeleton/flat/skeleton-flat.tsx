"use client";

import { useLayoutEffect, useRef, type ComponentPropsWithRef, type CSSProperties } from "react";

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
 * Flat: soft neutral shapes in a faint tint that breathe slowly in and out. Lines are rounded bars,
 * blocks take the card radius. Lines of text breathe as one slow wave from top to bottom, a beat apart,
 * so the paragraph reads as filling in. Reduced motion holds them still.
 * Put aria-busy on the region that is loading; the skeleton itself only says "Loading" once.
 */
const FILL = "bg-black/7 dark:bg-white/10";

const SHAPES: Record<Shape, string> = {
  text: "grid w-72 max-w-full gap-3",
  rect: "block h-32 w-72 max-w-full rounded-2xl " + FILL,
  circle: "block size-12 shrink-0 rounded-full " + FILL,
};

const PULSE = "animate-pulse motion-reduce:animate-none";

const join = (...parts: Array<string | false | undefined>) => parts.filter(Boolean).join(" ");

const pick = <T extends string>(value: T | undefined, allowed: readonly T[], fallback: T): T =>
  value && allowed.includes(value) ? value : fallback;

const countOf = (lines: number) => (Number.isFinite(lines) ? Math.min(12, Math.max(1, Math.round(lines))) : 1);

// Each line breathes one beat after the line above it.
const beat = (i: number): CSSProperties => ({ animationDelay: `calc(var(--sk-motion-slow) * ${i})` });

function Line({ index, last, animated }: { index: number; last: boolean; animated: boolean }) {
  const ref = useRef<HTMLSpanElement>(null);
  // A line added while the others are breathing joins their wave instead of starting one of its own.
  useLayoutEffect(() => {
    const line = ref.current;
    const lead = line?.parentElement?.firstElementChild;
    if (!line || !lead || lead === line) return;
    const start = lead.getAnimations()[0]?.startTime;
    if (start == null) return;
    for (const animation of line.getAnimations()) animation.startTime = start;
  }, [animated]);
  return (
    <span
      ref={ref}
      aria-hidden="true"
      className={join("block h-3 rounded-full", FILL, last ? "w-3/5" : "w-full", animated && PULSE)}
      style={animated ? beat(index) : undefined}
    />
  );
}

export function Skeleton({ shape, lines = 1, animated = true, label = "Loading", className, ...rest }: SkeletonProps) {
  const kind = pick(shape, ["text", "rect", "circle"], "text");
  const count = kind === "text" ? countOf(lines) : 0;
  return (
    <div
      {...rest}
      role={label ? "status" : undefined}
      aria-hidden={label ? undefined : true}
      className={join(SHAPES[kind], kind !== "text" && animated && PULSE, className)}
    >
      {Array.from({ length: count }, (_, i) => (
        <Line key={i} index={i} last={count > 1 && i === count - 1} animated={animated} />
      ))}
      {label && <span className="sr-only">{label}</span>}
    </div>
  );
}
