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
 * Pixel: a notched box drawn with four flat shadows, one per side, like the Pixel switch, and a label in a
 * pixel font. Checking it fills the box with your colour, with a stepped bevel along the bottom, and
 * stamps a tick drawn in whole pixels. The tick wipes in from the left in three hard steps; under reduced
 * motion it only blinks in. The box holds still when pressed, so the label never moves. The font is read
 * from --sk-skin-font and falls back to the monospace font.
 */
const LABEL =
  "[--sk-skin-font:'Geist_Pixel',var(--sk-font-mono)] font-[family-name:var(--sk-skin-font)] font-normal " +
  "inline-flex items-start gap-3 text-sk-ink select-none has-data-disabled:cursor-not-allowed " +
  "has-data-disabled:opacity-45";

// The box. The notched frame sits 3px outside it, so the margin keeps the frame clear of the label and
// the focus ring clears the frame. Its ::after reaches past the edges so the target is at least 40px on
// touch screens.
const BOX =
  "relative grid shrink-0 cursor-pointer place-items-center data-disabled:cursor-not-allowed " +
  "after:absolute after:-inset-2.5 focus-visible:outline-2 focus-visible:outline-offset-[5px] focus-visible:outline-sk-ring " +
  "mx-[3px] transition-[background-color,box-shadow] duration-(--sk-motion-base) ease-[steps(3)] " +
  "bg-sk-well shadow-[0_-3px_0_0,0_3px_0_0,-3px_0_0_0,3px_0_0_0] shadow-sk-ink " +
  "inset-shadow-[0_2px_0_0] inset-shadow-black/12 dark:inset-shadow-black/40 " +
  "hover:not-data-disabled:bg-sk-hue-100 dark:hover:not-data-disabled:bg-sk-hue-900 " +
  "data-checked:bg-sk-indicator data-indeterminate:bg-sk-indicator " +
  "data-checked:inset-shadow-[0_-2px_0_0] data-indeterminate:inset-shadow-[0_-2px_0_0] " +
  "data-checked:inset-shadow-black/30 data-indeterminate:inset-shadow-black/30 " +
  "hover:not-data-disabled:data-checked:bg-sk-indicator hover:not-data-disabled:data-indeterminate:bg-sk-indicator";

// Kept mounted: the tick and the dash share one cell, so the box never changes its content. The mark is
// uncovered from the left in hard steps, never grown, so its pixels stay whole.
const MARK =
  "group/mark grid place-items-center text-sk-indicator-fg transition-[opacity,clip-path] " +
  "duration-(--sk-motion-base) ease-[steps(3)] [clip-path:inset(0)] " +
  "data-unchecked:opacity-0 data-unchecked:[clip-path:inset(0_100%_0_0)] " +
  "data-unchecked:duration-(--sk-motion-fast-exit) motion-reduce:transition-opacity";

const GLYPH = "col-start-1 row-start-1";

const SIZES: Record<Size, { box: string; text: string }> = {
  sm: { box: "mt-[3px] size-[14px]", text: "text-[13px]/5" },
  md: { box: "mt-[2px] size-5", text: "text-sm/6" },
};

const join = (...parts: Array<string | false | undefined>) => parts.filter(Boolean).join(" ");

export function Checkbox({ label, size, className, ...rest }: CheckboxProps) {
  const s = SIZES[size === "sm" ? "sm" : "md"];
  return (
    <label className={join(LABEL, s.text, className)}>
      <BaseCheckbox.Root {...rest} className={join(BOX, s.box)}>
        <BaseCheckbox.Indicator keepMounted className={MARK}>
          {/* A tick on a 7 by 7 grid of 2px pixels, drawn with whole squares so its edges stay sharp. */}
          <svg viewBox="0 0 7 7" aria-hidden="true" shapeRendering="crispEdges" fill="currentColor" className={join(GLYPH, "size-[14px] group-data-indeterminate/mark:invisible")}>
            <path d="M5 1h2v1H5zM4 2h2v1H4zM0 3h2v1H0zM3 3h2v1H3zM1 4h3v1H1zM2 5h1v1H2z" />
          </svg>
          <svg viewBox="0 0 7 7" aria-hidden="true" shapeRendering="crispEdges" fill="currentColor" className={join(GLYPH, "invisible size-[14px] group-data-indeterminate/mark:visible")}>
            <path d="M1 3h5v1H1z" />
          </svg>
        </BaseCheckbox.Indicator>
      </BaseCheckbox.Root>
      {label}
    </label>
  );
}
