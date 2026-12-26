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
 * Chrome: a brushed silver well like the Chrome switch's track. Light falls from the top, so the well is
 * shaded inside along its upper edge and catches a bright line along its lower lip. A thin steel rim
 * holds it; focus draws a ring around it, and an error turns the rim red. The field holds still: only
 * its colours fade. Shadows stay neutral. The rim is a layer of the one shadow list, not a border.
 */
const ROOT =
  "grid w-72 max-w-full gap-2 data-disabled:cursor-not-allowed data-disabled:opacity-45 " +
  "[--ch-shade:color-mix(in_oklab,black_22%,transparent)] [--ch-lip:color-mix(in_oklab,white_80%,transparent)] " +
  "dark:[--ch-shade:color-mix(in_oklab,black_70%,transparent)] dark:[--ch-lip:color-mix(in_oklab,white_8%,transparent)]";

const LABEL = "w-fit text-sm font-medium text-sk-ink";

const CONTROL =
  "w-full min-w-0 bg-sk-surface text-sk-ink outline-none placeholder:text-sk-faint dark:bg-sk-raised " +
  "bg-[image:linear-gradient(180deg,color-mix(in_oklab,black_9%,transparent),color-mix(in_oklab,black_2%,transparent)_40%,transparent)] " +
  // The rim (steel, or red on an error) shares one shadow list with the inner shade and the lower lip.
  "[--ch-rim:color-mix(in_oklab,black_20%,transparent)] dark:[--ch-rim:color-mix(in_oklab,white_14%,transparent)] " +
  "data-invalid:[--ch-rim:var(--sk-danger)] dark:data-invalid:[--ch-rim:var(--sk-danger)] " +
  "[box-shadow:inset_0_0_0_1px_var(--ch-rim),inset_0_2px_3px_var(--ch-shade),0_1px_0_var(--ch-lip)] " +
  "transition-[background-color,box-shadow] duration-(--sk-motion-fast) ease-sk-out " +
  "hover:not-data-disabled:bg-sk-hover dark:hover:not-data-disabled:bg-sk-well " +
  "focus-visible:bg-sk-surface dark:focus-visible:bg-sk-raised " +
  "focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-sk-ring " +
  "data-invalid:focus-visible:outline-sk-danger data-disabled:cursor-not-allowed";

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
