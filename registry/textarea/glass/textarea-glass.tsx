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
 * Glass: the Glass input's frosted pane, lit by a bright rim on top, as a 16px rounded panel a few lines
 * tall. Focus brightens the pane and rings it in your colour; an error turns the rim red. In the dark the
 * pane is smoked rather than milky, so light text holds over bright colour. The rim is a ring, not a
 * border, so heights are counted in lines (1lh) plus the padding alone.
 */
const ROOT = "grid w-72 grid-cols-1 max-w-full gap-1.5 data-disabled:cursor-not-allowed data-disabled:opacity-45";

const LABEL = "w-fit px-1 text-sm font-medium text-sk-ink";

const CONTROL =
  "block w-full min-w-0 rounded-2xl bg-white/45 py-(--pad-y) text-sk-ink outline-none backdrop-blur-md " +
  "backdrop-saturate-150 inset-ring inset-ring-white/70 inset-shadow-[0_1px_0_0] inset-shadow-white " +
  "shadow-[0_1px_2px_0] shadow-black/10 placeholder:text-sk-ink/45 min-h-[calc(var(--rows)*1lh_+_2*var(--pad-y))] " +
  "transition-[background-color,box-shadow] duration-(--sk-motion-fast) ease-sk-out " +
  "hover:not-data-disabled:bg-white/55 focus-visible:bg-white/65 focus-visible:inset-ring-sk-ring " +
  "focus-visible:ring-3 focus-visible:ring-sk-ring/25 data-invalid:inset-ring-sk-danger " +
  "data-invalid:focus-visible:ring-sk-danger/25 " +
  "dark:bg-black/28 dark:inset-ring-white/16 dark:inset-shadow-white/30 dark:shadow-black/30 " +
  "dark:placeholder:text-sk-ink/50 dark:hover:not-data-disabled:bg-black/34 dark:focus-visible:bg-black/40 " +
  "dark:focus-visible:inset-ring-sk-ring dark:data-invalid:inset-ring-sk-danger data-disabled:cursor-not-allowed";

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

const DESCRIPTION = "px-1 text-[13px]/5 text-pretty text-sk-ink/72";

// Red words would sink into a bright backdrop, so the message stays in ink and a red mark flags it.
const ERROR =
  "flex items-start gap-1.5 px-1 text-[13px]/5 font-medium text-pretty text-sk-ink before:mt-1.5 before:size-2 " +
  "before:shrink-0 before:rounded-full before:bg-sk-danger before:inset-ring before:inset-ring-white/70";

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
