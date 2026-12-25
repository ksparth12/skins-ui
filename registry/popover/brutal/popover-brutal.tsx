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
 * Brutal: the Brutal secondary button opens a square panel with a thick ink outline, a hard ink shadow and
 * a sharp tail of the same outline aimed at the button. The title is bold capitals and the action is the
 * Brutal primary button. It snaps in: a quick drop of a few pixels from the side it opens on, with no
 * growing, so hard edges stay hard, and out quicker still. Under reduced motion it only fades.
 */
const TRIGGER =
  // The colour is named inside the shadow: with a variable offset, a separate colour utility would be ignored.
  "inline-flex shrink-0 cursor-pointer items-center justify-center border-2 border-sk-ink bg-sk-hue-100 " +
  "font-extrabold tracking-[0.08em] whitespace-nowrap text-black uppercase select-none " +
  "shadow-[var(--brutal-offset)_var(--brutal-offset)_0_0_var(--sk-ink)] " +
  "transition-[background-color,box-shadow,translate] duration-(--sk-motion-fast) ease-sk-out " +
  "hover:not-data-disabled:bg-sk-hue-200 data-popup-open:bg-sk-hue-200 dark:bg-sk-hue-200 " +
  "dark:hover:not-data-disabled:bg-sk-hue-300 dark:data-popup-open:bg-sk-hue-300 " +
  "active:not-data-disabled:translate-x-(--brutal-offset) active:not-data-disabled:translate-y-(--brutal-offset) " +
  "active:not-data-disabled:shadow-[0_0_0_0] motion-reduce:active:not-data-disabled:translate-none " +
  "focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-sk-ring " +
  "data-disabled:cursor-not-allowed data-disabled:opacity-45";

const SIZES: Record<Size, string> = {
  sm: "[--brutal-offset:3px] h-8 px-3 text-[11px]/4",
  md: "[--brutal-offset:4px] h-10 px-4 text-xs/4",
  lg: "[--brutal-offset:5px] h-12 px-5 text-[13px]/5",
};

const POPUP =
  "relative w-72 max-w-(--available-width) border-2 border-sk-ink bg-sk-surface p-4 text-sk-ink outline-none " +
  // A drop shadow rather than a box shadow, so the tail casts the same hard shadow as one shape with the panel.
  "drop-shadow-[4px_4px_0_var(--sk-ink)] " +
  "transition-[opacity,translate] duration-(--sk-motion-fast) ease-sk-out " +
  "data-ending-style:duration-(--sk-motion-fast-exit) data-starting-style:opacity-0 data-ending-style:opacity-0 " +
  "data-[side=top]:data-starting-style:translate-y-1.5 data-[side=bottom]:data-starting-style:-translate-y-1.5 " +
  "data-[side=left]:data-starting-style:translate-x-1.5 data-[side=right]:data-starting-style:-translate-x-1.5 " +
  "motion-reduce:transition-opacity motion-reduce:data-starting-style:translate-none";

// The tail starts on the outline, so its fill breaks the edge there and its own ink lines carry it on.
// Base UI places it from the outer edge, so it moves back by the width of the outline to sit centred.
const ARROW =
  "flex h-2.5 w-4 data-[side=left]:h-4 data-[side=left]:w-2.5 data-[side=right]:h-4 data-[side=right]:w-2.5 " +
  "data-[side=top]:top-full data-[side=bottom]:bottom-full data-[side=left]:left-full data-[side=right]:right-full " +
  "data-[side=top]:-ml-0.5 data-[side=bottom]:-ml-0.5 data-[side=left]:-mt-0.5 data-[side=right]:-mt-0.5 " +
  "data-[side=bottom]:*:rotate-180 data-[side=left]:*:-rotate-90 data-[side=right]:*:rotate-90";

const TITLE = "pr-8 text-xs/4 font-extrabold tracking-[0.08em] text-balance uppercase";

const DESCRIPTION = "mt-2 pr-2 text-[13px]/5 font-medium text-pretty text-sk-ink/75";

const BODY = "mt-3";

const ACTION =
  "inline-flex h-8 cursor-pointer items-center border-2 border-sk-ink bg-sk-accent px-3 text-[11px]/4 font-extrabold " +
  "tracking-[0.08em] text-sk-accent-fg uppercase shadow-[3px_3px_0_0_var(--sk-ink)] outline-none select-none " +
  "transition-[background-color,box-shadow,translate] duration-(--sk-motion-fast) ease-sk-out " +
  "hover:bg-sk-accent-hover active:translate-x-[3px] active:translate-y-[3px] active:shadow-[0_0_0_0] " +
  "motion-reduce:active:translate-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-sk-ring";

const CLOSE =
  "absolute top-2.5 right-2.5 grid size-7 cursor-pointer place-items-center border-2 border-transparent text-sk-ink " +
  "outline-none transition-colors duration-(--sk-motion-fast) ease-sk-out hover:border-sk-ink hover:bg-sk-hover " +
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
              <svg aria-hidden="true" viewBox="0 0 16 10" className="absolute top-1/2 left-1/2 h-2.5 w-4 shrink-0 -translate-1/2 overflow-visible">
                <path d="M0 0h16v1L8 9L0 1Z" className="fill-sk-surface" />
                <path d="M0 1L8 9L16 1" fill="none" strokeWidth="2" className="stroke-sk-ink" />
              </svg>
            </BasePopover.Arrow>
          </BasePopover.Popup>
        </BasePopover.Positioner>
      </BasePopover.Portal>
    </BasePopover.Root>
  );
}
