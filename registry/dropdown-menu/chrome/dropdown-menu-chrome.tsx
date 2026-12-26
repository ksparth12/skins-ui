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
 * Chrome: the Chrome secondary button, polished silver in light mode and gunmetal in dark mode, with the
 * soft sheen that passes over once on hover and a small chevron that turns over while the menu is open.
 * While the menu is open the button stays pressed: the light leaves its top and the shade under the middle
 * deepens. The menu is a plate of the same metal, like the Chrome card: a faint top-to-bottom reflection,
 * a bright bevel, a machined edge and a neutral drop. It grows out of the button from 98% as it fades in
 * and slides a few pixels from the side it opens on, and closes a step quicker. The highlighted row is a
 * neutral recess milled into the plate that glides from row to row, never your colour. Under reduced
 * motion the plate only fades, the recess jumps and the sheen is left out.
 */

const TRIGGER =
  "group/trigger relative isolate inline-flex shrink-0 cursor-pointer items-center justify-center overflow-hidden " +
  "whitespace-nowrap bg-sk-surface font-semibold text-sk-ink outline-none select-none " +
  "text-shadow-[0_1px_0] text-shadow-white/90 dark:bg-sk-raised dark:text-shadow-[0_-1px_0] dark:text-shadow-black/60 " +
  // The reflection: one smooth top-to-bottom travel drawn from five stops.
  "bg-[image:linear-gradient(180deg,var(--chrome-top),var(--chrome-mid)_44%,var(--chrome-low)_58%,transparent_84%,var(--chrome-lift))] " +
  // Bevel, edge and drop, all neutral, in one shadow list.
  "[box-shadow:inset_0_1px_0_var(--chrome-bevel),inset_0_-1px_0_var(--chrome-foot),0_0_0_1px_var(--chrome-edge),0_1px_2px_var(--chrome-drop),0_6px_12px_-6px_var(--chrome-drop)] " +
  // Silver.
  "[--chrome-top:transparent] [--chrome-mid:color-mix(in_oklab,black_3%,transparent)] " +
  "[--chrome-low:color-mix(in_oklab,black_11%,transparent)] [--chrome-lift:color-mix(in_oklab,black_2%,transparent)] " +
  "[--chrome-bevel:white] [--chrome-foot:color-mix(in_oklab,white_70%,transparent)] " +
  "[--chrome-edge:color-mix(in_oklab,black_18%,transparent)] [--chrome-drop:color-mix(in_oklab,black_22%,transparent)] " +
  "[--chrome-sheen:color-mix(in_oklab,white_85%,transparent)] " +
  "hover:not-data-disabled:[--chrome-mid:color-mix(in_oklab,black_5%,transparent)] " +
  "active:not-data-disabled:[--chrome-low:color-mix(in_oklab,black_16%,transparent)] " +
  // Held pressed while the menu is open.
  "data-popup-open:[--chrome-top:color-mix(in_oklab,black_4%,transparent)] " +
  "data-popup-open:[--chrome-low:color-mix(in_oklab,black_16%,transparent)] " +
  // Gunmetal.
  "dark:[--chrome-top:color-mix(in_oklab,white_16%,transparent)] dark:[--chrome-mid:color-mix(in_oklab,white_6%,transparent)] " +
  "dark:[--chrome-low:color-mix(in_oklab,black_30%,transparent)] dark:[--chrome-lift:color-mix(in_oklab,white_7%,transparent)] " +
  "dark:[--chrome-bevel:color-mix(in_oklab,white_20%,transparent)] dark:[--chrome-foot:color-mix(in_oklab,white_6%,transparent)] " +
  "dark:[--chrome-edge:color-mix(in_oklab,black_80%,transparent)] dark:[--chrome-drop:color-mix(in_oklab,black_70%,transparent)] " +
  "dark:[--chrome-sheen:color-mix(in_oklab,white_14%,transparent)] " +
  "dark:hover:not-data-disabled:[--chrome-mid:color-mix(in_oklab,white_9%,transparent)] " +
  "dark:active:not-data-disabled:[--chrome-low:color-mix(in_oklab,black_45%,transparent)] " +
  "dark:data-popup-open:[--chrome-top:color-mix(in_oklab,white_6%,transparent)] " +
  "dark:data-popup-open:[--chrome-low:color-mix(in_oklab,black_45%,transparent)] " +
  // The sheen passes over once on hover. Moving away resets it out of sight, so it never runs backwards.
  "before:pointer-events-none before:absolute before:inset-y-0 before:-left-1/2 before:z-0 before:w-1/3 before:-skew-x-12 " +
  "before:bg-linear-to-r before:from-transparent before:via-(--chrome-sheen) before:to-transparent before:transition-none " +
  "hover:not-data-disabled:before:translate-x-[450%] hover:not-data-disabled:before:transition-transform " +
  "hover:not-data-disabled:before:duration-700 hover:not-data-disabled:before:ease-sk-out motion-reduce:before:hidden " +
  "transition-[background-color,box-shadow,scale] duration-(--sk-motion-fast) ease-sk-out " +
  "motion-safe:active:not-data-disabled:scale-[0.97] " +
  "focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-sk-ring " +
  "data-disabled:cursor-not-allowed data-disabled:opacity-45";

const SIZES: Record<Size, { trigger: string; icon: string }> = {
  sm: { trigger: "h-8 rounded-lg pr-3 pl-3.5 text-[13px]/5", icon: "size-3.5" },
  md: { trigger: "h-10 rounded-xl pr-3.5 pl-5 text-sm/5", icon: "size-4" },
  lg: { trigger: "h-12 rounded-[14px] pr-4.5 pl-6 text-[15px]/6", icon: "size-4" },
};

