"use client";

import { Select as BaseSelect } from "@base-ui/react/select";
import type { ComponentPropsWithRef } from "react";

type Size = "sm" | "md";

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
  /** A field 32 or 40 pixels tall. */
  size?: Size;
  /** Dims it and blocks interaction. */
  disabled?: boolean;
  /** The name the choice is sent under when a form is submitted. */
  name?: string;
};

/*
 * Brutal: a square field with a thick ink outline and a hard ink shadow, like the Brutal input, that presses
 * flat while the list is open. The list is an ink-framed sheet with its own hard shadow; the highlighted
 * row turns to solid ink. Text is bold capitals. The shadow offset grows with the size and is read from
 * --brutal-offset.
 */
const LABEL =
  "w-fit text-xs font-extrabold tracking-[0.08em] text-sk-ink uppercase";

const TRIGGER =
  // The colour is named inside the shadow: with a variable offset, a separate colour utility would be ignored.
  "flex w-full cursor-pointer items-center justify-between gap-2 border-2 border-sk-ink bg-sk-surface text-left " +
  "text-xs font-bold tracking-wider uppercase text-sk-ink select-none " +
  "shadow-[var(--brutal-offset)_var(--brutal-offset)_0_0_var(--sk-ink)] " +
  "transition-[translate,box-shadow,background-color] duration-(--sk-motion-fast) ease-sk-out " +
  "hover:not-data-disabled:bg-sk-hue-50 dark:hover:not-data-disabled:bg-sk-raised " +
  "data-popup-open:translate-x-(--brutal-offset) data-popup-open:translate-y-(--brutal-offset) " +
  "data-popup-open:shadow-[0_0_0_0_var(--sk-ink)] motion-reduce:data-popup-open:translate-0 " +
  "motion-reduce:data-popup-open:shadow-[var(--brutal-offset)_var(--brutal-offset)_0_0_var(--sk-ink)] " +
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sk-ring " +
  "data-disabled:cursor-not-allowed";

const VALUE =
  "truncate data-placeholder:text-sk-muted";

const ICON =
  "size-4 shrink-0";

// Drops in from slightly above, like the Brutal modal. No growing: hard edges stay hard.
const POPUP =
  "min-w-(--anchor-width) border-2 border-sk-ink bg-sk-surface p-1 text-sk-ink " +
  "shadow-[4px_4px_0_0_var(--sk-ink)] outline-none transition-[opacity,translate] duration-(--sk-motion-base) " +
  "ease-sk-out data-ending-style:duration-(--sk-motion-base-exit) data-starting-style:opacity-0 " +
  "data-ending-style:opacity-0 motion-safe:data-[side=bottom]:data-starting-style:-translate-y-1.5 " +
  "motion-safe:data-[side=top]:data-starting-style:translate-y-1.5";

const LIST =
  "max-h-(--available-height) overflow-y-auto outline-none";

const ITEM =
  "grid h-8 cursor-default grid-cols-[1fr_auto] items-center gap-3 px-2.5 text-xs font-bold tracking-wider " +
  "uppercase outline-none select-none data-highlighted:bg-sk-ink data-highlighted:text-sk-floor " +
  "data-disabled:opacity-45";

const CHECK =
  "size-3.5";

const SIZES: Record<Size, string> = {
  sm: "[--brutal-offset:3px] h-8 px-2.5",
  md: "[--brutal-offset:4px] h-10 px-3",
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
  const field = SIZES[size === "sm" ? "sm" : "md"];
  return (
    <div {...rest} className={join("grid w-72 max-w-full gap-2 has-data-disabled:opacity-45", className)}>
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
