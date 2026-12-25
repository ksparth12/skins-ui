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
 * Pixel: a notched field drawn with four flat shadows, one per side, like the Pixel switch, sunk one
 * pixel step into the page. The label, the text you type, the hint and the error are all set in a pixel
 * font, and the caret takes your colour. Focus draws a ring clear of the frame; an error turns the frame
 * red. The field holds still: nothing moves under your caret, and only its colours fade. The font is read
 * from --sk-skin-font and falls back to the monospace font.
 */
const FONT = "[--sk-skin-font:'Geist_Pixel',var(--sk-font-mono)] font-[family-name:var(--sk-skin-font)] font-normal";

const ROOT = FONT + " grid w-72 max-w-full gap-2 data-disabled:cursor-not-allowed data-disabled:opacity-45";

const LABEL = "w-fit text-sm text-sk-ink";

// The frame sits 3px outside the field, so the side margins keep it inside the field's width.
const CONTROL =
  "mx-[3px] w-[calc(100%-6px)] min-w-0 bg-sk-surface text-sk-ink caret-sk-indicator outline-none " +
  "placeholder:text-sk-faint dark:bg-sk-well " +
  "shadow-[0_-3px_0_0,0_3px_0_0,-3px_0_0_0,3px_0_0_0] shadow-sk-ink " +
  "inset-shadow-[0_3px_0_0] inset-shadow-black/10 dark:inset-shadow-black/40 " +
  "transition-colors duration-(--sk-motion-fast) ease-sk-out " +
  "hover:not-data-disabled:bg-sk-hue-50 dark:hover:not-data-disabled:bg-sk-raised " +
  "focus-visible:bg-sk-surface dark:focus-visible:bg-sk-well " +
  "focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-[5px] focus-visible:outline-sk-ring " +
  "data-invalid:shadow-sk-danger data-invalid:focus-visible:outline-sk-danger data-disabled:cursor-not-allowed";

const SIZES: Record<Size, string> = {
  sm: "my-[3px] h-[26px] px-2 text-base sm:text-[13px]",
  md: "my-[3px] h-[34px] px-2.5 text-base sm:text-sm",
  lg: "my-[3px] h-[42px] px-3 text-base sm:text-[15px]",
};

const DESCRIPTION = "text-[13px]/5 text-pretty text-sk-muted";

const ERROR = "text-[13px]/5 text-pretty text-sk-danger";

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
