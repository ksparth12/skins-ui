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
 * Clay: a soft, puffy bubble in a tint of your colour, like the Clay card, with a rounded tail aimed at
 * the control. A broad highlight sits on its upper left, a shade gathers along the bottom edge inside and
 * a soft shadow falls below the bubble and its tail alike. It swells out of the tail from a little
 * smaller, the Clay squeeze in reverse, and settles without overshoot; it closes a step quicker. Under
 * reduced motion it only fades.
 */
const POPUP =
  "relative isolate max-w-64 origin-(--transform-origin) rounded-xl bg-sk-hue-100 px-3 py-1.5 text-xs/5 " +
  "font-semibold text-balance text-sk-ink inset-shadow-[0_-4px_8px_0] inset-shadow-black/10 " +
  "before:pointer-events-none before:absolute before:inset-0 before:-z-10 before:rounded-[inherit] " +
  "before:bg-radial-[ellipse_at_25%_0%] before:from-white/80 before:to-transparent before:to-55% " +
  // A drop shadow rather than a box shadow, so the tail sits in the same soft shadow as the bubble.
  "drop-shadow-[0_6px_8px] drop-shadow-black/20 " +
  "dark:bg-sk-hue-950 dark:inset-shadow-black/40 dark:drop-shadow-black/60 dark:before:from-white/10 " +
  "transition-[opacity,scale] duration-(--sk-motion-base) ease-sk-out " +
  "data-ending-style:duration-(--sk-motion-base-exit) data-starting-style:scale-90 data-starting-style:opacity-0 " +
  "data-ending-style:scale-95 data-ending-style:opacity-0 data-instant:transition-none " +
  "motion-reduce:transition-opacity motion-reduce:data-starting-style:scale-100 " +
  "motion-reduce:data-ending-style:scale-100";

// The tail flares into the bubble with soft curves and tucks a pixel under it, so the two read as one
// piece. Base UI slides it along the edge to stay on the control when the bubble is nudged.
const ARROW =
  "flex h-[9px] w-[18px] data-[side=left]:h-[18px] data-[side=left]:w-[9px] data-[side=right]:h-[18px] data-[side=right]:w-[9px] " +
  "data-[side=top]:top-[calc(100%-1px)] data-[side=bottom]:bottom-[calc(100%-1px)] " +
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
          <BaseTooltip.Positioner side={where} sideOffset={10} collisionPadding={8} arrowPadding={10} className="z-50">
            <BaseTooltip.Popup {...rest} className={join(POPUP, className)}>
              {content}
              <BaseTooltip.Arrow className={ARROW}>
                <svg aria-hidden="true" viewBox="0 0 18 9" className="absolute top-1/2 left-1/2 h-[9px] w-[18px] shrink-0 -translate-1/2">
                  <path d="M0 0h18c-3.6 0-5.6 2.7-7 5.6q-2 3.6-4 0C5.6 2.7 3.6 0 0 0Z" className="fill-sk-hue-100 dark:fill-sk-hue-950" />
                  {/* Hanging below, the tail is in the shade gathered along the bottom of the bubble. */}
                  <path d="M0 0h18c-3.6 0-5.6 2.7-7 5.6q-2 3.6-4 0C5.6 2.7 3.6 0 0 0Z" className="hidden fill-black/6 in-data-[side=top]:block dark:fill-black/25" />
                </svg>
              </BaseTooltip.Arrow>
            </BaseTooltip.Popup>
          </BaseTooltip.Positioner>
        </BaseTooltip.Portal>
      )}
    </BaseTooltip.Root>
  );
}
