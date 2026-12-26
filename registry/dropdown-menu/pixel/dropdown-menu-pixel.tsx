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
 * Pixel: the Pixel secondary button opens a menu like an old game's: a notched box drawn by four flat ink
 * shadows, the Pixel modal's material, in a pixel font. A small stepped pointer hops to the highlighted
 * row, which takes the neutral menu tint, never your colour. The box fades in while it hops 4px from the
 * side it opens on in whole 2px pixels, so it never stops between two of them and its edges stay sharp;
 * it closes a step quicker. Under reduced motion it only fades. The button drops one 2px step when pressed
 * and stays down while its menu is open. The font is read from --sk-skin-font and falls back to monospace.
 */

const FONT = "[--sk-skin-font:'Geist_Pixel',var(--sk-font-mono)] font-[family-name:var(--sk-skin-font)] font-normal";

const TRIGGER =
  FONT + " group/trigger m-[3px] inline-flex shrink-0 cursor-pointer items-center justify-center gap-2 whitespace-nowrap " +
  "bg-sk-surface text-sk-ink outline-none select-none shadow-[0_-3px_0_0,0_3px_0_0,-3px_0_0_0,3px_0_0_0] " +
  "shadow-sk-ink inset-shadow-[0_-3px_0_0] inset-shadow-black/12 " +
  "transition-[background-color,box-shadow,translate] duration-(--sk-motion-fast) " +
  "ease-[var(--sk-ease-out),var(--sk-ease-out),steps(1)] " +
  "hover:not-data-disabled:bg-sk-well data-popup-open:bg-sk-well active:not-data-disabled:translate-y-[2px] " +
  "active:not-data-disabled:inset-shadow-[0_3px_0_0] motion-reduce:active:not-data-disabled:translate-none " +
  "data-popup-open:translate-y-[2px] data-popup-open:inset-shadow-[0_3px_0_0] motion-reduce:data-popup-open:translate-none " +
  "focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-[5px] focus-visible:outline-sk-ring " +
  "data-disabled:cursor-not-allowed data-disabled:opacity-45";

const SIZES: Record<Size, { trigger: string; icon: string }> = {
  sm: { trigger: "h-8 pr-2.5 pl-3 text-[13px]/5", icon: "size-2.5" },
  md: { trigger: "h-10 pr-3 pl-4 text-sm/5", icon: "size-2.5" },
  lg: { trigger: "h-12 pr-4 pl-5 text-base/6", icon: "size-3" },
};

// The chevron flips in one hard step.
const CHEVRON = "shrink-0 group-data-popup-open/trigger:rotate-180";

// The colours fade while the box hops: 4px in two whole 2px steps, so it never stops between pixels.
// Each property has its own easing, in the order of the properties.
const POPUP =
  FONT + " max-h-(--available-height) min-w-(--anchor-width) w-max max-w-72 overflow-y-auto bg-sk-surface p-1 " +
  "text-sk-ink outline-none shadow-[0_-3px_0_0,0_3px_0_0,-3px_0_0_0,3px_0_0_0] shadow-sk-ink " +
  "inset-shadow-[0_-3px_0_0] inset-shadow-black/12 dark:inset-shadow-black/45 " +
  "transition-[opacity,translate] duration-(--sk-motion-base) ease-[var(--sk-ease-out),steps(2)] " +
  "data-ending-style:duration-(--sk-motion-base-exit) data-starting-style:opacity-0 data-ending-style:opacity-0 " +
  "data-[side=bottom]:data-starting-style:-translate-y-[4px] data-[side=top]:data-starting-style:translate-y-[4px] " +
  "motion-reduce:transition-opacity motion-reduce:data-starting-style:translate-none";

const ITEM =
  "flex h-8 min-w-44 cursor-default items-center gap-2 pr-2.5 pl-1.5 text-sm/5 outline-none select-none " +
  "data-highlighted:bg-sk-menu-on data-disabled:opacity-45";

const CURSOR = "invisible h-2.5 w-1.5 shrink-0 in-data-highlighted:visible";

const DANGER = "text-sk-danger";

const SHORTCUT = "ml-auto pl-4 font-[family-name:var(--sk-skin-font)] text-xs text-sk-muted";

const GROUP_LABEL = "pt-2 pr-2.5 pb-1 pl-5 text-xs text-sk-muted select-none";

// A dashed line of whole pixels.
const SEPARATOR =
  "mx-1 my-1.5 h-0.5 bg-[repeating-linear-gradient(90deg,var(--sk-border-strong)_0_3px,transparent_3px_6px)]";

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
      {/* The pointer of an old game menu, hopping to the highlighted row. */}
      <svg aria-hidden="true" viewBox="0 0 6 10" shapeRendering="crispEdges" className={CURSOR}>
        <path d="M0 0h2v2h2v2h2v2H4v2H2v2H0Z" fill="currentColor" />
      </svg>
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
        <svg className={join(CHEVRON, s.icon)} viewBox="0 0 10 10" shapeRendering="crispEdges" aria-hidden="true">
          <path d="M1 3h2v2h2v2h-2V5H1Zm4 2h2V3h2v2H7v2H5Z" fill="currentColor" />
        </svg>
      </Menu.Trigger>
      <Menu.Portal>
        <Menu.Positioner
          align={align && ALIGNS.includes(align) ? align : "start"}
          sideOffset={9}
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
