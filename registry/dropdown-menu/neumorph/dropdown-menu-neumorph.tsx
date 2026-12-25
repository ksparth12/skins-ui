"use client";

import { Menu } from "@base-ui/react/menu";
import { motion, useReducedMotion, type Transition } from "motion/react";
import { createContext, useContext, useId, useState, type ComponentPropsWithRef } from "react";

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
 * Neumorph: the Neumorph secondary button, soft and pushed out of the page, lit from the upper left. The
 * menu is a sheet of the same soft material that rises out of the page: it fades in, lifts a few pixels
 * and grows from 98% with its shadows, and settles back quicker. The highlighted row is pressed into the
 * sheet, a neutral dip that glides from row to row, never your colour. Shadows are only white and black.
 * Under reduced motion the sheet only fades and the dip jumps.
 */

const LIGHT =
  "[--nm-lit:color-mix(in_oklab,white_90%,transparent)] [--nm-shade:color-mix(in_oklab,black_14%,transparent)] " +
  "[--nm-a:transparent] [--nm-b:color-mix(in_oklab,black_6%,transparent)] [--nm-rim:white] " +
  "dark:[--nm-lit:color-mix(in_oklab,white_6%,transparent)] dark:[--nm-shade:color-mix(in_oklab,black_75%,transparent)] " +
  "dark:[--nm-a:color-mix(in_oklab,white_7%,transparent)] dark:[--nm-b:color-mix(in_oklab,black_25%,transparent)] " +
  "dark:[--nm-rim:color-mix(in_oklab,white_9%,transparent)]";

const TRIGGER =
  LIGHT + " group/trigger inline-flex shrink-0 cursor-pointer items-center justify-center gap-1.5 whitespace-nowrap " +
  "bg-sk-surface bg-[image:linear-gradient(145deg,var(--nm-a),var(--nm-b))] font-semibold text-sk-ink outline-none " +
  "select-none [box-shadow:inset_1px_1px_0_var(--nm-rim),inset_-1px_-1px_0_var(--nm-shade),-4px_-4px_10px_var(--nm-lit),5px_5px_12px_var(--nm-shade)] " +
  "transition-[background-color,box-shadow] duration-(--sk-motion-fast) ease-sk-out hover:not-data-disabled:bg-sk-well " +
  "active:not-data-disabled:bg-[image:linear-gradient(325deg,var(--nm-a),var(--nm-b))] " +
  "active:not-data-disabled:[box-shadow:inset_3px_3px_7px_var(--nm-shade),inset_-2px_-2px_6px_var(--nm-rim)] " +
  "data-popup-open:[box-shadow:inset_3px_3px_7px_var(--nm-shade),inset_-2px_-2px_6px_var(--nm-rim)] " +
  "dark:bg-sk-raised dark:hover:not-data-disabled:bg-sk-overlay " +
  "focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-sk-ring " +
  "data-disabled:cursor-not-allowed data-disabled:opacity-45";

const SIZES: Record<Size, { trigger: string; icon: string }> = {
  sm: { trigger: "h-8 rounded-xl pr-3 pl-3.5 text-[13px]/5", icon: "size-3.5" },
  md: { trigger: "h-10 rounded-[14px] pr-3.5 pl-5 text-sm/5", icon: "size-4" },
  lg: { trigger: "h-12 rounded-2xl pr-4.5 pl-6 text-[15px]/6", icon: "size-4" },
};

const CHEVRON =
  "shrink-0 text-sk-muted motion-safe:transition-transform motion-safe:duration-(--sk-motion-base) " +
  "motion-safe:ease-sk-out group-data-popup-open/trigger:rotate-180";

