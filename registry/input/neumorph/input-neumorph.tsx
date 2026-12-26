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
 * Neumorph: a soft well pressed into the page, like the Neumorph switch's groove. Light comes from the
 * upper left, so the well is shaded at the top left and lit at the lower right; on a dark page a faint
 * white rim keeps it in sight. Hovering deepens the shade a little, and focus draws a ring around the
 * well. The field holds still: nothing moves under your caret. An error lines the well in red. Shadows
 * are only white and black.
 */
const ROOT =
  "grid w-72 max-w-full gap-2 data-disabled:cursor-not-allowed data-disabled:opacity-45 " +
  "[--nm-lit:color-mix(in_oklab,white_90%,transparent)] [--nm-shade:color-mix(in_oklab,black_20%,transparent)] " +
  "dark:[--nm-lit:color-mix(in_oklab,white_7%,transparent)] dark:[--nm-shade:color-mix(in_oklab,black_80%,transparent)]";

const LABEL = "w-fit text-sm font-medium text-sk-ink";

const CONTROL =
  "w-full min-w-0 bg-sk-surface text-sk-ink outline-none placeholder:text-sk-faint dark:bg-sk-raised " +
  // The rim (faint white on a dark page, red on an error) is a layer of the same shadow list, so it never
  // replaces the well's shade, at rest or on hover.
  "[--nm-rim:transparent] dark:[--nm-rim:color-mix(in_oklab,white_8%,transparent)] " +
  "data-invalid:[--nm-rim:color-mix(in_oklab,var(--sk-danger)_70%,transparent)] " +
  "[box-shadow:inset_0_0_0_1px_var(--nm-rim),inset_3px_3px_6px_var(--nm-shade),inset_-3px_-3px_6px_var(--nm-lit)] " +
  "transition-[box-shadow,outline-color] duration-(--sk-motion-fast) ease-sk-out " +
  "hover:not-data-disabled:[box-shadow:inset_0_0_0_1px_var(--nm-rim),inset_4px_4px_8px_var(--nm-shade),inset_-3px_-3px_6px_var(--nm-lit)] " +
  "focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-sk-ring " +
  "data-invalid:focus-visible:outline-sk-danger " +
  "data-disabled:cursor-not-allowed";

const SIZES: Record<Size, string> = {
  sm: "h-8 rounded-[10px] px-3 text-base sm:text-[13px]",
  md: "h-10 rounded-xl px-3.5 text-base sm:text-sm",
  lg: "h-12 rounded-[14px] px-4 text-base sm:text-[15px]",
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
