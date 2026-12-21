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
 * Brutal: a square field with a thick ink outline and a hard shadow in ink, under a label in bold
 * capitals. Focus draws the ring outside the block; an error turns the outline and the shadow red.
 * The shadow offset grows with the size and is read from --brutal-offset.
 */
const ROOT = "grid w-72 max-w-full gap-2 data-disabled:cursor-not-allowed data-disabled:opacity-45";

const LABEL = "w-fit text-xs font-extrabold tracking-[0.08em] text-sk-ink uppercase";

const CONTROL =
  // The colour is named inside the shadow: with a variable offset, a separate colour utility would be ignored.
  "w-full min-w-0 border-2 border-sk-ink bg-sk-surface font-medium text-sk-ink " +
  "shadow-[var(--brutal-offset)_var(--brutal-offset)_0_0_var(--sk-ink)] placeholder:font-normal " +
  "placeholder:text-sk-faint transition-[background-color,border-color,box-shadow] duration-(--sk-motion-fast) " +
  "ease-sk-out hover:not-data-disabled:bg-sk-hover focus-visible:bg-sk-surface focus-visible:outline-2 " +
  "focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-sk-ring data-invalid:border-sk-danger " +
  "data-invalid:shadow-[var(--brutal-offset)_var(--brutal-offset)_0_0_var(--sk-danger)] " +
  "data-disabled:cursor-not-allowed";

const SIZES: Record<Size, string> = {
  sm: "[--brutal-offset:3px] h-8 px-2.5 text-base sm:text-[13px]",
  md: "[--brutal-offset:4px] h-10 px-3 text-base sm:text-sm",
  lg: "[--brutal-offset:5px] h-12 px-3.5 text-base sm:text-[15px]",
};

const DESCRIPTION = "text-[13px]/5 font-medium text-pretty text-sk-ink/75";

const ERROR = "text-[13px]/5 font-bold text-pretty text-sk-danger";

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
