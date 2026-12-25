"use client";

import { Menu } from "@base-ui/react/menu";
import type { ComponentPropsWithRef } from "react";

type Size = "sm" | "md" | "lg";
type Align = "start" | "center" | "end";

/** A row: a word, or a label with a shortcut hint, a disabled state, a danger tone and what it does. */
export type DropdownMenuAction =
  | string
  | { label: string; shortcut?: string; disabled?: boolean; tone?: "default" | "danger"; onSelect?: () => void };

/** A row, a line between rows, or rows under a small heading. */
export type DropdownMenuItem = DropdownMenuAction | { separator: true } | { group: string; items: DropdownMenuAction[] };

export type DropdownMenuProps = Omit<ComponentPropsWithRef<typeof Menu.Trigger>, "children" | "className"> & {
  /** The rows, in order. Each is a word, or { label, shortcut, disabled, tone, onSelect }. */
  items?: DropdownMenuItem[];
  /** The label of the button that opens it. */
  triggerLabel?: string;
  /** Which edge of the button the menu lines up with. It opens above when there is no room below. */
  align?: Align;
  /** A button 32, 40 or 48 pixels tall. The rows stay 32. */
  size?: Size;
  /** Dims the button and keeps the menu closed. */
  disabled?: boolean;
  /** Open when it first renders. */
  defaultOpen?: boolean;
  /** Controls whether it is open. Pair it with onOpenChange. */
  open?: boolean;
  /** Called with true when it opens and false when it closes. */
  onOpenChange?: (open: boolean) => void;
  className?: string;
};

/*
 * Brutal: the Brutal secondary button, square with a thick ink outline and a hard shadow, that presses flat
 * into its shadow and stays there while its menu is open. The menu is an ink-framed sheet with its own hard
 * shadow, like the Brutal select. It snaps in: a quick drop of a few pixels with no growing, and out quicker
 * still. Rows are bold capitals, and the highlighted row takes a light ink tint that snaps from row to row,
 * a neutral, never your colour. The shadow offset grows with the size and is read from --brutal-offset.
 * Under reduced motion it only fades.
 */

const TRIGGER =
  // The colour is named inside the shadow: with a variable offset, a separate colour utility would be ignored.
  "group/trigger inline-flex shrink-0 cursor-pointer items-center justify-center gap-2 border-2 border-sk-ink " +
  "bg-sk-hue-100 font-extrabold tracking-[0.08em] whitespace-nowrap text-black uppercase select-none " +
  "shadow-[var(--brutal-offset)_var(--brutal-offset)_0_0_var(--sk-ink)] " +
  "transition-[background-color,box-shadow,translate] duration-(--sk-motion-fast) ease-sk-out " +
  "hover:not-data-disabled:bg-sk-hue-200 data-popup-open:bg-sk-hue-200 dark:bg-sk-hue-200 " +
  "dark:hover:not-data-disabled:bg-sk-hue-300 dark:data-popup-open:bg-sk-hue-300 " +
  "active:not-data-disabled:translate-x-(--brutal-offset) active:not-data-disabled:translate-y-(--brutal-offset) " +
  "active:not-data-disabled:shadow-[0_0_0_0_var(--sk-ink)] motion-reduce:active:not-data-disabled:translate-none " +
  "data-popup-open:translate-x-(--brutal-offset) data-popup-open:translate-y-(--brutal-offset) " +
  "data-popup-open:shadow-[0_0_0_0_var(--sk-ink)] motion-reduce:data-popup-open:translate-none " +
  "focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-sk-ring " +
  "data-disabled:cursor-not-allowed data-disabled:opacity-45";

const SIZES: Record<Size, { trigger: string; icon: string }> = {
  sm: { trigger: "[--brutal-offset:3px] h-8 pr-2.5 pl-3 text-[11px]/4", icon: "size-3.5" },
  md: { trigger: "[--brutal-offset:4px] h-10 pr-3 pl-4 text-xs/4", icon: "size-4" },
  lg: { trigger: "[--brutal-offset:5px] h-12 pr-4 pl-5 text-[13px]/5", icon: "size-4" },
};

// The chevron flips in one snap, like the rest of the skin.
const CHEVRON = "shrink-0 group-data-popup-open/trigger:rotate-180";

