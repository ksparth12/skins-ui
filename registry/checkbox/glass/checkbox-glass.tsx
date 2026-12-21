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
 * Glass: a small frosted pane that blurs what is behind it, lit by a bright rim. Checking it tints the pane
 * with your colour, so the backdrop still shows through, and the tick fades in from a little smaller. The
 * tick is always there and only fades, so nothing beside the pane moves.
 */
const LABEL =
  "inline-flex items-start gap-3 font-medium text-sk-ink select-none has-data-disabled:cursor-not-allowed " +
  "has-data-disabled:opacity-45";

// The pane. A fine edge in a deep shade of your colour outlines it on a pale backdrop; in the dark a bright
// rim over a smoked pane does the same on a deep one. Its ::after reaches past the edges so the target is
// at least 40px on touch screens.
const BOX =
  "relative grid shrink-0 cursor-pointer place-items-center data-disabled:cursor-not-allowed " +
  "after:absolute after:-inset-2.5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sk-ring " +
  "transition-[background-color,box-shadow] duration-(--sk-motion-fast) ease-sk-out " +
  "bg-white/40 backdrop-blur-md backdrop-saturate-150 inset-ring inset-ring-white/70 inset-shadow-[0_1px_2px_0] " +
  "inset-shadow-black/10 ring-1 ring-sk-hue-950/55 shadow-[0_1px_2px_0] shadow-black/10 " +
  "hover:not-data-disabled:bg-white/55 " +
  "dark:bg-black/35 dark:inset-ring-white/85 dark:inset-shadow-transparent dark:ring-black/30 " +
  "dark:hover:not-data-disabled:bg-black/45 " +
  "data-checked:bg-sk-indicator/85 data-checked:inset-ring-white/40 data-checked:inset-shadow-white/40 " +
  "data-indeterminate:bg-sk-indicator/85 data-indeterminate:inset-ring-white/40 data-indeterminate:inset-shadow-white/40 " +
  "dark:data-checked:inset-ring-white/60 dark:data-indeterminate:inset-ring-white/60 " +
  "hover:not-data-disabled:data-checked:bg-sk-indicator hover:not-data-disabled:data-indeterminate:bg-sk-indicator";

// Kept mounted: the tick and the dash share one cell and cross-fade, so the pane never changes its content.
const MARK =
  "group/mark grid place-items-center text-sk-indicator-fg transition-[opacity,scale] duration-(--sk-motion-fast) " +
  "ease-sk-out data-unchecked:scale-50 data-unchecked:opacity-0 data-unchecked:duration-(--sk-motion-fast-exit) " +
  "motion-reduce:transition-opacity motion-reduce:data-unchecked:scale-100";

const GLYPH =
  "col-start-1 row-start-1 transition-opacity duration-(--sk-motion-fast) ease-sk-out";

const SIZES: Record<Size, { box: string; icon: string; text: string }> = {
  sm: { box: "mt-0.5 size-4 rounded-[5px]", icon: "size-3", text: "text-[13px]/5" },
  md: { box: "size-5 rounded-md", icon: "size-3.5", text: "text-sm/5" },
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
