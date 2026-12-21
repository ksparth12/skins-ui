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
 * Brutal: a square box with a thick ink outline and a hard ink shadow, like the Brutal switch. Checking it
 * fills the box with your colour and stamps a heavy square tick. The box holds still when pressed, so the
 * label beside it never moves. The shadow grows with the size and is read from --brutal-offset.
 */
const LABEL =
  "inline-flex items-start gap-3 font-medium text-sk-ink select-none has-data-disabled:cursor-not-allowed " +
  "has-data-disabled:opacity-45";

// The box. Its ::after reaches past the edges so the target is at least 40px on touch screens.
const BOX =
  // The colour is named inside the shadow: with a variable offset, a separate colour utility would be ignored.
  "relative grid shrink-0 cursor-pointer place-items-center data-disabled:cursor-not-allowed " +
  "after:absolute after:-inset-2.5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sk-ring " +
  "transition-colors duration-(--sk-motion-fast) ease-sk-out " +
  "border-2 border-sk-ink bg-sk-surface shadow-[var(--brutal-offset)_var(--brutal-offset)_0_0_var(--sk-ink)] " +
  "hover:not-data-disabled:bg-sk-hue-50 dark:hover:not-data-disabled:bg-sk-raised " +
  "data-checked:bg-sk-indicator data-indeterminate:bg-sk-indicator " +
  "hover:not-data-disabled:data-checked:bg-sk-indicator hover:not-data-disabled:data-indeterminate:bg-sk-indicator";

// Kept mounted: the tick and the dash share one cell and cross-fade, so the box never changes its content.
// No growing: hard edges stay hard.
const MARK =
  "group/mark grid place-items-center text-sk-indicator-fg transition-opacity duration-(--sk-motion-fast) " +
  "ease-sk-out data-unchecked:opacity-0 data-unchecked:duration-(--sk-motion-fast-exit)";

const GLYPH =
  "col-start-1 row-start-1 transition-opacity duration-(--sk-motion-fast) ease-sk-out";

const SIZES: Record<Size, { box: string; icon: string; text: string }> = {
  sm: { box: "[--brutal-offset:2px] size-5", icon: "size-3.5", text: "text-[13px]/5" },
  md: { box: "[--brutal-offset:3px] size-6", icon: "size-4", text: "text-sm/6" },
};

const join = (...parts: Array<string | false | undefined>) => parts.filter(Boolean).join(" ");

export function Checkbox({ label, size, className, ...rest }: CheckboxProps) {
  const s = SIZES[size === "sm" ? "sm" : "md"];
  return (
    <label className={join(LABEL, s.text, className)}>
      <BaseCheckbox.Root {...rest} className={join(BOX, s.box)}>
        <BaseCheckbox.Indicator keepMounted className={MARK}>
          <svg viewBox="0 0 16 16" fill="none" aria-hidden="true" className={join(GLYPH, s.icon, "group-data-indeterminate/mark:opacity-0")}>
            <path d="M2.75 8.25 6.25 11.75 13.25 4.5" stroke="currentColor" strokeWidth="3" strokeLinecap="square" />
          </svg>
          <svg viewBox="0 0 16 16" fill="none" aria-hidden="true" className={join(GLYPH, s.icon, "opacity-0 group-data-indeterminate/mark:opacity-100")}>
            <path d="M3 8h10" stroke="currentColor" strokeWidth="3" strokeLinecap="square" />
          </svg>
        </BaseCheckbox.Indicator>
      </BaseCheckbox.Root>
      {label}
    </label>
  );
}
