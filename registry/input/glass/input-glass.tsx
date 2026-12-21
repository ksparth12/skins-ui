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
 * Glass: a frosted pill that blurs what is behind it, lit by a bright rim on top. Focus brightens the
 * pane and rings it in your colour; an error turns the rim red. The words sit straight on the backdrop.
 */
const ROOT = "grid w-72 max-w-full gap-1.5 data-disabled:cursor-not-allowed data-disabled:opacity-45";

const LABEL = "w-fit px-1 text-sm font-medium text-sk-ink";

const CONTROL =
  "w-full min-w-0 rounded-full bg-white/45 text-sk-ink outline-none backdrop-blur-md backdrop-saturate-150 " +
  "inset-ring inset-ring-white/70 inset-shadow-[0_1px_0_0] inset-shadow-white shadow-[0_1px_2px_0] " +
  "shadow-black/10 placeholder:text-sk-ink/45 transition-[background-color,box-shadow] " +
  "duration-(--sk-motion-fast) ease-sk-out hover:not-data-disabled:bg-white/55 " +
  "focus-visible:bg-white/65 focus-visible:inset-ring-sk-ring focus-visible:ring-3 focus-visible:ring-sk-ring/25 " +
  "data-invalid:inset-ring-sk-danger data-invalid:focus-visible:ring-sk-danger/25 " +
  // In the dark the pane is smoked rather than milky, so light text holds over bright colour.
  "dark:bg-black/28 dark:inset-ring-white/16 dark:inset-shadow-white/30 dark:shadow-black/30 " +
  "dark:placeholder:text-sk-ink/50 dark:hover:not-data-disabled:bg-black/34 dark:focus-visible:bg-black/40 " +
  "dark:focus-visible:inset-ring-sk-ring dark:data-invalid:inset-ring-sk-danger data-disabled:cursor-not-allowed";

const SIZES: Record<Size, string> = {
  sm: "h-8 px-3.5 text-base sm:text-[13px]",
  md: "h-10 px-4 text-base sm:text-sm",
  lg: "h-12 px-5 text-base sm:text-[15px]",
};

const DESCRIPTION = "px-1 text-[13px]/5 text-pretty text-sk-ink/72";

// Red words would sink into a bright backdrop, so the message stays in ink and a red mark flags it.
const ERROR =
  "flex items-start gap-1.5 px-1 text-[13px]/5 font-medium text-pretty text-sk-ink before:mt-1.5 before:size-2 " +
  "before:shrink-0 before:rounded-full before:bg-sk-danger before:inset-ring before:inset-ring-white/70";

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
