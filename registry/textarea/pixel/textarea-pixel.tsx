"use client";

import { Field } from "@base-ui/react/field";
import type { ComponentPropsWithRef, CSSProperties } from "react";

type Size = "sm" | "md" | "lg";

export type TextareaProps = Omit<ComponentPropsWithRef<"textarea">, "className" | "rows"> & {
  /** The visible name of the field. Without one, pass aria-label. */
  label?: string;
  /** A hint under the field. Leave it empty for none. */
  description?: string;
  /** Marks the field invalid and shows this message under it. Leave it empty when the value is fine. */
  error?: string;
  /** How many lines tall it is when empty. */
  rows?: number;
  /** Grows a line at a time as you type, up to maxRows, then scrolls. */
  autoGrow?: boolean;
  /** With autoGrow, the most lines it grows to before it scrolls. */
  maxRows?: number;
  /** The text size and padding, matching the 32, 40 and 48 pixel input. */
  size?: Size;
  className?: string;
};

/*
 * Pixel: the Pixel input's notched frame, drawn with four flat shadows, one per side, sunk one pixel step
 * into the page, a few lines tall. The label, the text you type, the hint and the error are all set in a
 * pixel font, and the caret takes your colour. Focus draws a ring clear of the frame; an error turns the
 * frame red. The field holds still: nothing moves under your caret, and only its colours fade. The frame is
 * a shadow, not a border, so heights are counted in lines (1lh) plus the padding alone. The font is read
 * from --sk-skin-font and falls back to the monospace font.
 */
const FONT = "[--sk-skin-font:'Geist_Pixel',var(--sk-font-mono)] font-[family-name:var(--sk-skin-font)] font-normal";

const ROOT =
  FONT + " grid w-72 grid-cols-1 max-w-full gap-2 data-disabled:cursor-not-allowed data-disabled:opacity-45";

const LABEL = "w-fit text-sm text-sk-ink";

// The frame sits 3px outside the field, so the margins keep it inside the field's box.
const CONTROL =
  "m-[3px] block w-[calc(100%-6px)] min-w-0 bg-sk-surface py-(--pad-y) text-sk-ink caret-sk-indicator " +
  "outline-none placeholder:text-sk-faint dark:bg-sk-well min-h-[calc(var(--rows)*1lh_+_2*var(--pad-y))] " +
  "shadow-[0_-3px_0_0,0_3px_0_0,-3px_0_0_0,3px_0_0_0] shadow-sk-ink " +
  "inset-shadow-[0_3px_0_0] inset-shadow-black/10 dark:inset-shadow-black/40 " +
  "transition-colors duration-(--sk-motion-fast) ease-sk-out " +
  "hover:not-data-disabled:bg-sk-hue-50 dark:hover:not-data-disabled:bg-sk-raised " +
  "focus-visible:bg-sk-surface dark:focus-visible:bg-sk-well " +
  "focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-[5px] focus-visible:outline-sk-ring " +
  "data-invalid:shadow-sk-danger data-invalid:focus-visible:outline-sk-danger data-disabled:cursor-not-allowed";
// Growing follows the text with field-sizing. A browser without it keeps the rows and scrolls.
const GROW = "resize-none field-sizing-content max-h-[calc(var(--max-rows)*1lh_+_2*var(--pad-y))]";

const FIXED = "resize-y";

// A slim scrollbar in a neutral edge colour, for when the text runs past the field.
const SCROLL = "[scrollbar-color:var(--sk-border-strong)_transparent] [scrollbar-width:thin]";

// Padding and line heights stay on the 2px grid, so the frame's edges land on whole pixels.
const SIZES: Record<Size, string> = {
  sm: "[--pad-y:6px] px-2 text-base/6 sm:text-[13px]/5",
  md: "[--pad-y:8px] px-2.5 text-base/6 sm:text-sm/5",
  lg: "[--pad-y:10px] px-3 text-base/6 sm:text-[15px]/6",
};

const DESCRIPTION = "text-[13px]/5 text-pretty text-sk-muted";

const ERROR = "text-[13px]/5 text-pretty text-sk-danger";

const join = (...parts: Array<string | false | undefined>) => parts.filter(Boolean).join(" ");

const pick = <T extends string>(value: T | undefined, allowed: readonly T[], fallback: T): T =>
  value && allowed.includes(value) ? value : fallback;

const lines = (value: number | undefined, fallback: number) =>
  typeof value === "number" && Number.isFinite(value) && value >= 1 ? Math.round(value) : fallback;

export function Textarea({
  label,
  description,
  error,
  rows,
  autoGrow = false,
  maxRows,
  size,
  disabled = false,
  className,
  style,
  ...rest
}: TextareaProps) {
  const least = lines(rows, 3);
  const most = Math.max(least, lines(maxRows, 8));
  return (
    <Field.Root disabled={disabled} invalid={error ? true : undefined} className={join(ROOT, className)}>
      {label && <Field.Label className={LABEL}>{label}</Field.Label>}
      <Field.Control
        {...(rest as ComponentPropsWithRef<typeof Field.Control>)}
        render={<textarea rows={least} />}
        style={{ ...style, "--rows": least, "--max-rows": most } as CSSProperties}
        className={join(CONTROL, SCROLL, autoGrow ? GROW : FIXED, SIZES[pick(size, ["sm", "md", "lg"], "md")])}
      />
      {description && <Field.Description className={DESCRIPTION}>{description}</Field.Description>}
      <Field.Error match={error ? true : undefined} className={ERROR}>
        {error || undefined}
      </Field.Error>
    </Field.Root>
  );
}
