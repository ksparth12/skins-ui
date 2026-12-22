"use client";

import { Tooltip as BaseTooltip } from "@base-ui/react/tooltip";
import { isValidElement, type ComponentPropsWithRef, type ReactElement, type ReactNode } from "react";

type Side = "top" | "right" | "bottom" | "left";

export type TooltipProps = Omit<ComponentPropsWithRef<typeof BaseTooltip.Popup>, "children" | "className" | "content"> & {
  /** The element it describes. Pass one focusable element, such as a button. */
  children?: ReactNode;
  /** The hint. Keep it to a few words, and never put anything you need to click in it. */
  content?: string;
  /** Where it opens. It moves to another side when there is no room. */
  side?: Side;
  /** How long the pointer rests before it opens, in milliseconds. Focus opens it at once. */
  delay?: number;
  /** Open when it first renders. */
  defaultOpen?: boolean;
  /** Controls whether it is open. Pair it with onOpenChange. */
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  className?: string;
};

/*
 * Flat: a small chip in ink with the page colour for text, so it reads on any surface, and a small ink
 * tip with a softened point aimed at the control. It fades in, grows out of the tip from 96% and slides
 * a few pixels from the side it opens on. Under reduced motion it only fades.
 */
const POPUP =
  "relative max-w-64 origin-(--transform-origin) rounded-md bg-sk-ink px-2 py-1 text-xs/5 font-semibold text-balance " +
  "text-sk-floor shadow-sk-popover " +
  "transition-[opacity,scale,translate] duration-(--sk-motion-base) ease-sk-out " +
  "data-ending-style:duration-(--sk-motion-base-exit) data-starting-style:scale-96 data-starting-style:opacity-0 " +
  "data-ending-style:scale-96 data-ending-style:opacity-0 data-instant:transition-none " +
  "data-[side=top]:data-starting-style:translate-y-1 data-[side=bottom]:data-starting-style:-translate-y-1 " +
  "data-[side=left]:data-starting-style:translate-x-1 data-[side=right]:data-starting-style:-translate-x-1 " +
  "motion-reduce:transition-opacity motion-reduce:data-starting-style:scale-100 " +
  "motion-reduce:data-ending-style:scale-100 motion-reduce:data-starting-style:translate-none";

// The tip tucks a pixel under the chip so the two read as one piece. Base UI slides it along the edge
// to stay on the control when the chip is nudged, and the chip grows out of it.
const ARROW =
  "flex h-1.5 w-2.5 data-[side=left]:h-2.5 data-[side=left]:w-1.5 data-[side=right]:h-2.5 " +
  "data-[side=right]:w-1.5 data-[side=top]:top-[calc(100%-1px)] data-[side=bottom]:bottom-[calc(100%-1px)] " +
  "data-[side=left]:left-[calc(100%-1px)] data-[side=right]:right-[calc(100%-1px)] " +
  "data-[side=bottom]:*:rotate-180 data-[side=left]:*:-rotate-90 data-[side=right]:*:rotate-90";

const TRIGGER = "rounded-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sk-ring";

const SIDES: readonly Side[] = ["top", "right", "bottom", "left"];

const join = (...parts: Array<string | false | undefined>) => parts.filter(Boolean).join(" ");

export function Tooltip({ children, content, side, delay = 600, defaultOpen, open, onOpenChange, className, ...rest }: TooltipProps) {
  const where = side && SIDES.includes(side) ? side : "top";
  const wait = typeof delay === "number" && delay >= 0 ? delay : 600;
  // One element becomes the trigger itself, so it keeps its own look; plain text gets a button.
  const trigger = isValidElement(children) ? (
    <BaseTooltip.Trigger delay={wait} render={children as ReactElement<Record<string, unknown>>} />
  ) : (
    <BaseTooltip.Trigger delay={wait} className={TRIGGER}>
      {children}
    </BaseTooltip.Trigger>
  );
  return (
    <BaseTooltip.Root defaultOpen={defaultOpen} open={open} onOpenChange={onOpenChange ? (next) => onOpenChange(next) : undefined}>
      {trigger}
      {content && (
        <BaseTooltip.Portal>
          <BaseTooltip.Positioner side={where} sideOffset={8} collisionPadding={8} arrowPadding={6} className="z-50">
            <BaseTooltip.Popup {...rest} className={join(POPUP, className)}>
              {content}
              <BaseTooltip.Arrow className={ARROW}>
                <svg aria-hidden="true" viewBox="0 0 10 6" className="absolute top-1/2 left-1/2 h-1.5 w-2.5 shrink-0 -translate-1/2 fill-sk-ink">
                  <path d="M0 0h10v1L5.7 5.3q-.7.7-1.4 0L0 1Z" />
                </svg>
              </BaseTooltip.Arrow>
            </BaseTooltip.Popup>
          </BaseTooltip.Positioner>
        </BaseTooltip.Portal>
      )}
    </BaseTooltip.Root>
  );
}
