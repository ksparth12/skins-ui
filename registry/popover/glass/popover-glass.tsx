"use client";

import { Popover as BasePopover } from "@base-ui/react/popover";
import type { ComponentPropsWithRef, ReactNode } from "react";

type Size = "sm" | "md" | "lg";
type Side = "top" | "right" | "bottom" | "left";
type Align = "start" | "center" | "end";

export type PopoverProps = Omit<ComponentPropsWithRef<typeof BasePopover.Trigger>, "children" | "className" | "title"> & {
  /** The label of the button that opens it. */
  triggerLabel?: string;
  /** The heading of the panel, read out when it opens. */
  title?: string;
  /** The lines under the title. */
  description?: string;
  /** A button at the foot of the panel that runs onAction and closes it. Leave it empty for none. */
  actionLabel?: string;
  /** Called when the action button is pressed, just before it closes. */
  onAction?: () => void;
  /** Where it opens. It moves to the other side when there is no room. */
  side?: Side;
  /** Which part of the button it lines up with. */
  align?: Align;
  /** A button 32, 40 or 48 pixels tall. */
  size?: Size;
  /** Anything else to show under the lines, such as a small form. */
  children?: ReactNode;
  /** Open when it first renders. */
  defaultOpen?: boolean;
  /** Controls whether it is open. Pair it with onOpenChange. */
  open?: boolean;
  /** Called with true when it opens and false when it closes. */
  onOpenChange?: (open: boolean) => void;
  className?: string;
};

/*
 * Glass: the Glass secondary pill opens a frosted pane like the Glass select's list: milky in the light,
 * smoked in the dark, with a sheen across its top and 16px corners. It has no tail: a frosted tail cannot
 * join the pane without a seam, as on the Glass tooltip. It fades in as the frost gathers: the blur behind
 * it grows from nothing while the pane grows out of the button from 96% and slides a few pixels from the
 * side it opens on. It closes a step quicker. Under reduced motion it only fades, already frosted.
 */
const TRIGGER =
  "relative isolate inline-flex shrink-0 cursor-pointer items-center justify-center rounded-full bg-white/45 " +
  "font-medium whitespace-nowrap text-sk-ink outline-none select-none backdrop-blur-md backdrop-saturate-150 " +
  "inset-ring inset-ring-white/70 inset-shadow-[0_1px_0_0] inset-shadow-white shadow-[0_1px_2px_0,0_12px_28px_-12px] " +
  "shadow-black/25 before:pointer-events-none before:absolute before:inset-x-px before:top-px before:h-1/2 " +
  "before:rounded-t-[inherit] before:bg-linear-to-b before:from-white/18 before:to-transparent " +
  "transition-[background-color,box-shadow,scale] duration-(--sk-motion-fast) ease-sk-out " +
  "hover:not-data-disabled:bg-white/60 data-popup-open:bg-white/60 active:not-data-disabled:bg-white/35 " +
  "motion-safe:active:not-data-disabled:scale-[0.97] focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 " +
  "focus-visible:outline-sk-ring " +
  // In the dark the pane is smoked rather than milky, so its light label holds over bright colour.
  "dark:bg-black/28 dark:inset-ring-white/16 dark:inset-shadow-white/30 dark:shadow-black/55 " +
  "dark:hover:not-data-disabled:bg-black/36 dark:data-popup-open:bg-black/36 dark:active:not-data-disabled:bg-black/44 " +
  "data-disabled:cursor-not-allowed data-disabled:opacity-45";

const SIZES: Record<Size, string> = {
  sm: "h-8 px-3.5 text-[13px]/5",
  md: "h-10 px-5 text-sm/5",
  lg: "h-12 px-6 text-[15px]/6",
};

// The sheen sits behind the words, across the upper half of the pane.
const POPUP =
  "relative isolate w-72 max-w-(--available-width) origin-(--transform-origin) rounded-2xl bg-white/55 p-4 " +
  "text-sk-ink outline-none backdrop-blur-xl backdrop-saturate-150 inset-ring inset-ring-white/70 " +
  "inset-shadow-[0_1px_0_0] inset-shadow-white shadow-[0_1px_2px_0,0_16px_32px_-12px] shadow-black/25 " +
  "before:pointer-events-none before:absolute before:inset-x-px before:top-px before:-z-10 before:h-1/2 " +
  "before:rounded-t-[inherit] before:bg-linear-to-b before:from-white/25 before:to-transparent " +
  "dark:bg-black/35 dark:inset-ring-white/16 dark:inset-shadow-white/30 dark:shadow-black/60 dark:before:from-white/10 " +
  "transition-[opacity,scale,translate,backdrop-filter] duration-(--sk-motion-slow) ease-sk-out " +
  "data-ending-style:duration-(--sk-motion-base-exit) data-starting-style:scale-96 data-starting-style:opacity-0 " +
  "data-ending-style:scale-96 data-ending-style:opacity-0 " +
  "motion-safe:data-starting-style:backdrop-blur-none motion-safe:data-ending-style:backdrop-blur-none " +
  "data-[side=top]:data-starting-style:translate-y-1 data-[side=bottom]:data-starting-style:-translate-y-1 " +
  "data-[side=left]:data-starting-style:translate-x-1 data-[side=right]:data-starting-style:-translate-x-1 " +
  "motion-reduce:transition-opacity motion-reduce:data-starting-style:scale-100 " +
  "motion-reduce:data-ending-style:scale-100 motion-reduce:data-starting-style:translate-none";

