"use client";

import { Checkbox as BaseCheckbox } from "@base-ui/react/checkbox";
import type { ComponentPropsWithRef } from "react";

type Size = "sm" | "md";

export type CheckboxProps = Omit<ComponentPropsWithRef<typeof BaseCheckbox.Root>, "className"> & {
  /** The visible name of the option. Without one, pass aria-label. */
  label?: string;
  /** Small or medium. The label grows with it. */
  size?: Size;
  className?: string;
};

/*
 * Neumorph: a small well pressed into the page, like the Neumorph switch's groove. Light comes from the
 * upper left, so the well is shaded at the top left; on a dark page a faint white rim keeps the empty
 * well in sight. Checking it fills the well with your colour, still pressed in, and a soft raised tick
 * rises out of it, casting its own small shade. Shadows are only white and black. The box holds still
 * when pressed; under reduced motion the tick only fades.
 */
const LABEL =
  "inline-flex items-start gap-3 font-medium text-sk-ink select-none has-data-disabled:cursor-not-allowed " +
  "has-data-disabled:opacity-45 [--nm-lit:color-mix(in_oklab,white_90%,transparent)] " +
  "[--nm-shade:color-mix(in_oklab,black_20%,transparent)] " +
  "dark:[--nm-lit:color-mix(in_oklab,white_7%,transparent)] " +
  "dark:[--nm-shade:color-mix(in_oklab,black_80%,transparent)]";

// The well. Its ::after reaches past the edges so the target is at least 40px on touch screens.
const BOX =
  "relative grid shrink-0 cursor-pointer place-items-center data-disabled:cursor-not-allowed " +
  "after:absolute after:-inset-2.5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sk-ring " +
  "transition-[background-color,box-shadow] duration-(--sk-motion-base) ease-sk-out " +
  "bg-sk-surface dark:bg-sk-raised [--nm-rim:transparent] dark:[--nm-rim:color-mix(in_oklab,white_8%,transparent)] " +
  "[box-shadow:inset_0_0_0_1px_var(--nm-rim),inset_2px_2px_4px_var(--nm-shade),inset_-2px_-2px_4px_var(--nm-lit)] " +
  "hover:not-data-disabled:[box-shadow:inset_0_0_0_1px_var(--nm-rim),inset_3px_3px_5px_var(--nm-shade),inset_-2px_-2px_4px_var(--nm-lit)] " +
  "data-checked:bg-sk-indicator data-indeterminate:bg-sk-indicator dark:data-checked:[--nm-rim:transparent] " +
  "dark:data-indeterminate:[--nm-rim:transparent]";

// Kept mounted: the tick and the dash share one cell and cross-fade, so the box never changes its content.
// The mark rises from a little smaller and casts its shade to the lower right, like the switch's thumb.
const MARK =
  "group/mark grid place-items-center text-sk-indicator-fg drop-shadow-[1px_1px_1px_var(--nm-shade)] " +
  "transition-[opacity,scale] duration-(--sk-motion-base) ease-sk-out data-unchecked:scale-75 " +
  "data-unchecked:opacity-0 data-unchecked:duration-(--sk-motion-fast-exit) " +
  "motion-reduce:transition-opacity motion-reduce:data-unchecked:scale-100";

const GLYPH =
  "col-start-1 row-start-1 transition-opacity duration-(--sk-motion-fast) ease-sk-out";

const SIZES: Record<Size, { box: string; icon: string; text: string }> = {
  sm: { box: "mt-px size-[18px] rounded-[5px]", icon: "size-3", text: "text-[13px]/5" },
  md: { box: "mt-px size-[22px] rounded-[6px]", icon: "size-3.5", text: "text-sm/6" },
};

const join = (...parts: Array<string | false | undefined>) => parts.filter(Boolean).join(" ");

export function Checkbox({ label, size, className, ...rest }: CheckboxProps) {
  const s = SIZES[size === "sm" ? "sm" : "md"];
  return (
    <label className={join(LABEL, s.text, className)}>
      <BaseCheckbox.Root {...rest} className={join(BOX, s.box)}>
        <BaseCheckbox.Indicator keepMounted className={MARK}>
          <svg viewBox="0 0 16 16" fill="none" aria-hidden="true" className={join(GLYPH, s.icon, "group-data-indeterminate/mark:opacity-0")}>
            <path d="M3.5 8.5 6.5 11.5 12.5 4.75" stroke="currentColor" strokeWidth="2.25" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
          <svg viewBox="0 0 16 16" fill="none" aria-hidden="true" className={join(GLYPH, s.icon, "opacity-0 group-data-indeterminate/mark:opacity-100")}>
            <path d="M4 8h8" stroke="currentColor" strokeWidth="2.25" strokeLinecap="round" />
          </svg>
        </BaseCheckbox.Indicator>
      </BaseCheckbox.Root>
      {label}
    </label>
  );
}
