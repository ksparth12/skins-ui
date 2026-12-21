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
 * Brutal: a chunky track with a thick ink outline and a hard ink shadow, filled with your colour up to
 * a solid ink block of a thumb. Nothing glides: the thumb follows your hand exactly.
 */
const LABEL =
  "text-xs font-extrabold tracking-[0.08em] text-sk-ink uppercase";

const VALUE =
  "ml-auto font-sk-mono text-xs text-sk-muted tabular-nums";

// The area that takes the pointer: taller than the track so it is easy to grab.
const CONTROL =
  "relative flex w-full cursor-pointer touch-none items-center select-none data-disabled:cursor-not-allowed";

const TRACK =
  "relative w-full border-2 border-sk-ink bg-sk-surface shadow-[3px_3px_0_0_var(--sk-ink)]";

const FILL =
  "bg-sk-indicator";

// The thumb holds the focusable input, so the ring follows keyboard focus inside it.
// Its ::after reaches past the edges so the target is at least 40px on touch screens.
const THUMB =
  "bg-sk-ink outline-sk-ring has-focus-visible:outline-2 has-focus-visible:outline-offset-2 " +
  "after:absolute after:-inset-2.5";

const SIZES: Record<Size, { control: string; track: string; thumb: string; text: string }> = {
  sm: { control: "h-7", track: "h-3", thumb: "h-5 w-3", text: "text-[13px]" },
  md: { control: "h-8", track: "h-4", thumb: "h-6 w-3.5", text: "text-sm" },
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
