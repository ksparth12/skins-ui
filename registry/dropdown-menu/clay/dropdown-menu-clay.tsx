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
 * Clay: the Clay secondary button, soft and puffy, with a small chevron that turns over while the menu is
 * open. While the menu is open the button stays squeezed in, its inner shade deepened as when pressed. The
 * menu is a puffy sheet in a tint of your colour, like the Clay popover: a broad highlight on its upper
 * left, a shade gathered along its bottom edge inside and a soft shadow below. It swells out of the button
 * from 90% and settles without overshoot, and closes a step quicker. The highlighted row is a soft neutral
 * bump that glides from row to row, never your colour. Under reduced motion the sheet only fades and the
 * bump jumps.
 */

const TRIGGER =
  "group/trigger relative isolate inline-flex shrink-0 cursor-pointer items-center justify-center gap-1.5 " +
  "whitespace-nowrap bg-sk-surface font-bold text-sk-ink outline-none select-none " +
  "inset-shadow-[0_-5px_10px_0] inset-shadow-black/10 shadow-[0_10px_20px_-8px] shadow-black/35 " +
  "before:pointer-events-none before:absolute before:inset-0 before:-z-10 before:rounded-[inherit] " +
  "before:bg-radial-[ellipse_at_30%_0%] before:from-white before:to-transparent before:to-60% " +
  "transition-[background-color,box-shadow,scale] duration-(--sk-motion-fast) ease-sk-out " +
  "hover:not-data-disabled:bg-sk-well motion-safe:active:not-data-disabled:scale-[0.96] " +
  "active:not-data-disabled:inset-shadow-[0_4px_10px_0] active:not-data-disabled:inset-shadow-black/22 " +
  // Held squeezed in while the menu is open.
  "data-popup-open:bg-sk-well data-popup-open:inset-shadow-[0_4px_10px_0] data-popup-open:inset-shadow-black/22 " +
  "dark:bg-sk-raised dark:inset-shadow-black/40 dark:shadow-black/70 dark:before:from-white/12 " +
  "dark:hover:not-data-disabled:bg-sk-overlay dark:data-popup-open:bg-sk-overlay " +
  "dark:active:not-data-disabled:inset-shadow-black/55 dark:data-popup-open:inset-shadow-black/55 " +
  "focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-sk-ring " +
  "data-disabled:cursor-not-allowed data-disabled:opacity-45";

const SIZES: Record<Size, { trigger: string; icon: string }> = {
  sm: { trigger: "h-8 rounded-xl pr-3 pl-3.5 text-[13px]/5", icon: "size-3.5" },
  md: { trigger: "h-10 rounded-2xl pr-3.5 pl-5 text-sm/5", icon: "size-4" },
  lg: { trigger: "h-12 rounded-[20px] pr-4.5 pl-6 text-[15px]/6", icon: "size-4" },
};

const CHEVRON =
  "shrink-0 text-sk-ink/60 motion-safe:transition-transform motion-safe:duration-(--sk-motion-base) " +
  "motion-safe:ease-sk-out group-data-popup-open/trigger:rotate-180";

// Swells out of the button (Base UI's transform origin) from 90%, the Clay squeeze in reverse, and settles
// without overshoot. It closes a step quicker. Under reduced motion it only fades.
const POPUP =
  "relative isolate max-h-(--available-height) min-w-(--anchor-width) w-max max-w-72 origin-(--transform-origin) " +
  "overflow-y-auto rounded-[20px] bg-sk-hue-100 p-1.5 text-sk-ink outline-none " +
  "inset-shadow-[0_-5px_10px_0] inset-shadow-black/10 shadow-[0_2px_4px_0,0_16px_32px_-12px] shadow-black/25 " +
  "before:pointer-events-none before:absolute before:inset-0 before:-z-10 before:rounded-[inherit] " +
  "before:bg-radial-[ellipse_at_25%_0%] before:from-white/80 before:to-transparent before:to-55% " +
  "dark:bg-sk-hue-950 dark:inset-shadow-black/40 dark:shadow-black/70 dark:before:from-white/10 " +
  "transition-[opacity,scale] duration-(--sk-motion-base) ease-sk-out " +
  "data-ending-style:duration-(--sk-motion-base-exit) data-starting-style:scale-90 data-starting-style:opacity-0 " +
  "data-ending-style:scale-95 data-ending-style:opacity-0 " +
  "motion-reduce:transition-opacity motion-reduce:data-starting-style:scale-100 " +
  "motion-reduce:data-ending-style:scale-100";

const ITEM =
  "relative isolate flex h-8 min-w-44 cursor-default items-center gap-6 rounded-xl px-2.5 text-sm font-semibold " +
  "outline-none select-none data-disabled:opacity-45";

// A soft neutral bump: a shade gathers along its bottom edge inside, like the sheet it sits on.
const HIGHLIGHT =
  "absolute inset-0 -z-10 rounded-[inherit] bg-black/6 inset-shadow-[0_-3px_6px_0] inset-shadow-black/8 " +
  "dark:bg-white/8 dark:inset-shadow-black/30";

const DANGER = "text-sk-danger";

const SHORTCUT = "ml-auto font-sans text-xs font-semibold tracking-wide text-sk-ink/60 tabular-nums";

const GROUP_LABEL = "px-2.5 pt-2 pb-1 text-xs font-bold text-sk-ink/60 select-none";

// A soft crease in the clay.
const SEPARATOR = "mx-2 my-1.5 h-0.5 rounded-full bg-black/8 dark:bg-black/35";

const ALIGNS: readonly Align[] = ["start", "center", "end"];

const join = (...parts: Array<string | false | undefined>) => parts.filter(Boolean).join(" ");

const isSeparator = (item: DropdownMenuItem): item is { separator: true } =>
  typeof item === "object" && "separator" in item;

const isGroup = (item: DropdownMenuItem): item is { group: string; items: DropdownMenuAction[] } =>
  typeof item === "object" && "group" in item;

// The highlight is one piece that glides from row to row. Each opening gets its own, so it never flies
// in from where it was the last time.
const Glide = createContext("");

const SLIDE: Transition = { type: "spring", duration: 0.22, bounce: 0 };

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
          <path d="M4.5 6.5L8 10l3.5-3.5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </Menu.Trigger>
      <Menu.Portal>
        <Menu.Positioner
          align={align && ALIGNS.includes(align) ? align : "start"}
          sideOffset={8}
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
