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
 * Flat: the Flat secondary button opens a panel on the overlay surface with a soft shadow, 12px corners
 * and a small tail of the same surface aimed at the button. The panel grows out of its tail from 96%,
 * fading in and sliding a few pixels from the side it opens on, and closes a step quicker. Under reduced
 * motion it only fades.
 */
const TRIGGER =
  "inline-flex shrink-0 cursor-pointer items-center justify-center whitespace-nowrap bg-sk-surface font-semibold " +
  "text-sk-ink shadow-xs inset-ring inset-ring-black/12 outline-none select-none " +
  "transition-[background-color,box-shadow,scale] duration-(--sk-motion-fast) ease-sk-out " +
  "hover:not-data-disabled:bg-sk-hover data-popup-open:bg-sk-hover active:not-data-disabled:bg-sk-press " +
  "motion-safe:active:not-data-disabled:scale-[0.97] focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 " +
  "focus-visible:outline-sk-ring dark:bg-white/10 dark:shadow-none dark:inset-ring-0 " +
  "dark:hover:not-data-disabled:bg-white/15 dark:data-popup-open:bg-white/15 dark:active:not-data-disabled:bg-white/20 " +
  "data-disabled:cursor-not-allowed data-disabled:opacity-45";

const SIZES: Record<Size, string> = {
  sm: "h-8 rounded-md px-3 text-[13px]/5",
  md: "h-10 rounded-lg px-4 text-sm/5",
  lg: "h-12 rounded-lg px-5 text-[15px]/6",
};

const POPUP =
  "relative w-72 max-w-(--available-width) origin-(--transform-origin) rounded-xl bg-sk-overlay p-4 text-sk-ink " +
  "shadow-sk-popover outline-none transition-[opacity,scale,translate] duration-(--sk-motion-base) ease-sk-out " +
  "data-ending-style:duration-(--sk-motion-base-exit) data-starting-style:scale-96 data-starting-style:opacity-0 " +
  "data-ending-style:scale-96 data-ending-style:opacity-0 " +
  "data-[side=top]:data-starting-style:translate-y-1 data-[side=bottom]:data-starting-style:-translate-y-1 " +
  "data-[side=left]:data-starting-style:translate-x-1 data-[side=right]:data-starting-style:-translate-x-1 " +
  "motion-reduce:transition-opacity motion-reduce:data-starting-style:scale-100 " +
  "motion-reduce:data-ending-style:scale-100 motion-reduce:data-starting-style:translate-none";

// The tail starts on the panel's edge, so its fill covers the hairline ring there and the two read as one
// piece. Base UI slides it along the edge to stay on the button when the panel is nudged.
const ARROW =
  "flex h-2.5 w-5 data-[side=left]:h-5 data-[side=left]:w-2.5 data-[side=right]:h-5 data-[side=right]:w-2.5 " +
  "data-[side=top]:top-full data-[side=bottom]:bottom-full data-[side=left]:left-full data-[side=right]:right-full " +
  "data-[side=bottom]:*:rotate-180 data-[side=left]:*:-rotate-90 data-[side=right]:*:rotate-90";

const TITLE = "pr-8 text-sm/5 font-semibold text-balance";

const DESCRIPTION = "mt-1 pr-2 text-[13px]/5 text-pretty text-sk-muted";

const BODY = "mt-3";

const ACTION =
  "inline-flex h-8 cursor-pointer items-center rounded-md bg-sk-accent px-3 text-[13px]/5 font-semibold " +
  "text-sk-accent-fg shadow-xs outline-none select-none transition-[background-color,scale] " +
  "duration-(--sk-motion-fast) ease-sk-out hover:bg-sk-accent-hover active:bg-sk-accent-active " +
  "motion-safe:active:scale-[0.97] focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 " +
  "focus-visible:outline-sk-ring dark:shadow-none";

const CLOSE =
  "absolute top-2.5 right-2.5 grid size-7 cursor-pointer place-items-center rounded-md text-sk-muted outline-none " +
  "transition-colors duration-(--sk-motion-fast) ease-sk-out hover:bg-sk-hover hover:text-sk-ink " +
  "active:bg-sk-press focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-sk-ring " +
  "pointer-coarse:top-1 pointer-coarse:right-1 pointer-coarse:size-10";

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
          arrowPadding={14}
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
              <svg aria-hidden="true" viewBox="0 0 20 10" className="absolute top-1/2 left-1/2 h-2.5 w-5 shrink-0 -translate-1/2 overflow-visible">
                <path d="M0 0h20L11.5 8.5q-1.5 1.5-3 0Z" className="fill-sk-overlay" />
                <path d="M0 0L8.5 8.5q1.5 1.5 3 0L20 0" fill="none" strokeWidth="1" className="stroke-sk-border" />
              </svg>
            </BasePopover.Arrow>
          </BasePopover.Popup>
        </BasePopover.Positioner>
      </BasePopover.Portal>
    </BasePopover.Root>
  );
}
