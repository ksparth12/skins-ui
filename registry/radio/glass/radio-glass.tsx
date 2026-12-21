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
 * Glass: small frosted circles that blur what is behind them, lit by a bright rim. The picked one tints
 * with your colour and holds a glossy bead that grows in from the centre; with reduced motion it only fades.
 * The bead is always there and only fades, so nothing beside the circle moves.
 */
const GROUP_LABEL =
  "text-sm font-medium text-sk-ink group-data-disabled/radio:opacity-45";

const ITEM =
  "inline-flex cursor-pointer items-start gap-3 font-medium text-sk-ink select-none " +
  "has-data-disabled:cursor-not-allowed has-data-disabled:opacity-45";

// The circle. A fine edge in a deep shade of your colour outlines it on a pale backdrop; in the dark a
// bright rim over a smoked pane does the same on a deep one. Its ::after reaches past the edges so the
// target is at least 40px on touch screens.
const CIRCLE =
  "relative grid shrink-0 cursor-pointer place-items-center rounded-full data-disabled:cursor-not-allowed " +
  "after:absolute after:-inset-2.5 after:rounded-full focus-visible:outline-2 focus-visible:outline-offset-2 " +
  "focus-visible:outline-sk-ring transition-[background-color,box-shadow] duration-(--sk-motion-fast) ease-sk-out " +
  "bg-white/40 backdrop-blur-md backdrop-saturate-150 inset-ring inset-ring-white/70 inset-shadow-[0_1px_2px_0] " +
  "inset-shadow-black/10 ring-1 ring-sk-hue-950/55 shadow-[0_1px_2px_0] shadow-black/10 " +
  "hover:not-data-disabled:bg-white/55 " +
  "dark:bg-black/35 dark:inset-ring-white/85 dark:inset-shadow-transparent dark:ring-black/30 " +
  "dark:hover:not-data-disabled:bg-black/45 " +
  "data-checked:bg-sk-indicator/85 data-checked:inset-ring-white/40 dark:data-checked:inset-ring-white/60 " +
  "hover:not-data-disabled:data-checked:bg-sk-indicator";

// The bead in the middle of the picked circle. Kept mounted, so the circle never changes its content.
const DOT =
  "block rounded-full bg-linear-to-b from-white to-white/80 inset-ring inset-ring-white " +
  "shadow-[0_1px_2px_0] shadow-black/35 transition-[opacity,scale] duration-(--sk-motion-fast) ease-sk-out " +
  "data-unchecked:scale-0 data-unchecked:opacity-0 data-unchecked:duration-(--sk-motion-fast-exit) " +
  "motion-reduce:transition-opacity motion-reduce:data-unchecked:scale-100";

const SIZES: Record<Size, { circle: string; dot: string; text: string; gap: string }> = {
  sm: { circle: "mt-0.5 size-4", dot: "size-2", text: "text-[13px]/5", gap: "gap-y-2.5" },
  md: { circle: "size-5", dot: "size-2.5", text: "text-sm/5", gap: "gap-y-3" },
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
