"use client";

import { Field } from "@base-ui/react/field";
import type { ComponentPropsWithRef } from "react";

type Size = "sm" | "md" | "lg";
type Type = "text" | "email" | "password" | "search" | "url" | "tel";

export type InputProps = Omit<ComponentPropsWithRef<typeof Field.Control>, "className" | "size" | "type"> & {
  /** The visible name of the field. Without one, pass aria-label. */
  label?: string;
  /** A hint under the field. Leave it empty for none. */
  description?: string;
  /** Marks the field invalid and shows this message under it. Leave it empty when the value is fine. */
  error?: string;
  /** The kind of text it takes, which sets the keyboard on phones. */
  type?: Type;
  /** 32, 40 or 48 pixels tall. */
  size?: Size;
  className?: string;
};

/*
 * Clay: a soft rounded hollow in a tint of your colour, shaded inside along the top like the Clay switch's
 * track. Hovering deepens the tint and focus lifts it back to a pale fill inside a ring in your colour.
 * The field holds still: nothing moves under your caret. An error lines the hollow in red.
 */
const ROOT = "grid w-72 max-w-full gap-2 data-disabled:cursor-not-allowed data-disabled:opacity-45";

const LABEL = "w-fit px-1 text-sm font-medium text-sk-ink";

const CONTROL =
  "w-full min-w-0 bg-sk-hue-100 text-sk-ink outline-none placeholder:text-sk-ink/45 " +
  "inset-shadow-[0_2px_4px_0] inset-shadow-black/15 inset-ring inset-ring-sk-hue-300/70 " +
  "dark:bg-sk-hue-950 dark:inset-shadow-black/50 dark:inset-ring-sk-hue-800/70 dark:placeholder:text-sk-ink/50 " +
  "transition-[background-color,box-shadow] duration-(--sk-motion-fast) ease-sk-out " +
  "hover:not-data-disabled:bg-sk-hue-200 dark:hover:not-data-disabled:bg-sk-hue-900 " +
  "focus-visible:bg-sk-hue-50 dark:focus-visible:bg-sk-hue-950 " +
  "focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-sk-ring " +
  "data-invalid:inset-ring-sk-danger dark:data-invalid:inset-ring-sk-danger " +
  "data-invalid:focus-visible:outline-sk-danger data-disabled:cursor-not-allowed";

const SIZES: Record<Size, string> = {
  sm: "h-8 rounded-xl px-3 text-base sm:text-[13px]",
  md: "h-10 rounded-[14px] px-3.5 text-base sm:text-sm",
  lg: "h-12 rounded-2xl px-4 text-base sm:text-[15px]",
};

const DESCRIPTION = "px-1 text-[13px]/5 text-pretty text-sk-muted";

const ERROR = "px-1 text-[13px]/5 font-medium text-pretty text-sk-danger";

const TYPES: readonly Type[] = ["text", "email", "password", "search", "url", "tel"];

const join = (...parts: Array<string | false | undefined>) => parts.filter(Boolean).join(" ");

const pick = <T extends string>(value: T | undefined, allowed: readonly T[], fallback: T): T =>
  value && allowed.includes(value) ? value : fallback;

export function Input({ label, description, error, type, size, disabled = false, className, ...rest }: InputProps) {
  return (
    <Field.Root disabled={disabled} invalid={error ? true : undefined} className={join(ROOT, className)}>
      {label && <Field.Label className={LABEL}>{label}</Field.Label>}
      <Field.Control
        {...rest}
        type={pick(type, TYPES, "text")}
        className={join(CONTROL, SIZES[pick(size, ["sm", "md", "lg"], "md")])}
      />
      {description && <Field.Description className={DESCRIPTION}>{description}</Field.Description>}
      <Field.Error match={error ? true : undefined} className={ERROR}>
        {error || undefined}
      </Field.Error>
    </Field.Root>
  );
}
