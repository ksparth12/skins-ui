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
 * Glass: the Glass secondary pill, lit from above, with a small chevron that turns over while the menu is
 * open. The menu is a frosted pane like the Glass select: milky in the light, smoked in the dark, with a
 * sheen across its top and 16px corners. It fades in as the frost gathers, growing out of the button from
 * 96%, and closes a step quicker. A soft white highlight glides from row to row, never your colour. Under
 * reduced motion the pane only fades, already frosted, and the highlight jumps.
 */

const TRIGGER =
  "group/trigger relative isolate inline-flex shrink-0 cursor-pointer items-center justify-center gap-1.5 " +
  "rounded-full bg-white/45 font-medium whitespace-nowrap text-sk-ink outline-none select-none " +
  "backdrop-blur-md backdrop-saturate-150 inset-ring inset-ring-white/70 inset-shadow-[0_1px_0_0] inset-shadow-white " +
  "shadow-[0_1px_2px_0,0_12px_28px_-12px] shadow-black/25 before:pointer-events-none before:absolute " +
  "before:inset-x-px before:top-px before:h-1/2 before:rounded-t-[inherit] before:bg-linear-to-b " +
  "before:from-white/18 before:to-transparent transition-[background-color,box-shadow,scale] " +
  "duration-(--sk-motion-fast) ease-sk-out hover:not-data-disabled:bg-white/60 data-popup-open:bg-white/60 " +
  "active:not-data-disabled:bg-white/35 motion-safe:active:not-data-disabled:scale-[0.97] " +
  "focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-sk-ring " +
  // In the dark the pane is smoked rather than milky, so its light label holds over bright colour.
  "dark:bg-black/28 dark:inset-ring-white/16 dark:inset-shadow-white/30 dark:shadow-black/55 " +
  "dark:hover:not-data-disabled:bg-black/36 dark:data-popup-open:bg-black/36 dark:active:not-data-disabled:bg-black/44 " +
  "data-disabled:cursor-not-allowed data-disabled:opacity-45";

const SIZES: Record<Size, { trigger: string; icon: string }> = {
  sm: { trigger: "h-8 pr-3 pl-3.5 text-[13px]/5", icon: "size-3.5" },
  md: { trigger: "h-10 pr-3.5 pl-5 text-sm/5", icon: "size-4" },
  lg: { trigger: "h-12 pr-4.5 pl-6 text-[15px]/6", icon: "size-4" },
};

const CHEVRON =
  "shrink-0 text-sk-ink/70 motion-safe:transition-transform motion-safe:duration-(--sk-motion-base) " +
  "motion-safe:ease-sk-out group-data-popup-open/trigger:rotate-180";

// Fades in as the frost gathers: the blur behind it grows from nothing while the pane grows out of the
// button from 96%. It closes a step quicker. The sheen sits behind the rows, across the upper half.
const POPUP =
  "relative isolate max-h-(--available-height) min-w-(--anchor-width) w-max max-w-72 origin-(--transform-origin) " +
  "overflow-y-auto rounded-2xl bg-white/55 p-1.5 text-sk-ink outline-none backdrop-blur-xl backdrop-saturate-150 " +
  "inset-ring inset-ring-white/70 inset-shadow-[0_1px_0_0] inset-shadow-white shadow-[0_1px_2px_0,0_16px_32px_-12px] " +
  "shadow-black/25 before:pointer-events-none before:absolute before:inset-x-px before:top-px before:-z-10 " +
  "before:h-1/2 before:rounded-t-[inherit] before:bg-linear-to-b before:from-white/25 before:to-transparent " +
  "dark:bg-black/35 dark:inset-ring-white/16 dark:inset-shadow-white/30 dark:shadow-black/60 dark:before:from-white/10 " +
  "transition-[opacity,scale,translate,backdrop-filter] duration-(--sk-motion-slow) ease-sk-out " +
  "data-ending-style:duration-(--sk-motion-base-exit) data-starting-style:opacity-0 data-ending-style:opacity-0 " +
  "motion-safe:data-starting-style:backdrop-blur-none motion-safe:data-ending-style:backdrop-blur-none " +
  "motion-safe:data-starting-style:scale-96 motion-safe:data-ending-style:scale-96 " +
  "motion-safe:data-[side=bottom]:data-starting-style:-translate-y-1 " +
  "motion-safe:data-[side=top]:data-starting-style:translate-y-1";

const ITEM =
  "relative isolate flex h-8 min-w-44 cursor-default items-center gap-6 rounded-[10px] px-2.5 text-sm outline-none " +
  "select-none data-disabled:opacity-45";

const HIGHLIGHT = "absolute inset-0 -z-10 rounded-[inherit] bg-white/60 dark:bg-white/12";

// Red words sink into a bright backdrop, so Delete keeps the ink and a red dot at the end marks it.
const DANGER =
  "after:ml-auto after:size-2 after:shrink-0 after:rounded-full after:bg-sk-danger after:inset-ring " +
  "after:inset-ring-white/70";

const SHORTCUT = "ml-auto font-sans text-xs tracking-wide text-sk-ink/60 tabular-nums";

const GROUP_LABEL = "px-2.5 pt-2 pb-1 text-xs font-medium text-sk-ink/65 select-none";

const SEPARATOR = "mx-1 my-1 h-px bg-sk-ink/10 dark:bg-white/12";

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
          sideOffset={6}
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
