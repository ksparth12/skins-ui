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
 * Flat: a white box with a firm grey edge that fills with your colour when checked. The tick is always
 * there and only fades and grows in, so nothing beside the box moves; with reduced motion it only fades.
 */
const LABEL =
  "inline-flex items-start gap-3 font-medium text-sk-ink select-none has-data-disabled:cursor-not-allowed " +
  "has-data-disabled:opacity-45";

// The box. Its edge holds 3:1 against the page; its ::after reaches past the edges so the target is at
// least 40px on touch screens.
const BOX =
  "relative grid shrink-0 cursor-pointer place-items-center data-disabled:cursor-not-allowed " +
  "after:absolute after:-inset-2.5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sk-ring " +
  "transition-[background-color,box-shadow] duration-(--sk-motion-fast) ease-sk-out " +
  "bg-sk-surface inset-ring inset-ring-sk-muted/80 shadow-xs dark:bg-white/6 dark:shadow-none " +
  "hover:not-data-disabled:inset-ring-sk-muted " +
  "data-checked:bg-sk-indicator data-checked:inset-ring-transparent data-indeterminate:bg-sk-indicator " +
  "data-indeterminate:inset-ring-transparent";

// Kept mounted: the tick and the dash share one cell and cross-fade, so the box never changes its content.
const MARK =
  "group/mark grid place-items-center text-sk-indicator-fg transition-[opacity,scale] duration-(--sk-motion-fast) " +
  "ease-sk-out data-unchecked:scale-50 data-unchecked:opacity-0 data-unchecked:duration-(--sk-motion-fast-exit) " +
  "motion-reduce:transition-opacity motion-reduce:data-unchecked:scale-100";

const GLYPH =
  "col-start-1 row-start-1 transition-opacity duration-(--sk-motion-fast) ease-sk-out";

const SIZES: Record<Size, { box: string; icon: string; text: string }> = {
  sm: { box: "mt-0.5 size-4 rounded-[4px]", icon: "size-3", text: "text-[13px]/5" },
  md: { box: "size-5 rounded-[5px]", icon: "size-3.5", text: "text-sm/5" },
};

const join = (...parts: Array<string | false | undefined>) => parts.filter(Boolean).join(" ");

export function Checkbox({ label, size, className, ...rest }: CheckboxProps) {
  const s = SIZES[size === "sm" ? "sm" : "md"];
  return (
    <label className={join(LABEL, s.text, className)}>
      <BaseCheckbox.Root {...rest} className={join(BOX, s.box)}>
        <BaseCheckbox.Indicator keepMounted className={MARK}>
          <svg viewBox="0 0 16 16" fill="none" aria-hidden="true" className={join(GLYPH, s.icon, "group-data-indeterminate/mark:opacity-0")}>
            <path d="M3.5 8.5 6.5 11.5 12.5 4.75" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
          <svg viewBox="0 0 16 16" fill="none" aria-hidden="true" className={join(GLYPH, s.icon, "opacity-0 group-data-indeterminate/mark:opacity-100")}>
            <path d="M4 8h8" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
          </svg>
        </BaseCheckbox.Indicator>
      </BaseCheckbox.Root>
      {label}
    </label>
  );
}
