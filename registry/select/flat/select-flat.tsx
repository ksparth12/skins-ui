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
 * Flat: a sunken field with a hairline edge that firms under the pointer, like the Flat input. Focus lifts
 * it to the surface with a ring coloured edge and a soft ring around it. The list opens on the overlay
 * surface with a soft shadow, rows highlight in a neutral tint, and the picked one carries a small check.
 */
const LABEL =
  "w-fit text-sm font-medium text-sk-ink";

const TRIGGER =
  "flex w-full cursor-pointer items-center justify-between gap-2 border border-sk-border bg-sk-well text-left " +
  "text-sk-ink outline-none select-none transition-[background-color,border-color,box-shadow] " +
  "duration-(--sk-motion-fast) ease-sk-out hover:not-data-disabled:border-sk-border-strong " +
  "data-popup-open:border-sk-border-strong data-popup-open:bg-sk-surface focus-visible:border-sk-ring " +
  "focus-visible:bg-sk-surface focus-visible:ring-3 focus-visible:ring-sk-ring/20 data-disabled:cursor-not-allowed";

const VALUE =
  "truncate data-placeholder:text-sk-faint";

const ICON =
  "size-4 shrink-0 text-sk-muted";

// Opens by fading in, growing from 96% and sliding a few pixels from the side it opens on.
const POPUP =
  "min-w-(--anchor-width) origin-(--transform-origin) rounded-xl bg-sk-overlay p-1 text-sk-ink " +
  "shadow-sk-popover outline-none transition-[opacity,scale,translate] duration-(--sk-motion-base) ease-sk-out " +
  "data-ending-style:duration-(--sk-motion-base-exit) data-starting-style:opacity-0 data-ending-style:opacity-0 " +
  "motion-safe:data-starting-style:scale-96 motion-safe:data-ending-style:scale-96 " +
  "motion-safe:data-[side=bottom]:data-starting-style:-translate-y-1 " +
  "motion-safe:data-[side=top]:data-starting-style:translate-y-1";

const LIST =
  "max-h-(--available-height) overflow-y-auto outline-none";

const ITEM =
  "grid h-8 cursor-default grid-cols-[1fr_auto] items-center gap-3 rounded-lg px-2.5 text-sm outline-none " +
  "select-none data-highlighted:bg-sk-menu-on data-disabled:opacity-45";

const CHECK =
  "size-3.5 text-sk-muted";

const SIZES: Record<Size, string> = {
  sm: "h-8 rounded-md px-2.5 text-[13px]",
  md: "h-10 rounded-lg px-3 text-sm",
  lg: "h-12 rounded-lg px-3.5 text-[15px]",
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
