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
 * Pixel: the Pixel secondary button opens the message box of an old role-playing game, like the Pixel
 * tooltip: a deep shade of your colour with a notched border drawn by four flat shadows (ink on a light
 * page, white on a dark one), a white inner line, white words in a pixel font and a stepped tail aimed at
 * the button. It looks the same in both themes, as the box would on screen. It fades in while it hops 4px
 * from the side it opens on in whole 2px pixels, so it never stops between two of them and its edges stay
 * sharp; it closes a step quicker. Under reduced motion it only fades. The font is read from
 * --sk-skin-font and falls back to monospace.
 */
const FONT = "[--sk-skin-font:'Geist_Pixel',var(--sk-font-mono)] font-[family-name:var(--sk-skin-font)] font-normal";

const TRIGGER =
  FONT + " m-[3px] inline-flex shrink-0 cursor-pointer items-center justify-center whitespace-nowrap bg-sk-surface " +
  "text-sk-ink outline-none select-none shadow-[0_-3px_0_0,0_3px_0_0,-3px_0_0_0,3px_0_0_0] shadow-sk-ink " +
  "inset-shadow-[0_-3px_0_0] inset-shadow-black/12 " +
  "transition-[background-color,box-shadow,translate] duration-(--sk-motion-fast) " +
  "ease-[var(--sk-ease-out),var(--sk-ease-out),steps(1)] " +
  "hover:not-data-disabled:bg-sk-well data-popup-open:bg-sk-well active:not-data-disabled:translate-y-[2px] " +
  "active:not-data-disabled:inset-shadow-[0_3px_0_0] motion-reduce:active:not-data-disabled:translate-none " +
  "focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-[5px] focus-visible:outline-sk-ring " +
  "data-disabled:cursor-not-allowed data-disabled:opacity-45";

const SIZES: Record<Size, string> = {
  sm: "h-8 px-3 text-[13px]/5",
  md: "h-10 px-4 text-sm/5",
  lg: "h-12 px-5 text-base/6",
};

// The colours fade while the box hops: 4px in two whole 2px steps, so it never stops between pixels.
// Each property has its own easing, in the order of the properties.
const POPUP =
  FONT + " relative w-72 max-w-(--available-width) bg-sk-hue-950 p-4 text-white outline-none " +
  "shadow-[0_-3px_0_0,0_3px_0_0,-3px_0_0_0,3px_0_0_0] shadow-sk-ink inset-ring-2 inset-ring-white/85 dark:shadow-white " +
  "transition-[opacity,translate] duration-(--sk-motion-base) ease-[var(--sk-ease-out),steps(2)] " +
  "data-ending-style:duration-(--sk-motion-base-exit) data-starting-style:opacity-0 data-ending-style:opacity-0 " +
  "data-[side=top]:data-starting-style:translate-y-[4px] data-[side=bottom]:data-starting-style:-translate-y-[4px] " +
  "data-[side=left]:data-starting-style:translate-x-[4px] data-[side=right]:data-starting-style:-translate-x-[4px] " +
  "motion-reduce:transition-opacity motion-reduce:data-starting-style:translate-none";

// The tail steps down in pixels of the frame's own size, outlined in the border colour, and the box's
// colour flows into it through a gap in the border and the inner line. Base UI slides it along the edge
// to stay on the button when the box is nudged.
const ARROW =
  "flex h-3.5 w-[21px] data-[side=left]:h-[21px] data-[side=left]:w-3.5 data-[side=right]:h-[21px] " +
  "data-[side=right]:w-3.5 data-[side=top]:top-[calc(100%-2px)] data-[side=bottom]:bottom-[calc(100%-2px)] " +
  "data-[side=left]:left-[calc(100%-2px)] data-[side=right]:right-[calc(100%-2px)] " +
  "data-[side=bottom]:*:rotate-180 data-[side=left]:*:-rotate-90 data-[side=right]:*:rotate-90";

const TITLE = "pr-8 text-[15px]/5 text-balance";

const DESCRIPTION = "mt-2 pr-2 text-[13px]/5 text-pretty text-white/80";

const BODY = "mt-3";

// The Pixel primary button, framed by the box's own white line.
const ACTION =
  "m-[3px] inline-flex h-8 cursor-pointer items-center bg-sk-accent px-3 text-[13px]/5 text-sk-accent-fg outline-none " +
  "select-none shadow-[0_-3px_0_0,0_3px_0_0,-3px_0_0_0,3px_0_0_0] shadow-white/85 inset-shadow-[0_-3px_0_0] " +
  "inset-shadow-black/30 transition-[background-color,translate] duration-(--sk-motion-fast) " +
  "ease-[var(--sk-ease-out),steps(1)] hover:bg-sk-accent-hover active:translate-y-[2px] active:inset-shadow-[0_3px_0_0] " +
  "motion-reduce:active:translate-none " +
  "focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-[5px] focus-visible:outline-sk-ring";

const CLOSE =
  "absolute top-2.5 right-2.5 grid size-7 cursor-pointer place-items-center text-white/80 outline-none " +
  "hover:bg-white/15 hover:text-white active:bg-white/25 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 " +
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
          sideOffset={18}
          collisionPadding={8}
          arrowPadding={8}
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
              <svg aria-hidden="true" viewBox="0 0 10 10" shapeRendering="crispEdges" className="size-2.5">
                <path d="M0 0h2v2h2v2h2V2h2V0h2v2H8v2H6v2h2v2h2v2H8V8H6V6H4v2H2v2H0V8h2V6h2V4H2V2H0Z" fill="currentColor" />
              </svg>
            </BasePopover.Close>
            <BasePopover.Arrow className={ARROW}>
              <svg aria-hidden="true" viewBox="0 0 21 14" shapeRendering="crispEdges" className="absolute top-1/2 left-1/2 h-3.5 w-[21px] shrink-0 -translate-1/2">
                <path d="M3 5h3v3h3v3h3V8h3V5h3v3h-3v3h-3v3H9v-3H6V8H3Z" className="fill-sk-ink dark:fill-white" />
                <path d="M3 0h15v5h-3v3h-3v3H9V8H6V5H3Z" className="fill-sk-hue-950" />
              </svg>
            </BasePopover.Arrow>
          </BasePopover.Popup>
        </BasePopover.Positioner>
      </BasePopover.Portal>
    </BasePopover.Root>
  );
}