const TITLE = "pr-8 text-sm/5 font-semibold text-balance";

const DESCRIPTION = "mt-1 pr-2 text-[13px]/5 text-pretty text-sk-ink/72";

const BODY = "mt-3";

const ACTION =
  "relative isolate inline-flex h-8 cursor-pointer items-center rounded-full bg-sk-accent-hover/85 px-3.5 " +
  "text-[13px]/5 font-medium text-sk-accent-fg outline-none select-none backdrop-blur-md backdrop-saturate-150 " +
  "inset-ring inset-ring-white/25 inset-shadow-[0_1px_0_0] inset-shadow-white/50 shadow-[0_1px_2px_0] " +
  "shadow-black/20 transition-[background-color,scale] duration-(--sk-motion-fast) ease-sk-out " +
  "hover:bg-sk-accent-active/85 active:bg-sk-accent-active motion-safe:active:scale-[0.97] " +
  "focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-sk-ring";

const CLOSE =
  "absolute top-2.5 right-2.5 grid size-7 cursor-pointer place-items-center rounded-full text-sk-ink/70 outline-none " +
  "transition-colors duration-(--sk-motion-fast) ease-sk-out hover:bg-white/50 hover:text-sk-ink active:bg-white/35 " +
  "dark:hover:bg-white/12 dark:active:bg-white/8 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 " +
  "focus-visible:outline-sk-ring pointer-coarse:top-1 pointer-coarse:right-1 pointer-coarse:size-10";

const SIDES: readonly Side[] = ["top", "right", "bottom", "left"];
const ALIGNS: readonly Align[] = ["start", "center", "end"];

const join = (...parts: Array<string | false | undefined>) => parts.filter(Boolean).join(" ");

const pick = <T extends string>(value: T | undefined, allowed: readonly T[], fallback: T): T =>
  value && allowed.includes(value) ? value : fallback;

export function Popover({
  triggerLabel = "Open",
  title,
  description,
  actionLabel,
  onAction,
  side,
  align,
  size,
  children,
  defaultOpen,
  open,
  onOpenChange,
  className,
  ...rest
}: PopoverProps) {
  return (
    <BasePopover.Root
      defaultOpen={defaultOpen}
      open={open}
      onOpenChange={onOpenChange ? (next) => onOpenChange(next) : undefined}
    >
      <BasePopover.Trigger {...rest} className={join(TRIGGER, SIZES[pick(size, ["sm", "md", "lg"], "md")], className)}>
        {triggerLabel}
      </BasePopover.Trigger>
      <BasePopover.Portal>
        <BasePopover.Positioner
          side={pick(side, SIDES, "bottom")}
          align={pick(align, ALIGNS, "center")}
          sideOffset={10}
          collisionPadding={8}
          className="z-50"
        >
          <BasePopover.Popup className={POPUP}>
            {title && <BasePopover.Title className={TITLE}>{title}</BasePopover.Title>}
            {description && <BasePopover.Description className={DESCRIPTION}>{description}</BasePopover.Description>}
            {children && <div className={BODY}>{children}</div>}
            {actionLabel && (
              <div className="mt-4 flex justify-end">
                <BasePopover.Close className={ACTION} onClick={() => onAction?.()}>
                  {actionLabel}
                </BasePopover.Close>
              </div>
            )}
            <BasePopover.Close aria-label="Close" className={CLOSE}>
              <svg aria-hidden="true" viewBox="0 0 16 16" fill="none" className="size-4">
                <path d="M4.5 4.5l7 7m0-7l-7 7" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
              </svg>
            </BasePopover.Close>
          </BasePopover.Popup>
        </BasePopover.Positioner>
      </BasePopover.Portal>
    </BasePopover.Root>
  );
}
