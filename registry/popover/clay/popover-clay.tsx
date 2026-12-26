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
 * Clay: the Clay secondary button opens a soft, puffy bubble in a tint of your colour, like the Clay
 * tooltip, with a rounded tail aimed at the button. A broad highlight sits on its upper left, a shade
 * gathers along the bottom edge inside and a soft shadow falls below the bubble and its tail alike. It
 * swells out of the tail from 90%, the Clay squeeze in reverse, and settles without overshoot; it closes a
 * step quicker. Under reduced motion it only fades.
 */
const TRIGGER =
  "relative isolate inline-flex shrink-0 cursor-pointer items-center justify-center whitespace-nowrap bg-sk-surface " +
  "font-bold text-sk-ink outline-none select-none inset-shadow-[0_-5px_10px_0] inset-shadow-black/10 " +
  "shadow-[0_10px_20px_-8px] shadow-black/35 before:pointer-events-none before:absolute before:inset-0 before:-z-10 " +
  "before:rounded-[inherit] before:bg-radial-[ellipse_at_30%_0%] before:from-white before:to-transparent before:to-60% " +
  "transition-[background-color,box-shadow,scale] duration-(--sk-motion-fast) ease-sk-out " +
  "hover:not-data-disabled:bg-sk-well data-popup-open:bg-sk-well motion-safe:active:not-data-disabled:scale-[0.96] " +
  "active:not-data-disabled:inset-shadow-[0_4px_10px_0] active:not-data-disabled:inset-shadow-black/22 " +
  "dark:bg-sk-raised dark:inset-shadow-black/40 dark:shadow-black/70 dark:before:from-white/12 " +
  "dark:hover:not-data-disabled:bg-sk-overlay dark:data-popup-open:bg-sk-overlay " +
  "focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-sk-ring " +
  "data-disabled:cursor-not-allowed data-disabled:opacity-45";

const SIZES: Record<Size, string> = {
  sm: "h-8 rounded-xl px-3.5 text-[13px]/5",
  md: "h-10 rounded-2xl px-5 text-sm/5",
  lg: "h-12 rounded-[20px] px-6 text-[15px]/6",
};

const POPUP =
  "relative isolate w-72 max-w-(--available-width) origin-(--transform-origin) rounded-2xl bg-sk-hue-100 p-4 " +
  "text-sk-ink outline-none inset-shadow-[0_-5px_10px_0] inset-shadow-black/10 " +
  "before:pointer-events-none before:absolute before:inset-0 before:-z-10 before:rounded-[inherit] " +
  "before:bg-radial-[ellipse_at_25%_0%] before:from-white/80 before:to-transparent before:to-55% " +
  // A drop shadow rather than a box shadow, so the tail sits in the same soft shadow as the bubble.
  "drop-shadow-[0_8px_12px] drop-shadow-black/20 " +
  "dark:bg-sk-hue-950 dark:inset-shadow-black/40 dark:drop-shadow-black/60 dark:before:from-white/10 " +
  "transition-[opacity,scale] duration-(--sk-motion-base) ease-sk-out " +
  "data-ending-style:duration-(--sk-motion-base-exit) data-starting-style:scale-90 data-starting-style:opacity-0 " +
  "data-ending-style:scale-95 data-ending-style:opacity-0 " +
  "motion-reduce:transition-opacity motion-reduce:data-starting-style:scale-100 " +
  "motion-reduce:data-ending-style:scale-100";

// The tail flares into the bubble with soft curves and tucks a pixel under it, so the two read as one
// piece. Base UI slides it along the edge to stay on the button when the bubble is nudged.
const ARROW =
  "flex h-[11px] w-[22px] data-[side=left]:h-[22px] data-[side=left]:w-[11px] data-[side=right]:h-[22px] " +
  "data-[side=right]:w-[11px] data-[side=top]:top-[calc(100%-1px)] data-[side=bottom]:bottom-[calc(100%-1px)] " +
  "data-[side=left]:left-[calc(100%-1px)] data-[side=right]:right-[calc(100%-1px)] " +
  "data-[side=bottom]:*:rotate-180 data-[side=left]:*:-rotate-90 data-[side=right]:*:rotate-90";

const TITLE = "pr-8 text-sm/5 font-bold text-balance";

const DESCRIPTION = "mt-1 pr-2 text-[13px]/5 font-medium text-pretty text-sk-ink/75";

const BODY = "mt-3";

// The Clay primary button: puffy, and it squeezes in when pressed.
const ACTION =
  "relative isolate inline-flex h-8 cursor-pointer items-center rounded-xl bg-sk-accent-hover px-3.5 text-[13px]/5 " +
  "font-bold text-sk-accent-fg outline-none select-none inset-shadow-[0_-5px_10px_0] inset-shadow-black/18 " +
  "shadow-[0_10px_20px_-8px] shadow-black/35 before:pointer-events-none before:absolute before:inset-0 before:-z-10 " +
  "before:rounded-[inherit] before:bg-radial-[ellipse_at_30%_0%] before:from-white/30 before:to-transparent " +
  "before:to-60% transition-[background-color,box-shadow,scale] duration-(--sk-motion-fast) ease-sk-out " +
  "hover:bg-sk-accent-active motion-safe:active:scale-[0.96] active:inset-shadow-[0_4px_10px_0] " +
  "active:inset-shadow-black/22 dark:shadow-black/70 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 " +
  "focus-visible:outline-sk-ring";

const CLOSE =
  "absolute top-2.5 right-2.5 grid size-7 cursor-pointer place-items-center rounded-full text-sk-ink/65 outline-none " +
  "transition-[background-color,color,scale] duration-(--sk-motion-fast) ease-sk-out hover:bg-black/6 " +
  "hover:text-sk-ink motion-safe:active:scale-[0.92] dark:hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-solid " +
  "focus-visible:outline-offset-2 focus-visible:outline-sk-ring pointer-coarse:top-1 pointer-coarse:right-1 " +
  "pointer-coarse:size-10";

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
          sideOffset={13}
          collisionPadding={8}
          arrowPadding={16}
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
            <BasePopover.Arrow className={ARROW}>
              <svg aria-hidden="true" viewBox="0 0 18 9" className="absolute top-1/2 left-1/2 h-[11px] w-[22px] shrink-0 -translate-1/2">
                <path d="M0 0h18c-3.6 0-5.6 2.7-7 5.6q-2 3.6-4 0C5.6 2.7 3.6 0 0 0Z" className="fill-sk-hue-100 dark:fill-sk-hue-950" />
                {/* Hanging below, the tail is in the shade gathered along the bottom of the bubble. */}
                <path d="M0 0h18c-3.6 0-5.6 2.7-7 5.6q-2 3.6-4 0C5.6 2.7 3.6 0 0 0Z" className="hidden fill-black/6 in-data-[side=top]:block dark:fill-black/25" />
              </svg>
            </BasePopover.Arrow>
          </BasePopover.Popup>
        </BasePopover.Positioner>
      </BasePopover.Portal>
    </BasePopover.Root>
  );
}
