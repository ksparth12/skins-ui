"use client";

import { Slider as BaseSlider } from "@base-ui/react/slider";
import type { ComponentPropsWithRef } from "react";

type Size = "sm" | "md";

export type SliderProps = Omit<
  ComponentPropsWithRef<typeof BaseSlider.Root>,
  "className" | "children" | "value" | "defaultValue" | "onValueChange"
> & {
  /** Says what the number is for. Without one, pass aria-label. */
  label?: string;
  /** The value, when you control it. Pair it with onValueChange. */
  value?: number;
  /** The value when it first renders. */
  defaultValue?: number;
  /** Called with the new value while it moves. */
  onValueChange?: (value: number) => void;
  /** The lowest value. */
  min?: number;
  /** The highest value. */
  max?: number;
  /** How far one arrow key press moves it. */
  step?: number;
  /** Shows the current value beside the label. */
  showValue?: boolean;
  /** Dims it and blocks interaction. */
  disabled?: boolean;
  /** Small or medium. The thumb and label grow with it. */
  size?: Size;
  className?: string;
};

/*
 * Glass: a frosted recess that blurs what is behind it, filled with a bar of tinted glass up to a glossy
 * bead of a thumb, so the backdrop still shows through.
 */
const LABEL =
  "text-sm font-medium text-sk-ink";

const VALUE =
  "ml-auto font-sk-mono text-xs text-sk-ink/75 tabular-nums";

// The area that takes the pointer: taller than the track so it is easy to grab.
const CONTROL =
  "relative flex w-full cursor-pointer touch-none items-center select-none data-disabled:cursor-not-allowed";

// A recess in the glass, like the Glass progress tube: tinted with your colour, a dark inner edge, a shade
// along the top and a bright lip along the bottom, so it reads on a pale backdrop as well as a deep one.
const TRACK =
  "relative w-full rounded-full backdrop-blur-md backdrop-saturate-150 bg-sk-hue-900/10 inset-ring " +
  "inset-ring-sk-hue-950/15 inset-shadow-[0_1px_2px_0] inset-shadow-sk-hue-950/20 shadow-[0_1px_0_0] shadow-white/70 " +
  "dark:bg-black/45 dark:inset-ring-white/12 dark:inset-shadow-black/40 dark:shadow-white/8";

// A bar of tinted glass with a soft sheen along its top. In the dark the backdrop is often deep in your
// colour, so the recess is smoked and the glass is one step brighter, like the Glass progress.
const FILL =
  "overflow-hidden rounded-full bg-sk-indicator/85 inset-ring inset-ring-white/20 " +
  "before:pointer-events-none before:absolute before:inset-x-0 before:top-0 before:h-1/2 " +
  "before:bg-linear-to-b before:from-white/45 before:to-transparent " +
  "dark:bg-sk-hue-500 dark:inset-ring-white/30";

// The thumb holds the focusable input, so the ring follows keyboard focus inside it.
// Its ::after reaches past the edges so the target is at least 40px on touch screens.
const THUMB =
  "rounded-full bg-linear-to-b from-white to-white/80 inset-ring inset-ring-white " +
  "shadow-[0_1px_3px_0,0_4px_8px_-4px] shadow-black/35 outline-sk-ring has-focus-visible:outline-2 " +
  "has-focus-visible:outline-offset-2 after:absolute after:-inset-2.5 after:rounded-full";

const SIZES: Record<Size, { control: string; track: string; thumb: string; text: string }> = {
  sm: { control: "h-6", track: "h-1.5", thumb: "size-4", text: "text-[13px]" },
  md: { control: "h-7", track: "h-2", thumb: "size-5", text: "text-sm" },
};

const join = (...parts: Array<string | false | undefined>) => parts.filter(Boolean).join(" ");

export function Slider({
  label,
  value,
  defaultValue = 50,
  onValueChange,
  min = 0,
  max = 100,
  step = 1,
  showValue = false,
  disabled = false,
  size,
  className,
  "aria-label": ariaLabel,
  ...rest
}: SliderProps) {
  const s = SIZES[size === "sm" ? "sm" : "md"];
  return (
    <BaseSlider.Root
      {...rest}
      value={value}
      defaultValue={defaultValue}
      onValueChange={(next) => onValueChange?.(next as number)}
      min={min}
      max={Math.max(min, max)}
      step={step > 0 ? step : 1}
      disabled={disabled}
      className={join("grid w-72 max-w-full gap-2 data-disabled:opacity-45", s.text, className)}
    >
      {(label || showValue) && (
        <div className="flex items-baseline justify-between gap-4">
          {label && <BaseSlider.Label className={LABEL}>{label}</BaseSlider.Label>}
          {showValue && <BaseSlider.Value className={VALUE} />}
        </div>
      )}
      <BaseSlider.Control className={join(CONTROL, s.control)}>
        <BaseSlider.Track className={join(TRACK, s.track)}>
          <BaseSlider.Indicator className={FILL} />
          <BaseSlider.Thumb aria-label={label ? undefined : ariaLabel} className={join(THUMB, s.thumb)} />
        </BaseSlider.Track>
      </BaseSlider.Control>
    </BaseSlider.Root>
  );
}
