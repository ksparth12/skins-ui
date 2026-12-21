"use client";

import { Progress as BaseProgress } from "@base-ui/react/progress";
import type { ComponentPropsWithRef } from "react";

export type ProgressProps = Omit<ComponentPropsWithRef<typeof BaseProgress.Root>, "className" | "children"> & {
  /** How far along it is, from 0 to 100. */
  value?: number;
  /** Says what is in progress. Without one, pass aria-label. */
  label?: string;
  /** Shows the percentage beside the label. */
  showValue?: boolean;
  className?: string;
};

/*
 * Glass: a frosted tube that blurs what is behind it, with a glossy bar of tinted glass inside. The bar is
 * your colour, a little see-through so the backdrop still shows, with a soft sheen along its top. Like the
 * Glass switch, it reads on any backdrop.
 *
 * The tube and the bar are one shape: the bar sits 3px in from every edge of the tube, so both ends are
 * the same round cap. Base UI sets the bar's height inline, to the tube's full height, so the bar takes
 * the tube's inner height back with `h-full!`.
 */
const LABEL =
  "text-sm font-medium text-sk-ink";

const VALUE =
  "font-sk-mono text-xs text-sk-ink/75 tabular-nums";

// A recess in the glass: tinted with your colour, a dark inner edge, a shade along the top and a bright
// lip along the bottom, so the tube reads on a pale backdrop as well as a dark one.
const TRACK =
  "relative h-3.5 overflow-hidden rounded-full p-[3px] backdrop-blur-md backdrop-saturate-150 " +
  "bg-sk-hue-900/10 inset-ring inset-ring-sk-hue-950/15 inset-shadow-[0_1px_2px_0] inset-shadow-sk-hue-950/20 " +
  "shadow-[0_1px_0_0] shadow-white/70 " +
  "dark:bg-black/45 dark:inset-ring-white/12 dark:inset-shadow-black/40 dark:shadow-white/8";

// The bar's width follows the value; it is the one place a width is allowed to move. It never gets
// shorter than a short round bar, so a low value never shrinks to a sliver.
const FILL =
  "relative h-full! min-w-3 overflow-hidden rounded-full bg-sk-indicator/85 " +
  "inset-ring inset-ring-white/20 shadow-[0_0_6px_-1px] shadow-sk-indicator/45 " +
  "transition-[width] duration-(--sk-motion-slow) ease-sk-out motion-reduce:transition-none " +
  // The sheen: light on the upper half of the bar, fading out before the middle.
  "before:pointer-events-none before:absolute before:inset-x-0 before:top-0 before:h-1/2 " +
  "before:bg-linear-to-b before:from-white/45 before:to-transparent " +
  // In dark mode the backdrop is often deep in your colour, so the tube is smoked and the glass is one step brighter.
  "dark:bg-sk-hue-500 dark:inset-ring-white/30 dark:shadow-sk-hue-500/40";

const join = (...parts: Array<string | false | undefined>) => parts.filter(Boolean).join(" ");

export function Progress({ value = 0, label, showValue = false, className, ...rest }: ProgressProps) {
  const clamped = Math.min(100, Math.max(0, value));
  return (
    <BaseProgress.Root {...rest} value={clamped} className={join("grid w-72 max-w-full gap-2.5", className)}>
      {(label || showValue) && (
        <div className="flex items-baseline justify-between gap-4">
          {label && <BaseProgress.Label className={LABEL}>{label}</BaseProgress.Label>}
          {showValue && <BaseProgress.Value className={join(VALUE, "ml-auto")} />}
        </div>
      )}
      <BaseProgress.Track className={TRACK}>
        {/* At 0 there is nothing to show yet, so the bar waits out of sight. */}
        <BaseProgress.Indicator className={join(FILL, clamped === 0 && "invisible")} />
      </BaseProgress.Track>
    </BaseProgress.Root>
  );
}
