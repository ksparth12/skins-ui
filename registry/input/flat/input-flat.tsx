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
 * Flat: a sunken well with a hairline edge that firms on hover. Focus lifts it to the surface with a
 * ring coloured edge and a soft ring around it; an error turns the edge red.
 */
const ROOT = "grid w-72 max-w-full gap-1.5 data-disabled:cursor-not-allowed data-disabled:opacity-45";

const LABEL = "w-fit text-sm font-medium text-sk-ink";

const CONTROL =
  "w-full min-w-0 border border-sk-border bg-sk-well text-sk-ink outline-none placeholder:text-sk-faint " +
  "transition-[background-color,border-color,box-shadow] duration-(--sk-motion-fast) ease-sk-out " +
  "hover:not-data-disabled:border-sk-border-strong focus-visible:border-sk-ring focus-visible:bg-sk-surface " +
  "focus-visible:ring-3 focus-visible:ring-sk-ring/20 data-invalid:border-sk-danger " +
  "data-invalid:focus-visible:ring-sk-danger/20 data-disabled:cursor-not-allowed";

const SIZES: Record<Size, string> = {
  sm: "h-8 rounded-md px-2.5 text-base sm:text-[13px]",
  md: "h-10 rounded-lg px-3 text-base sm:text-sm",
  lg: "h-12 rounded-lg px-3.5 text-base sm:text-[15px]",
};

const DESCRIPTION = "text-[13px]/5 text-pretty text-sk-muted";

const ERROR = "text-[13px]/5 font-medium text-pretty text-sk-danger";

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
