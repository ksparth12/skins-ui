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
 * Clay: a soft hollow in a tint of your colour, shaded inside along the top like the Clay switch's track,
 * as a rounded panel a few lines tall. Hovering deepens the tint and focus lifts it back to a pale fill
 * inside a ring in your colour. The field holds still: nothing moves under your caret. An error lines the
 * hollow in red. The rim is a ring, not a border, so heights are counted in lines (1lh) plus the padding
 * alone.
 */
const ROOT = "grid w-72 grid-cols-1 max-w-full gap-2 data-disabled:cursor-not-allowed data-disabled:opacity-45";

const LABEL = "w-fit px-1 text-sm font-medium text-sk-ink";

const CONTROL =
  "block w-full min-w-0 rounded-2xl bg-sk-hue-100 py-(--pad-y) text-sk-ink outline-none " +
  "placeholder:text-sk-ink/45 min-h-[calc(var(--rows)*1lh_+_2*var(--pad-y))] " +
  "inset-shadow-[0_2px_4px_0] inset-shadow-black/15 inset-ring inset-ring-sk-hue-300/70 " +
  "dark:bg-sk-hue-950 dark:inset-shadow-black/50 dark:inset-ring-sk-hue-800/70 dark:placeholder:text-sk-ink/50 " +
  "transition-[background-color,box-shadow] duration-(--sk-motion-fast) ease-sk-out " +
  "hover:not-data-disabled:bg-sk-hue-200 dark:hover:not-data-disabled:bg-sk-hue-900 " +
  "focus-visible:bg-sk-hue-50 dark:focus-visible:bg-sk-hue-950 " +
  "focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-sk-ring " +
  "data-invalid:inset-ring-sk-danger dark:data-invalid:inset-ring-sk-danger " +
  "data-invalid:focus-visible:outline-sk-danger data-disabled:cursor-not-allowed";
// Growing follows the text with field-sizing. A browser without it keeps the rows and scrolls.
const GROW = "resize-none field-sizing-content max-h-[calc(var(--max-rows)*1lh_+_2*var(--pad-y))]";

const FIXED = "resize-y";

// A slim scrollbar in a neutral edge colour, for when the text runs past the field.
const SCROLL = "[scrollbar-color:var(--sk-border-strong)_transparent] [scrollbar-width:thin]";

const SIZES: Record<Size, string> = {
  sm: "[--pad-y:6px] px-3 text-base/6 sm:text-[13px]/5",
  md: "[--pad-y:8px] px-3.5 text-base/6 sm:text-sm/5",
  lg: "[--pad-y:10px] px-4 text-base/6 sm:text-[15px]/6",
};

const DESCRIPTION = "px-1 text-[13px]/5 text-pretty text-sk-muted";

const ERROR = "px-1 text-[13px]/5 font-medium text-pretty text-sk-danger";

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
