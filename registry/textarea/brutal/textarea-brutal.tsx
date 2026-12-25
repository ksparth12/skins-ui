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
 * Brutal: the Brutal input's square block with a thick ink outline and a hard ink shadow, a few lines
 * tall, under a label in bold capitals. It holds still: focus draws the ring outside the block and an
 * error turns the outline and the shadow red. The shadow offset grows with the size (--brutal-offset).
 * Heights are counted in lines (1lh) plus the padding and the two pixel edge.
 */
const ROOT = "grid w-72 grid-cols-1 max-w-full gap-2 data-disabled:cursor-not-allowed data-disabled:opacity-45";

const LABEL = "w-fit text-xs font-extrabold tracking-[0.08em] text-sk-ink uppercase";

const CONTROL =
  // The colour is named inside the shadow: with a variable offset, a separate colour utility would be ignored.
  "block w-full min-w-0 border-2 border-sk-ink bg-sk-surface py-(--pad-y) font-medium text-sk-ink " +
  "shadow-[var(--brutal-offset)_var(--brutal-offset)_0_0_var(--sk-ink)] placeholder:font-normal " +
  "placeholder:text-sk-faint min-h-[calc(var(--rows)*1lh_+_2*var(--pad-y)_+_4px)] " +
  "transition-[background-color,border-color,box-shadow] duration-(--sk-motion-fast) ease-sk-out " +
  "hover:not-data-disabled:bg-sk-hover focus-visible:bg-sk-surface focus-visible:outline-2 " +
  "focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-sk-ring data-invalid:border-sk-danger " +
  "data-invalid:shadow-[var(--brutal-offset)_var(--brutal-offset)_0_0_var(--sk-danger)] " +
  "data-disabled:cursor-not-allowed";

// Growing follows the text with field-sizing. A browser without it keeps the rows and scrolls.
const GROW = "resize-none field-sizing-content max-h-[calc(var(--max-rows)*1lh_+_2*var(--pad-y)_+_4px)]";

const FIXED = "resize-y";

// A slim scrollbar in a neutral edge colour, for when the text runs past the field.
const SCROLL = "[scrollbar-color:var(--sk-border-strong)_transparent] [scrollbar-width:thin]";

const SIZES: Record<Size, string> = {
  sm: "[--brutal-offset:3px] [--pad-y:6px] px-2.5 text-base/6 sm:text-[13px]/5",
  md: "[--brutal-offset:4px] [--pad-y:8px] px-3 text-base/6 sm:text-sm/5",
  lg: "[--brutal-offset:5px] [--pad-y:10px] px-3.5 text-base/6 sm:text-[15px]/6",
};

const DESCRIPTION = "text-[13px]/5 font-medium text-pretty text-sk-ink/75";

const ERROR = "text-[13px]/5 font-bold text-pretty text-sk-danger";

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
