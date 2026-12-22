"use client";

import { Select as BaseSelect } from "@base-ui/react/select";
import type { ComponentPropsWithRef } from "react";

type Size = "sm" | "md" | "lg";

export type SelectOption = string | { label: string; value: string };

export type SelectProps = Omit<ComponentPropsWithRef<"div">, "defaultValue" | "onChange" | "children"> & {
  /** The choices, in order. Each is a word, or a label with its own value. */
  options?: SelectOption[];
  /** The visible name above the field. Without one, pass aria-label. */
  label?: string;
  /** Shown in the field until something is picked. */
  placeholder?: string;
  /** The picked choice, when you control it. Pair it with onValueChange. */
  value?: string | null;
  /** The choice picked when it first renders. Nothing if you leave it out. */
  defaultValue?: string;
  /** Called with the new choice whenever it changes. */
  onValueChange?: (value: string) => void;
  /** A field 32, 40 or 48 pixels tall. */
  size?: Size;
  /** Dims it and blocks interaction. */
  disabled?: boolean;
  /** The name the choice is sent under when a form is submitted. */
  name?: string;
};

/*
 * Glass: a frosted pill of a field that blurs what is behind it, lit by a bright rim, like the Glass input.
 * The list opens as a frosted pane of its own, drawn like the Glass navbar and toast: milky in the light,
 * smoked in the dark, with a sheen across its top. Rows highlight in a soft white tint, and the picked one
 * carries a small check.
 */
const LABEL =
  "w-fit px-1 text-sm font-medium text-sk-ink";

const TRIGGER =
  "flex w-full cursor-pointer items-center justify-between gap-2 rounded-full bg-white/45 text-left text-sk-ink " +
  "outline-none select-none backdrop-blur-md backdrop-saturate-150 inset-ring inset-ring-white/70 " +
  "inset-shadow-[0_1px_0_0] inset-shadow-white shadow-[0_1px_2px_0] shadow-black/10 " +
  "transition-[background-color,box-shadow] duration-(--sk-motion-fast) ease-sk-out " +
  "hover:not-data-disabled:bg-white/55 data-popup-open:bg-white/65 focus-visible:bg-white/65 " +
  "focus-visible:inset-ring-sk-ring focus-visible:ring-3 focus-visible:ring-sk-ring/25 " +
  // In the dark the pane is smoked rather than milky, so light text holds over bright colour.
  "dark:bg-black/28 dark:inset-ring-white/16 dark:inset-shadow-white/30 dark:shadow-black/30 " +
  "dark:hover:not-data-disabled:bg-black/34 dark:data-popup-open:bg-black/40 dark:focus-visible:bg-black/40 " +
  "dark:focus-visible:inset-ring-sk-ring data-disabled:cursor-not-allowed";

const VALUE =
  "truncate data-placeholder:text-sk-ink/45 dark:data-placeholder:text-sk-ink/50";

const ICON =
  "size-4 shrink-0 text-sk-ink/70";

// Opens by fading in, growing from 96% and sliding a few pixels from the side it opens on.
// The sheen sits behind the rows, across the upper half of the pane.
const POPUP =
  "relative isolate min-w-(--anchor-width) origin-(--transform-origin) rounded-2xl bg-white/55 p-1.5 text-sk-ink " +
  "outline-none backdrop-blur-xl backdrop-saturate-150 inset-ring inset-ring-white/70 inset-shadow-[0_1px_0_0] " +
  "inset-shadow-white shadow-[0_1px_2px_0,0_16px_32px_-12px] shadow-black/25 before:pointer-events-none " +
  "before:absolute before:inset-x-px before:top-px before:-z-10 before:h-1/2 before:rounded-t-[inherit] " +
  "before:bg-linear-to-b before:from-white/25 before:to-transparent dark:bg-black/35 dark:inset-ring-white/16 " +
  "dark:inset-shadow-white/30 dark:shadow-black/60 dark:before:from-white/10 " +
  "transition-[opacity,scale,translate] duration-(--sk-motion-base) ease-sk-out " +
  "data-ending-style:duration-(--sk-motion-base-exit) data-starting-style:opacity-0 data-ending-style:opacity-0 " +
  "motion-safe:data-starting-style:scale-96 motion-safe:data-ending-style:scale-96 " +
  "motion-safe:data-[side=bottom]:data-starting-style:-translate-y-1 " +
  "motion-safe:data-[side=top]:data-starting-style:translate-y-1";

const LIST =
  "max-h-(--available-height) overflow-y-auto outline-none";

const ITEM =
  "grid h-8 cursor-default grid-cols-[1fr_auto] items-center gap-3 rounded-[10px] px-2.5 text-sm outline-none " +
  "select-none data-highlighted:bg-white/60 dark:data-highlighted:bg-white/12 data-disabled:opacity-45";

const CHECK =
  "size-3.5 text-sk-ink/60";

const SIZES: Record<Size, string> = {
  sm: "h-8 px-3.5 text-[13px]",
  md: "h-10 px-4 text-sm",
  lg: "h-12 px-5 text-[15px]",
};

const join = (...parts: Array<string | false | undefined>) => parts.filter(Boolean).join(" ");

const toItem = (o: SelectOption) => (typeof o === "string" ? { label: o, value: o } : o);

export function Select({
  options = [],
  label,
  placeholder = "Choose one",
  value,
  defaultValue,
  onValueChange,
  size,
  disabled = false,
  name,
  className,
  "aria-label": ariaLabel,
  ...rest
}: SelectProps) {
  const items = options.map(toItem);
  const field = SIZES[size === "sm" || size === "lg" ? size : "md"];
  return (
    <div {...rest} className={join("grid w-72 max-w-full gap-1.5 has-data-disabled:opacity-45", className)}>
      <BaseSelect.Root
        items={items}
        name={name}
        disabled={disabled}
        value={value}
        defaultValue={defaultValue || null}
        onValueChange={(next) => {
          if (next !== null) onValueChange?.(next);
        }}
      >
        {label && <BaseSelect.Label className={LABEL}>{label}</BaseSelect.Label>}
        <BaseSelect.Trigger aria-label={ariaLabel} className={join(TRIGGER, field)}>
          <BaseSelect.Value placeholder={placeholder} className={VALUE} />
          <BaseSelect.Icon className="flex">
            <svg className={ICON} viewBox="0 0 16 16" fill="none" aria-hidden="true">
              <path d="M5 6.5l3-3 3 3M5 9.5l3 3 3-3" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </BaseSelect.Icon>
        </BaseSelect.Trigger>
        <BaseSelect.Portal>
          <BaseSelect.Positioner alignItemWithTrigger={false} sideOffset={6} className="z-50 outline-none">
            <BaseSelect.Popup className={POPUP}>
              <BaseSelect.List className={LIST}>
                {items.map((item) => (
                  <BaseSelect.Item key={item.value} value={item.value} className={ITEM}>
                    <BaseSelect.ItemText className="truncate">{item.label}</BaseSelect.ItemText>
                    <BaseSelect.ItemIndicator className="flex">
                      <svg className={CHECK} viewBox="0 0 16 16" fill="none" aria-hidden="true">
                        <path d="M3.5 8.5l3 3 6-7" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                      </svg>
                    </BaseSelect.ItemIndicator>
                  </BaseSelect.Item>
                ))}
              </BaseSelect.List>
            </BaseSelect.Popup>
          </BaseSelect.Positioner>
        </BaseSelect.Portal>
      </BaseSelect.Root>
    </div>
  );
}
