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
 * Neumorph: soft grooves pressed into the page, where the text, picture or avatar will sit. Light comes
 * from the upper left, so each groove is shaded at the top left and catches light at the lower right.
 * While loading the grooves slowly press deeper and ease back, line after line from the top, as if the
 * page were being written into. Reduced motion holds them still at their deepest. Shadows are only
 * white and black.
 * Put aria-busy on the region that is loading; the skeleton itself only says "Loading" once.
 */
// A groove is mostly soft shade, so it also takes a crisp line where its upper left edge drops away and
// a lit rim where light catches its lower right lip. They keep it readable on a plain white page and
// on a deep dark one.
const LIGHT =
  "[--nm-lit:color-mix(in_oklab,white_90%,transparent)] [--nm-shade:color-mix(in_oklab,black_18%,transparent)] " +
  "[--nm-edge:color-mix(in_oklab,black_26%,transparent)] [--nm-rim:white] " +
  "dark:[--nm-lit:color-mix(in_oklab,white_6%,transparent)] dark:[--nm-shade:color-mix(in_oklab,black_80%,transparent)] " +
  "dark:[--nm-edge:color-mix(in_oklab,black_70%,transparent)] dark:[--nm-rim:color-mix(in_oklab,white_32%,transparent)]";

const GROOVE = "relative block bg-sk-surface dark:bg-sk-raised";

const SHAPES: Record<Shape, string> = {
  text: LIGHT + " grid w-72 max-w-full gap-3",
  rect: LIGHT + " " + GROOVE + " h-32 w-72 max-w-full rounded-[18px]",
  circle: LIGHT + " " + GROOVE + " size-12 shrink-0 rounded-full",
};

// The resting press, the same depth as the Neumorph progress track and the well of the Neumorph frame.
const PRESS: Record<Shape, string> = {
  text: "[box-shadow:inset_1px_1px_0_var(--nm-edge),inset_-1px_-1px_0_var(--nm-rim),inset_2px_2px_5px_var(--nm-shade),inset_-2px_-2px_5px_var(--nm-lit)]",
  rect: "[box-shadow:inset_1px_1px_0_var(--nm-edge),inset_-1px_-1px_0_var(--nm-rim),inset_3px_3px_8px_var(--nm-shade),inset_-3px_-3px_8px_var(--nm-lit)]",
  circle: "[box-shadow:inset_1px_1px_0_var(--nm-edge),inset_-1px_-1px_0_var(--nm-rim),inset_3px_3px_8px_var(--nm-shade),inset_-3px_-3px_8px_var(--nm-lit)]",
};

// A second, deeper press laid over the first. Only its opacity moves, so the groove sinks and rises
// without anything changing size.
const DEEPER: Record<Shape, string> = {
  text: "[box-shadow:inset_2px_2px_4px_var(--nm-shade)]",
  rect: "[box-shadow:inset_4px_4px_10px_var(--nm-shade)]",
  circle: "[box-shadow:inset_3px_3px_7px_var(--nm-shade)]",
};

const PULSE = "animate-pulse motion-reduce:animate-none";

const join = (...parts: Array<string | false | undefined>) => parts.filter(Boolean).join(" ");

const pick = <T extends string>(value: T | undefined, allowed: readonly T[], fallback: T): T =>
  value && allowed.includes(value) ? value : fallback;

const countOf = (lines: number) => (Number.isFinite(lines) ? Math.min(12, Math.max(1, Math.round(lines))) : 1);

// Each line presses one beat after the line above it.
const beat = (i: number): CSSProperties => ({ animationDelay: `calc(var(--sk-motion-slow) * ${i})` });

function Depth({ kind, animated, index = 0 }: { kind: Shape; animated: boolean; index?: number }) {
  return (
    <span
      aria-hidden="true"
      className={join("pointer-events-none absolute inset-0 rounded-[inherit]", DEEPER[kind], animated && PULSE)}
      style={animated ? beat(index) : undefined}
    />
  );
}

function Line({ index, last, animated }: { index: number; last: boolean; animated: boolean }) {
  const ref = useRef<HTMLSpanElement>(null);
  // A line added while the others are moving joins their wave instead of starting one of its own.
  useLayoutEffect(() => {
    const line = ref.current;
    const lead = line?.parentElement?.firstElementChild;
    if (!line || !lead || lead === line) return;
    const start = lead.getAnimations({ subtree: true })[0]?.startTime;
    if (start == null) return;
    for (const animation of line.getAnimations({ subtree: true })) animation.startTime = start;
  }, [animated]);
  return (
    <span ref={ref} aria-hidden="true" className={join(GROOVE, "h-3 rounded-full", PRESS.text, last ? "w-3/5" : "w-full")}>
      <Depth kind="text" animated={animated} index={index} />
    </span>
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
      className={join(SHAPES[kind], kind !== "text" && PRESS[kind], className)}
    >
      {kind === "text" ? (
        Array.from({ length: count }, (_, i) => <Line key={i} index={i} last={count > 1 && i === count - 1} animated={animated} />)
      ) : (
        <Depth kind={kind} animated={animated} />
      )}
      {label && <span className="sr-only">{label}</span>}
    </div>
  );
}