// Snaps in: a quick drop of a few pixels with no growing, so hard edges stay hard. Out quicker still.
const POPUP =
  "max-h-(--available-height) min-w-(--anchor-width) w-max max-w-72 overflow-y-auto border-2 border-sk-ink " +
  "bg-sk-surface p-1 text-sk-ink shadow-[4px_4px_0_0_var(--sk-ink)] outline-none " +
  "transition-[opacity,translate] duration-(--sk-motion-fast) ease-sk-out " +
  "data-ending-style:duration-(--sk-motion-fast-exit) data-starting-style:opacity-0 data-ending-style:opacity-0 " +
  "motion-safe:data-[side=bottom]:data-starting-style:-translate-y-1.5 " +
  "motion-safe:data-[side=top]:data-starting-style:translate-y-1.5";

// A light ink tint, the same see-through ink in both themes, so the label keeps its own colour.
const ITEM =
  "flex h-8 min-w-44 cursor-default items-center gap-6 px-2.5 text-xs font-bold tracking-wider uppercase " +
  "outline-none select-none data-highlighted:bg-sk-ink/10 data-disabled:opacity-45";

const DANGER = "text-sk-danger";

const SHORTCUT =
  "ml-auto border border-current px-1 font-sans text-[10px]/4 font-extrabold tracking-wider opacity-70 tabular-nums";

const GROUP_LABEL = "px-2.5 pt-2 pb-1 text-[10px]/4 font-extrabold tracking-[0.12em] text-sk-ink/60 uppercase select-none";

const SEPARATOR = "-mx-1 my-1 h-0.5 bg-sk-ink";

const ALIGNS: readonly Align[] = ["start", "center", "end"];

const join = (...parts: Array<string | false | undefined>) => parts.filter(Boolean).join(" ");

const isSeparator = (item: DropdownMenuItem): item is { separator: true } =>
  typeof item === "object" && "separator" in item;

const isGroup = (item: DropdownMenuItem): item is { group: string; items: DropdownMenuAction[] } =>
  typeof item === "object" && "group" in item;

function Row({ item }: { item: DropdownMenuAction }) {
  const row = typeof item === "string" ? { label: item } : item;
  return (
    <Menu.Item
      label={row.label}
      disabled={row.disabled}
      onClick={row.onSelect ? () => row.onSelect?.() : undefined}
      className={join(ITEM, row.tone === "danger" && DANGER)}
    >
      <span className="truncate">{row.label}</span>
      {row.shortcut && <kbd className={SHORTCUT}>{row.shortcut}</kbd>}
    </Menu.Item>
  );
}

export function DropdownMenu({
  items = [],
  triggerLabel = "Options",
  align,
  size,
  disabled = false,
  defaultOpen,
  open,
  onOpenChange,
  className,
  ...rest
}: DropdownMenuProps) {
  const s = SIZES[size === "sm" || size === "lg" ? size : "md"];
  return (
    <Menu.Root
      disabled={disabled}
      defaultOpen={defaultOpen}
      open={open}
      onOpenChange={onOpenChange ? (next) => onOpenChange(next) : undefined}
    >
      <Menu.Trigger {...rest} className={join(TRIGGER, s.trigger, className)}>
        {triggerLabel}
        <svg className={join(CHEVRON, s.icon)} viewBox="0 0 16 16" fill="none" aria-hidden="true">
          <path d="M4.5 6.5L8 10l3.5-3.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </Menu.Trigger>
      <Menu.Portal>
        <Menu.Positioner
          align={align && ALIGNS.includes(align) ? align : "start"}
          sideOffset={6}
          collisionPadding={8}
          className="z-50 outline-none"
        >
          <Menu.Popup className={POPUP}>
            {items.map((item, i) =>
              isSeparator(item) ? (
                <Menu.Separator key={i} className={SEPARATOR} />
              ) : isGroup(item) ? (
                <Menu.Group key={i}>
                  <Menu.GroupLabel className={GROUP_LABEL}>{item.group}</Menu.GroupLabel>
                  {item.items.map((row, j) => (
                    <Row key={j} item={row} />
                  ))}
                </Menu.Group>
              ) : (
                <Row key={i} item={item} />
              ),
            )}
          </Menu.Popup>
        </Menu.Positioner>
      </Menu.Portal>
    </Menu.Root>
  );
}