// Rises out of the page: it fades in, lifts a few pixels and grows from 98% out of the button, and
// settles back quicker. Under reduced motion it only fades.
const POPUP =
  LIGHT + " max-h-(--available-height) min-w-(--anchor-width) w-max max-w-72 origin-(--transform-origin) " +
  "overflow-y-auto rounded-2xl bg-sk-surface bg-[image:linear-gradient(145deg,var(--nm-a),var(--nm-b))] p-1.5 " +
  "text-sk-ink outline-none dark:bg-sk-raised " +
  "[box-shadow:inset_1px_1px_0_var(--nm-rim),inset_-1px_-1px_0_var(--nm-shade),-6px_-6px_16px_var(--nm-lit),8px_8px_20px_var(--nm-shade)] " +
  "transition-[opacity,scale,translate] duration-(--sk-motion-slow) ease-sk-out " +
  "data-ending-style:duration-(--sk-motion-base-exit) data-starting-style:opacity-0 data-ending-style:opacity-0 " +
  "motion-safe:data-starting-style:translate-y-1 motion-safe:data-starting-style:scale-98 " +
  "motion-safe:data-ending-style:scale-98";

const ITEM =
  "relative isolate flex h-8 min-w-44 cursor-default items-center gap-6 rounded-[10px] px-2.5 text-sm font-medium " +
  "outline-none select-none data-disabled:opacity-45";

// The row presses into the sheet: the shade falls inside its upper left, the light inside its lower right.
const HIGHLIGHT =
  "absolute inset-0 -z-10 rounded-[inherit] [box-shadow:inset_2px_2px_5px_var(--nm-shade),inset_-2px_-2px_5px_var(--nm-lit)]";

const DANGER = "text-sk-danger";

const SHORTCUT = "ml-auto font-sans text-xs tracking-wide text-sk-muted tabular-nums";

const GROUP_LABEL = "px-2.5 pt-2 pb-1 text-xs font-medium text-sk-muted select-none";

// A groove pressed into the sheet.
const SEPARATOR =
  "mx-2 my-1.5 h-0.5 rounded-full [box-shadow:inset_1px_1px_1px_var(--nm-shade),inset_-1px_-1px_1px_var(--nm-lit)]";

const ALIGNS: readonly Align[] = ["start", "center", "end"];

const join = (...parts: Array<string | false | undefined>) => parts.filter(Boolean).join(" ");

const isSeparator = (item: DropdownMenuItem): item is { separator: true } =>
  typeof item === "object" && "separator" in item;

const isGroup = (item: DropdownMenuItem): item is { group: string; items: DropdownMenuAction[] } =>
  typeof item === "object" && "group" in item;

// The highlight is one piece that glides from row to row. Each opening gets its own, so it never flies
// in from where it was the last time.
const Glide = createContext("");

const SLIDE: Transition = { type: "spring", duration: 0.2, bounce: 0 };

function Row({ item }: { item: DropdownMenuAction }) {
  const glide = useContext(Glide);
  const still = useReducedMotion();
  const row = typeof item === "string" ? { label: item } : item;
  return (
    <Menu.Item
      label={row.label}
      disabled={row.disabled}
      onClick={row.onSelect ? () => row.onSelect?.() : undefined}
      className={join(ITEM, row.tone === "danger" && DANGER)}
      render={(props, state) => (
        <div {...props}>
          {state.highlighted && (
            <motion.span aria-hidden="true" layoutId={glide} transition={still ? { duration: 0 } : SLIDE} className={HIGHLIGHT} />
          )}
          {props.children}
        </div>
      )}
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
  const base = useId();
  const [round, setRound] = useState(0);
  return (
    <Menu.Root
      disabled={disabled}
      defaultOpen={defaultOpen}
      open={open}
      onOpenChange={(next) => {
        if (next) setRound((n) => n + 1);
        onOpenChange?.(next);
      }}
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
          sideOffset={10}
          collisionPadding={8}
          className="z-50 outline-none"
        >
          <Menu.Popup className={POPUP}>
            <Glide.Provider value={`${base}-${round}`}>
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
            </Glide.Provider>
          </Menu.Popup>
        </Menu.Positioner>
      </Menu.Portal>
    </Menu.Root>
  );
}
