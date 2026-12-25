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
 * Pixel: a notched track drawn with four flat shadows, one per side, like the Pixel switch, filled with
 * your colour up to a notched block of a thumb with a stepped bevel. The thumb tints while you drag it,
 * fading rather than stepping, and nothing moves on its own. The label and value are set in a pixel font
 * read from --sk-skin-font, falling back to the monospace font.
 */
const FONT = "[--sk-skin-font:'Geist_Pixel',var(--sk-font-mono)] font-[family-name:var(--sk-skin-font)] font-normal";

const LABEL =
  FONT + " text-sm text-sk-ink";

const VALUE =
  FONT + " ml-auto text-xs text-sk-muted tabular-nums";

// The area that takes the pointer: taller than the track so it is easy to grab. The side margins keep
// the frame and the thumb inside the slider's width.
const CONTROL =
  "relative mx-[3px] flex cursor-pointer touch-none items-center select-none data-disabled:cursor-not-allowed";

const TRACK =
  "relative w-full bg-sk-well shadow-[0_-3px_0_0,0_3px_0_0,-3px_0_0_0,3px_0_0_0] shadow-sk-ink " +
  "inset-shadow-[0_2px_0_0] inset-shadow-black/12 dark:inset-shadow-black/40";

// A stepped bevel along the bottom of the fill, like the Pixel button.
const FILL =
  "bg-sk-indicator inset-shadow-[0_-2px_0_0] inset-shadow-black/30";

// The thumb holds the focusable input, so the ring follows keyboard focus inside it; the ring clears
// the thumb's frame. Its ::after reaches past the edges so the target is at least 40px on touch screens.
const THUMB =
  "bg-sk-surface shadow-[0_-3px_0_0,0_3px_0_0,-3px_0_0_0,3px_0_0_0] shadow-sk-ink " +
  "inset-shadow-[0_-3px_0_0] inset-shadow-black/20 dark:bg-sk-overlay dark:inset-shadow-black/40 " +
  "outline-sk-ring has-focus-visible:outline-2 has-focus-visible:outline-offset-[5px] " +
  "after:absolute after:-inset-2.5 transition-colors duration-(--sk-motion-fast) ease-sk-out " +
  "data-dragging:bg-sk-hue-100 dark:data-dragging:bg-sk-hue-900";

const SIZES: Record<Size, { control: string; track: string; thumb: string; text: string }> = {
  sm: { control: "h-7", track: "h-2", thumb: "h-4 w-3", text: "text-[13px]" },
  md: { control: "h-8", track: "h-2.5", thumb: "h-5 w-3.5", text: "text-sm" },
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
