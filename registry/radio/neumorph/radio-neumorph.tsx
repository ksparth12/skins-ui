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
 * Neumorph: round wells pressed into the page, like the Neumorph switch's groove. Light comes from the
 * upper left, so each well is shaded at the top left; on a dark page a faint white rim keeps an empty
 * well in sight. The picked well fills with your colour, still pressed in, and a soft raised bead like
 * the switch's thumb rises in its middle. Shadows are only white and black. Under reduced motion the bead
 * only fades.
 */
const GROUP_LABEL =
  "text-sm font-medium text-sk-ink group-data-disabled/radio:opacity-45";

const ITEM =
  "inline-flex cursor-pointer items-start gap-3 font-medium text-sk-ink select-none " +
  "has-data-disabled:cursor-not-allowed has-data-disabled:opacity-45 " +
  "[--nm-lit:color-mix(in_oklab,white_90%,transparent)] [--nm-shade:color-mix(in_oklab,black_20%,transparent)] " +
  "dark:[--nm-lit:color-mix(in_oklab,white_7%,transparent)] dark:[--nm-shade:color-mix(in_oklab,black_80%,transparent)]";

// The well. Its ::after reaches past the edges so the target is at least 40px on touch screens.
const CIRCLE =
  "relative grid shrink-0 cursor-pointer place-items-center rounded-full data-disabled:cursor-not-allowed " +
  "after:absolute after:-inset-2.5 after:rounded-full focus-visible:outline-2 focus-visible:outline-offset-2 " +
  "focus-visible:outline-sk-ring transition-[background-color,box-shadow] duration-(--sk-motion-base) ease-sk-out " +
  "bg-sk-surface dark:bg-sk-raised [--nm-rim:transparent] dark:[--nm-rim:color-mix(in_oklab,white_8%,transparent)] " +
  "[box-shadow:inset_0_0_0_1px_var(--nm-rim),inset_2px_2px_4px_var(--nm-shade),inset_-2px_-2px_4px_var(--nm-lit)] " +
  "hover:not-data-disabled:[box-shadow:inset_0_0_0_1px_var(--nm-rim),inset_3px_3px_5px_var(--nm-shade),inset_-2px_-2px_4px_var(--nm-lit)] " +
  "data-checked:bg-sk-indicator dark:data-checked:[--nm-rim:transparent]";

// The raised bead in the picked well. Kept mounted, so the well never changes its content.
const DOT =
  "block rounded-full bg-sk-surface " +
  "bg-[image:linear-gradient(145deg,white,color-mix(in_oklab,black_7%,transparent))] " +
  "[box-shadow:1px_1px_3px_var(--nm-shade),-1px_-1px_2px_var(--nm-lit)] dark:bg-sk-overlay " +
  "dark:bg-[image:linear-gradient(145deg,color-mix(in_oklab,white_10%,transparent),color-mix(in_oklab,black_20%,transparent))] " +
  "transition-[opacity,scale] duration-(--sk-motion-base) ease-sk-out data-unchecked:scale-50 " +
  "data-unchecked:opacity-0 data-unchecked:duration-(--sk-motion-fast-exit) " +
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
