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
 * Brutal: a wireframe. Square shapes in a thick ink outline, filled with ink hatching drawn at an
 * angle, like boxes on a sketch waiting for content. Only the hatching breathes; the outline stays
 * solid. Lines of text breathe as one wave from top to bottom, a beat apart. Reduced motion holds it still.
 * Put aria-busy on the region that is loading; the skeleton itself only says "Loading" once.
 */
const BOX = "relative block overflow-hidden border-2 border-sk-ink bg-sk-surface";

// The hatching is the ink at a low strength, so it reads the same on light and dark.
const HATCH =
  "absolute inset-0 bg-[repeating-linear-gradient(135deg,color-mix(in_oklab,var(--sk-ink)_24%,transparent)_0_1.5px,transparent_1.5px_7px)]";

const SHAPES: Record<Shape, string> = {
  text: "grid w-72 max-w-full gap-2",
  rect: BOX + " h-32 w-72 max-w-full",
  circle: BOX + " size-12 shrink-0 rounded-full",
};

const PULSE = "animate-pulse motion-reduce:animate-none";

const join = (...parts: Array<string | false | undefined>) => parts.filter(Boolean).join(" ");

const pick = <T extends string>(value: T | undefined, allowed: readonly T[], fallback: T): T =>
  value && allowed.includes(value) ? value : fallback;

const countOf = (lines: number) => (Number.isFinite(lines) ? Math.min(12, Math.max(1, Math.round(lines))) : 1);

// Each line breathes one beat after the line above it.
const beat = (i: number): CSSProperties => ({ animationDelay: `calc(var(--sk-motion-slow) * ${i})` });

function Hatch({ animated, index = 0 }: { animated: boolean; index?: number }) {
  return <span aria-hidden="true" className={join(HATCH, animated && PULSE)} style={animated ? beat(index) : undefined} />;
}

function Line({ index, last, animated }: { index: number; last: boolean; animated: boolean }) {
  const ref = useRef<HTMLSpanElement>(null);
  // A line added while the others are breathing joins their wave instead of starting one of its own.
  useLayoutEffect(() => {
    const line = ref.current;
    const lead = line?.parentElement?.firstElementChild;
    if (!line || !lead || lead === line) return;
    const start = lead.getAnimations({ subtree: true })[0]?.startTime;
    if (start == null) return;
    for (const animation of line.getAnimations({ subtree: true })) animation.startTime = start;
  }, [animated]);
  return (
    <span ref={ref} aria-hidden="true" className={join(BOX, "h-4", last ? "w-3/5" : "w-full")}>
      <Hatch animated={animated} index={index} />
    </span>
  );
}

export function Skeleton({ shape, lines = 1, animated = true, label = "Loading", className, ...rest }: SkeletonProps) {
  const kind = pick(shape, ["text", "rect", "circle"], "text");
  const count = kind === "text" ? countOf(lines) : 0;
  return (
    <div {...rest} role={label ? "status" : undefined} aria-hidden={label ? undefined : true} className={join(SHAPES[kind], className)}>
      {kind === "text" ? (
        Array.from({ length: count }, (_, i) => <Line key={i} index={i} last={count > 1 && i === count - 1} animated={animated} />)
      ) : (
        <Hatch animated={animated} />
      )}
      {label && <span className="sr-only">{label}</span>}
    </div>
  );
}
