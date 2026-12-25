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
 * Neumorph: a groove pressed into the page, like the Neumorph progress, filled with your colour up to a
 * soft raised thumb like the Neumorph switch's. Light comes from the upper left, so the groove is shaded
 * at the top left and the thumb at the lower right. While you drag, the thumb sinks a little closer to
 * the page. Shadows are only white and black.
 */
const LABEL =
  "text-sm font-medium text-sk-ink";

const VALUE =
  "ml-auto font-sk-mono text-xs text-sk-muted tabular-nums";

// The area that takes the pointer: taller than the track so it is easy to grab. It sets the light.
const CONTROL =
  "relative flex w-full cursor-pointer touch-none items-center select-none data-disabled:cursor-not-allowed " +
  "[--nm-lit:color-mix(in_oklab,white_90%,transparent)] [--nm-shade:color-mix(in_oklab,black_20%,transparent)] " +
  "dark:[--nm-lit:color-mix(in_oklab,white_7%,transparent)] dark:[--nm-shade:color-mix(in_oklab,black_80%,transparent)]";

const TRACK =
  "relative w-full rounded-full bg-sk-surface dark:bg-sk-raised " +
  // A thin groove holds little shade, so a hairline rim marks its edge on a pale page. The rim is a layer
  // of the same shadow list, so it never replaces the groove's shade.
  "[--nm-rim:color-mix(in_oklab,black_6%,transparent)] dark:[--nm-rim:transparent] " +
  "[box-shadow:inset_0_0_0_1px_var(--nm-rim),inset_2px_2px_3px_var(--nm-shade),inset_-1px_-1px_2px_var(--nm-lit)]";

// The fill is still pressed in, so it keeps the groove's shade along its top.
const FILL =
  "rounded-full bg-sk-indicator [box-shadow:inset_2px_2px_3px_color-mix(in_oklab,black_25%,transparent)]";

// The thumb holds the focusable input, so the ring follows keyboard focus inside it.
// Its ::after reaches past the edges so the target is at least 40px on touch screens.
const THUMB =
  "rounded-full bg-sk-surface outline-sk-ring has-focus-visible:outline-2 has-focus-visible:outline-offset-2 " +
  "bg-[image:linear-gradient(145deg,white,color-mix(in_oklab,black_7%,transparent))] " +
  "[box-shadow:3px_3px_6px_var(--nm-shade),-2px_-2px_4px_var(--nm-lit)] dark:bg-sk-overlay " +
  "dark:bg-[image:linear-gradient(145deg,color-mix(in_oklab,white_10%,transparent),color-mix(in_oklab,black_20%,transparent))] " +
  "transition-shadow duration-(--sk-motion-fast) ease-sk-out after:absolute after:-inset-2.5 after:rounded-full " +
  "data-dragging:[box-shadow:1px_1px_3px_var(--nm-shade),-1px_-1px_2px_var(--nm-lit)]";

const SIZES: Record<Size, { control: string; track: string; thumb: string; text: string }> = {
  sm: { control: "h-7", track: "h-3", thumb: "size-[18px]", text: "text-[13px]" },
  md: { control: "h-8", track: "h-3.5", thumb: "size-[22px]", text: "text-sm" },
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
