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
 * Chrome: a machined groove, like the Chrome progress, anodised in your colour up to a polished metal
 * knob like the Chrome switch's. Light falls from the top: the groove is shaded at the top and caught by
 * light along its bottom edge, the fill carries a bright bevel, and the knob has the bright and dark bands
 * of turned steel. While you drag, the knob's shadow tightens as it is pressed to the track. Shadows stay
 * neutral.
 */
const LABEL =
  "text-sm font-medium text-sk-ink";

const VALUE =
  "ml-auto font-sk-mono text-xs text-sk-muted tabular-nums";

// The area that takes the pointer: taller than the track so it is easy to grab.
const CONTROL =
  "relative flex w-full cursor-pointer touch-none items-center select-none data-disabled:cursor-not-allowed";

const TRACK =
  "relative w-full rounded-full bg-sk-surface " +
  "bg-[image:linear-gradient(180deg,color-mix(in_oklab,black_18%,transparent),color-mix(in_oklab,black_4%,transparent))] " +
  "[box-shadow:inset_0_1px_2px_color-mix(in_oklab,black_30%,transparent),0_1px_0_color-mix(in_oklab,white_80%,transparent)] " +
  "dark:bg-sk-raised " +
  "dark:[box-shadow:inset_0_1px_2px_color-mix(in_oklab,black_70%,transparent),0_1px_0_color-mix(in_oklab,white_8%,transparent)]";

const FILL =
  "rounded-full bg-sk-accent " +
  "bg-[image:linear-gradient(180deg,color-mix(in_oklab,white_38%,transparent),color-mix(in_oklab,white_6%,transparent)_45%,color-mix(in_oklab,black_16%,transparent)_58%,color-mix(in_oklab,white_10%,transparent))] " +
  "[box-shadow:inset_0_1px_0_color-mix(in_oklab,white_50%,transparent),0_0_0_1px_color-mix(in_oklab,black_25%,transparent)]";

// The thumb holds the focusable input, so the ring follows keyboard focus inside it.
// Its ::after reaches past the edges so the target is at least 40px on touch screens.
const THUMB =
  "rounded-full outline-sk-ring has-focus-visible:outline-2 has-focus-visible:outline-offset-2 " +
  "bg-[image:linear-gradient(180deg,white,color-mix(in_oklab,black_14%,white)_45%,color-mix(in_oklab,black_28%,white)_55%,white)] " +
  "[box-shadow:inset_0_1px_0_white,0_0_0_1px_color-mix(in_oklab,black_22%,transparent),0_2px_4px_color-mix(in_oklab,black_30%,transparent)] " +
  "transition-shadow duration-(--sk-motion-fast) ease-sk-out after:absolute after:-inset-2.5 after:rounded-full " +
  "data-dragging:[box-shadow:inset_0_1px_0_white,0_0_0_1px_color-mix(in_oklab,black_28%,transparent),0_1px_2px_color-mix(in_oklab,black_35%,transparent)]";

const SIZES: Record<Size, { control: string; track: string; thumb: string; text: string }> = {
  sm: { control: "h-6", track: "h-2", thumb: "size-4", text: "text-[13px]" },
  md: { control: "h-7", track: "h-2.5", thumb: "size-5", text: "text-sm" },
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
