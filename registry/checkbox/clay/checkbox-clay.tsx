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
 * Clay: a soft hollow in a tint of your colour, shaded inside along the top, like the Clay switch's track.
 * Checking it puffs the box up in your colour: a broad highlight on its upper left, a shade gathering
 * along the bottom inside and a soft shadow below, like the Clay button. Pressing squeezes it in a little
 * and the tick swells in without overshoot. Under reduced motion nothing scales and the tick only fades.
 */
const LABEL =
  "inline-flex items-start gap-3 font-medium text-sk-ink select-none has-data-disabled:cursor-not-allowed " +
  "has-data-disabled:opacity-45";

// The box. Its ::after reaches past the edges so the target is at least 40px on touch screens.
const BOX =
  "relative isolate grid shrink-0 cursor-pointer place-items-center data-disabled:cursor-not-allowed " +
  "after:absolute after:-inset-2.5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sk-ring " +
  "transition-[background-color,box-shadow,scale] duration-(--sk-motion-base) ease-sk-out " +
  "bg-sk-hue-100 inset-shadow-[0_2px_4px_0] inset-shadow-black/15 inset-ring inset-ring-sk-hue-300/70 " +
  "dark:bg-sk-hue-950 dark:inset-shadow-black/50 dark:inset-ring-sk-hue-800/70 " +
  "hover:not-data-disabled:bg-sk-hue-200 dark:hover:not-data-disabled:bg-sk-hue-900 " +
  "active:not-data-disabled:scale-[0.92] motion-reduce:active:not-data-disabled:scale-100 " +
  // The highlight, out of sight until the box puffs up.
  "before:pointer-events-none before:absolute before:inset-0 before:-z-10 before:rounded-[inherit] " +
  "before:bg-radial-[ellipse_at_30%_0%] before:from-white/40 before:to-transparent before:to-60% " +
  "before:opacity-0 before:transition-opacity before:duration-(--sk-motion-base) " +
  "data-checked:bg-sk-indicator data-indeterminate:bg-sk-indicator data-checked:inset-ring-transparent " +
  "data-indeterminate:inset-ring-transparent data-checked:before:opacity-100 data-indeterminate:before:opacity-100 " +
  "data-checked:inset-shadow-[0_-3px_6px_0] data-indeterminate:inset-shadow-[0_-3px_6px_0] " +
  "data-checked:inset-shadow-black/20 data-indeterminate:inset-shadow-black/20 " +
  "data-checked:shadow-[0_5px_10px_-4px] data-indeterminate:shadow-[0_5px_10px_-4px] " +
  "data-checked:shadow-black/40 data-indeterminate:shadow-black/40 dark:data-checked:shadow-black/80 " +
  "dark:data-indeterminate:shadow-black/80 " +
  "hover:not-data-disabled:data-checked:bg-sk-indicator hover:not-data-disabled:data-indeterminate:bg-sk-indicator";

// Kept mounted: the tick and the dash share one cell and cross-fade, so the box never changes its content.
const MARK =
  "group/mark grid place-items-center text-sk-indicator-fg transition-[opacity,scale] " +
  "duration-(--sk-motion-base) ease-sk-out data-unchecked:scale-[0.6] data-unchecked:opacity-0 " +
  "data-unchecked:duration-(--sk-motion-fast-exit) motion-reduce:transition-opacity " +
  "motion-reduce:data-unchecked:scale-100";

const GLYPH =
  "col-start-1 row-start-1 transition-opacity duration-(--sk-motion-fast) ease-sk-out";

const SIZES: Record<Size, { box: string; icon: string; text: string }> = {
  sm: { box: "mt-px size-[18px] rounded-[6px]", icon: "size-3", text: "text-[13px]/5" },
  md: { box: "mt-px size-[22px] rounded-lg", icon: "size-3.5", text: "text-sm/6" },
};

const join = (...parts: Array<string | false | undefined>) => parts.filter(Boolean).join(" ");

export function Checkbox({ label, size, className, ...rest }: CheckboxProps) {
  const s = SIZES[size === "sm" ? "sm" : "md"];
  return (
    <label className={join(LABEL, s.text, className)}>
      <BaseCheckbox.Root {...rest} className={join(BOX, s.box)}>
        <BaseCheckbox.Indicator keepMounted className={MARK}>
          <svg viewBox="0 0 16 16" fill="none" aria-hidden="true" className={join(GLYPH, s.icon, "group-data-indeterminate/mark:opacity-0")}>
            <path d="M3.5 8.5 6.5 11.5 12.5 4.75" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
          <svg viewBox="0 0 16 16" fill="none" aria-hidden="true" className={join(GLYPH, s.icon, "opacity-0 group-data-indeterminate/mark:opacity-100")}>
            <path d="M4 8h8" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" />
          </svg>
        </BaseCheckbox.Indicator>
      </BaseCheckbox.Root>
      {label}
    </label>
  );
}
