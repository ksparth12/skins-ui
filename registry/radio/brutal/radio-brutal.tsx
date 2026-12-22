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
 * Brutal: round targets with a thick ink outline and a hard ink shadow, like the Brutal checkbox. The
 * picked one fills with your colour around a solid ink-edged dot. The circle holds still when pressed, so
 * the labels never move. The shadow grows with the size and is read from --brutal-offset.
 */
const GROUP_LABEL =
  "text-xs font-extrabold tracking-[0.08em] text-sk-ink uppercase group-data-disabled/radio:opacity-45";

const ITEM =
  "inline-flex cursor-pointer items-start gap-3 font-medium text-sk-ink select-none " +
  "has-data-disabled:cursor-not-allowed has-data-disabled:opacity-45";

// The circle. Its ::after reaches past the edges so the target is at least 40px on touch screens.
const CIRCLE =
  // The colour is named inside the shadow: with a variable offset, a separate colour utility would be ignored.
  "relative grid shrink-0 cursor-pointer place-items-center rounded-full data-disabled:cursor-not-allowed " +
  "after:absolute after:-inset-2.5 after:rounded-full focus-visible:outline-2 focus-visible:outline-offset-2 " +
  "focus-visible:outline-sk-ring transition-colors duration-(--sk-motion-fast) ease-sk-out " +
  "border-2 border-sk-ink bg-sk-surface shadow-[var(--brutal-offset)_var(--brutal-offset)_0_0_var(--sk-ink)] " +
  "hover:not-data-disabled:bg-sk-hue-50 dark:hover:not-data-disabled:bg-sk-raised " +
  "data-checked:bg-sk-indicator hover:not-data-disabled:data-checked:bg-sk-indicator";

// The dot in the middle of the picked circle. Kept mounted, so the circle never changes its content.
// No growing: hard edges stay hard.
const DOT =
  "block rounded-full border-2 border-sk-ink bg-sk-indicator-fg transition-opacity duration-(--sk-motion-fast) " +
  "ease-sk-out data-unchecked:opacity-0 data-unchecked:duration-(--sk-motion-fast-exit)";

const SIZES: Record<Size, { circle: string; dot: string; text: string; gap: string }> = {
  sm: { circle: "[--brutal-offset:2px] size-5", dot: "size-2.5", text: "text-[13px]/5", gap: "gap-y-3" },
  md: { circle: "[--brutal-offset:3px] size-6", dot: "size-3", text: "text-sm/6", gap: "gap-y-3.5" },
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
