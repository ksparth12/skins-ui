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
 * Flat: white circles with a firm grey edge. The picked one fills with your colour around a small white
 * dot that grows in from the centre; with reduced motion it only fades. The dot is always there and only
 * fades, so nothing beside the circle moves.
 */
const GROUP_LABEL =
  "text-sm font-medium text-sk-ink group-data-disabled/radio:opacity-45";

const ITEM =
  "inline-flex cursor-pointer items-start gap-3 font-medium text-sk-ink select-none " +
  "has-data-disabled:cursor-not-allowed has-data-disabled:opacity-45";

// The circle. Its edge holds 3:1 against the page; its ::after reaches past the edges so the target is at
// least 40px on touch screens.
const CIRCLE =
  "relative grid shrink-0 cursor-pointer place-items-center rounded-full data-disabled:cursor-not-allowed " +
  "after:absolute after:-inset-2.5 after:rounded-full focus-visible:outline-2 focus-visible:outline-offset-2 " +
  "focus-visible:outline-sk-ring transition-[background-color,box-shadow] duration-(--sk-motion-fast) ease-sk-out " +
  "bg-sk-surface inset-ring inset-ring-sk-muted/80 shadow-xs dark:bg-white/6 dark:shadow-none " +
  "hover:not-data-disabled:inset-ring-sk-muted data-checked:bg-sk-indicator data-checked:inset-ring-transparent";

// The dot in the middle of the picked circle. Kept mounted, so the circle never changes its content.
const DOT =
  "block rounded-full bg-sk-indicator-fg transition-[opacity,scale] duration-(--sk-motion-fast) ease-sk-out " +
  "data-unchecked:scale-0 data-unchecked:opacity-0 data-unchecked:duration-(--sk-motion-fast-exit) " +
  "motion-reduce:transition-opacity motion-reduce:data-unchecked:scale-100";

const SIZES: Record<Size, { circle: string; dot: string; text: string; gap: string }> = {
  sm: { circle: "mt-0.5 size-4", dot: "size-1.5", text: "text-[13px]/5", gap: "gap-y-2.5" },
  md: { circle: "size-5", dot: "size-2", text: "text-sm/5", gap: "gap-y-3" },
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