// The label sits above the sheen.
const FACE = "relative z-[1] inline-flex items-center gap-1.5";

const CHEVRON =
  "shrink-0 text-sk-muted motion-safe:transition-transform motion-safe:duration-(--sk-motion-base) " +
  "motion-safe:ease-sk-out group-data-popup-open/trigger:rotate-180";

// Grows out of the button (Base UI's transform origin) from 98%, fading in and sliding a few pixels from
// the side it opens on. It closes a step quicker. Under reduced motion it only fades.
const POPUP =
  "relative isolate max-h-(--available-height) min-w-(--anchor-width) w-max max-w-72 origin-(--transform-origin) " +
  "overflow-y-auto rounded-xl bg-sk-surface p-1 text-sk-ink outline-none dark:bg-sk-raised " +
  // The reflection, kept faint so the rows stay easy to read.
  "bg-[image:linear-gradient(180deg,var(--chrome-top),var(--chrome-mid)_42%,var(--chrome-low)_62%,var(--chrome-lift))] " +
  // Bevel, foot, machined edge and drop, all neutral, in one shadow list.
  "[box-shadow:inset_0_1px_0_var(--chrome-bevel),inset_0_-1px_0_var(--chrome-foot),0_0_0_1px_var(--chrome-edge),0_2px_4px_var(--chrome-drop),0_16px_32px_-12px_var(--chrome-drop)] " +
  // Silver.
  "[--chrome-top:transparent] [--chrome-mid:color-mix(in_oklab,black_2%,transparent)] " +
  "[--chrome-low:color-mix(in_oklab,black_6%,transparent)] [--chrome-lift:color-mix(in_oklab,black_2%,transparent)] " +
  "[--chrome-bevel:white] [--chrome-foot:color-mix(in_oklab,white_70%,transparent)] " +
  "[--chrome-edge:color-mix(in_oklab,black_16%,transparent)] [--chrome-drop:color-mix(in_oklab,black_16%,transparent)] " +
  "[--ch-shade:color-mix(in_oklab,black_16%,transparent)] [--ch-lip:color-mix(in_oklab,white_85%,transparent)] " +
  // Gunmetal.
  "dark:[--chrome-top:color-mix(in_oklab,white_9%,transparent)] dark:[--chrome-mid:color-mix(in_oklab,white_3%,transparent)] " +
  "dark:[--chrome-low:color-mix(in_oklab,black_18%,transparent)] dark:[--chrome-lift:color-mix(in_oklab,white_4%,transparent)] " +
  "dark:[--chrome-bevel:color-mix(in_oklab,white_18%,transparent)] dark:[--chrome-foot:color-mix(in_oklab,white_5%,transparent)] " +
  "dark:[--chrome-edge:color-mix(in_oklab,black_80%,transparent)] dark:[--chrome-drop:color-mix(in_oklab,black_70%,transparent)] " +
  "dark:[--ch-shade:color-mix(in_oklab,black_55%,transparent)] dark:[--ch-lip:color-mix(in_oklab,white_7%,transparent)] " +
  "transition-[opacity,scale,translate] duration-(--sk-motion-base) ease-sk-out " +
  "data-ending-style:duration-(--sk-motion-base-exit) data-starting-style:opacity-0 data-ending-style:opacity-0 " +
  "motion-safe:data-starting-style:scale-98 motion-safe:data-ending-style:scale-98 " +
  "motion-safe:data-[side=bottom]:data-starting-style:-translate-y-1 " +
  "motion-safe:data-[side=top]:data-starting-style:translate-y-1";

// Struck into the metal: a light edge under the letters in light mode, a dark one above them in dark mode.
const ITEM =
  "relative isolate flex h-8 min-w-44 cursor-default items-center gap-6 rounded-lg px-2.5 text-sm font-medium " +
  "outline-none select-none text-shadow-[0_1px_0] text-shadow-white/80 dark:text-shadow-[0_-1px_0] " +
  "dark:text-shadow-black/50 data-disabled:opacity-45";

// A neutral recess milled into the plate: shaded along its top edge, caught by light along its foot.
const HIGHLIGHT =
  "absolute inset-0 -z-10 rounded-[inherit] bg-sk-menu-on " +
  "[box-shadow:inset_0_1px_2px_var(--ch-shade),0_1px_0_var(--ch-lip)]";

const DANGER = "text-sk-danger";

const SHORTCUT = "ml-auto font-sans text-xs tracking-wide text-sk-muted tabular-nums";

const GROUP_LABEL =
  "px-2.5 pt-2 pb-1 text-[11px]/4 font-semibold tracking-[0.08em] text-sk-muted uppercase select-none " +
  "text-shadow-[0_1px_0] text-shadow-white/80 dark:text-shadow-[0_-1px_0] dark:text-shadow-black/50";

// An engraved line: a dark cut with the light caught along its lower edge.
const SEPARATOR = "-mx-1 my-1 h-0.5 [box-shadow:inset_0_1px_0_var(--ch-shade),inset_0_-1px_0_var(--ch-lip)]";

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
        <span className={FACE}>
          {triggerLabel}
          <svg className={join(CHEVRON, s.icon)} viewBox="0 0 16 16" fill="none" aria-hidden="true">
            <path d="M4.5 6.5L8 10l3.5-3.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </span>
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
