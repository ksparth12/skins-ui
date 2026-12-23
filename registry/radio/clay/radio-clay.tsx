"use client";

import { Radio } from "@base-ui/react/radio";
import { RadioGroup as BaseRadioGroup } from "@base-ui/react/radio-group";
import { useId, type ComponentPropsWithRef } from "react";

type Size = "sm" | "md";
type Orientation = "vertical" | "horizontal";

export type RadioGroupProps = Omit<
  ComponentPropsWithRef<typeof BaseRadioGroup>,
  "className" | "value" | "defaultValue" | "onValueChange" | "children"
> & {
  /** The choices, in order. Two to six work best. */
  options?: string[];
  /** The visible name of the group. Without one, pass aria-label. */
  label?: string;
  /** The picked choice, when you control it. Pair it with onValueChange. */
  value?: string;
  /** The choice picked when it first renders. None if you leave it out. */
  defaultValue?: string;
  /** Called with the new choice whenever it changes. */
  onValueChange?: (value: string) => void;
  /** A column of choices, or a row that wraps. */
  orientation?: Orientation;
  /** Dims every choice and blocks interaction. */
  disabled?: boolean;
  /** Small or medium. The labels grow with it. */
  size?: Size;
  className?: string;
};

/*
 * Clay: soft round hollows in a tint of your colour, shaded inside along the top, like the Clay switch's
 * track. The picked one puffs up in your colour like the Clay button, with a broad highlight, a shade
 * gathering inside along the bottom and a soft shadow below, around a white bead like the switch's
 * thumb. Pressing squeezes it in a little. Under reduced motion nothing scales and the bead only fades.
 */
const GROUP_LABEL =
  "text-sm font-semibold text-sk-ink group-data-disabled/radio:opacity-45";

const ITEM =
  "inline-flex cursor-pointer items-start gap-3 font-medium text-sk-ink select-none " +
  "has-data-disabled:cursor-not-allowed has-data-disabled:opacity-45";

// The circle. Its ::after reaches past the edges so the target is at least 40px on touch screens.
const CIRCLE =
  "relative isolate grid shrink-0 cursor-pointer place-items-center rounded-full data-disabled:cursor-not-allowed " +
  "after:absolute after:-inset-2.5 after:rounded-full focus-visible:outline-2 focus-visible:outline-offset-2 " +
  "focus-visible:outline-sk-ring transition-[background-color,box-shadow,scale] duration-(--sk-motion-base) ease-sk-out " +
  "bg-sk-hue-100 inset-shadow-[0_2px_4px_0] inset-shadow-black/15 inset-ring inset-ring-sk-hue-300/70 " +
  "dark:bg-sk-hue-950 dark:inset-shadow-black/50 dark:inset-ring-sk-hue-800/70 " +
  "hover:not-data-disabled:bg-sk-hue-200 dark:hover:not-data-disabled:bg-sk-hue-900 " +
  "active:not-data-disabled:scale-[0.92] motion-reduce:active:not-data-disabled:scale-100 " +
  // The highlight, out of sight until the circle puffs up.
  "before:pointer-events-none before:absolute before:inset-0 before:-z-10 before:rounded-[inherit] " +
  "before:bg-radial-[ellipse_at_30%_0%] before:from-white/40 before:to-transparent before:to-60% " +
  "before:opacity-0 before:transition-opacity before:duration-(--sk-motion-base) " +
  "data-checked:bg-sk-indicator data-checked:inset-ring-transparent data-checked:before:opacity-100 " +
  "data-checked:inset-shadow-[0_-3px_6px_0] data-checked:inset-shadow-black/20 " +
  "data-checked:shadow-[0_5px_10px_-4px] data-checked:shadow-black/40 dark:data-checked:shadow-black/80 " +
  "hover:not-data-disabled:data-checked:bg-sk-indicator";

// The bead in the picked circle, a small white ball shaded underneath. Kept mounted, so the circle never
// changes its content.
const DOT =
  "block rounded-full bg-white inset-shadow-[0_-1px_2px_0] inset-shadow-black/15 shadow-[0_1px_2px_0] " +
  "shadow-black/25 dark:bg-sk-hue-50 transition-[opacity,scale] duration-(--sk-motion-base) ease-sk-out " +
  "data-unchecked:scale-[0.6] data-unchecked:opacity-0 data-unchecked:duration-(--sk-motion-fast-exit) " +
  "motion-reduce:transition-opacity motion-reduce:data-unchecked:scale-100";

const SIZES: Record<Size, { circle: string; dot: string; text: string; gap: string }> = {
  sm: { circle: "mt-px size-[18px]", dot: "size-2", text: "text-[13px]/5", gap: "gap-y-3" },
  md: { circle: "mt-px size-[22px]", dot: "size-2.5", text: "text-sm/6", gap: "gap-y-3.5" },
};

const join = (...parts: Array<string | false | undefined>) => parts.filter(Boolean).join(" ");

export function RadioGroup({
  options = [],
  label,
  value,
  defaultValue,
  onValueChange,
  orientation,
  disabled = false,
  size,
  className,
  ...rest
}: RadioGroupProps) {
  const labelId = useId();
  const s = SIZES[size === "sm" ? "sm" : "md"];
  const row = orientation === "horizontal";
  return (
    <BaseRadioGroup
      aria-labelledby={label ? labelId : undefined}
      {...rest}
      value={value}
      defaultValue={defaultValue}
      onValueChange={(next) => onValueChange?.(next as string)}
      disabled={disabled}
      aria-orientation={row ? "horizontal" : "vertical"}
      className={join("group/radio grid gap-3", s.text, className)}
    >
      {label && (
        <div id={labelId} className={GROUP_LABEL}>
          {label}
        </div>
      )}
      <div className={join("flex", row ? "flex-row flex-wrap gap-x-6" : "flex-col", s.gap)}>
        {options.map((option) => (
          <label key={option} className={ITEM}>
            <Radio.Root value={option} className={join(CIRCLE, s.circle)}>
              <Radio.Indicator keepMounted className={join(DOT, s.dot)} />
            </Radio.Root>
            {option}
          </label>
        ))}
      </div>
    </BaseRadioGroup>
  );
}
