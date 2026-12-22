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
 * Pixel: the message box of an old role-playing game, shrunk to a hint. A deep shade of your colour with
 * a notched border drawn by four flat shadows (ink on a light page, white on a dark one), a white inner
 * line and white text in a pixel font, with a stepped tail aimed at the control. It looks the same in
 * both themes, as the box would on screen. It blinks in and out in hard steps and hops one pixel of the
 * frame from the side it opens on. Under reduced motion it only fades, still in steps. The font is read
 * from --sk-skin-font and falls back to monospace.
 */
const POPUP =
  "[--sk-skin-font:'Geist_Pixel',var(--sk-font-mono)] font-[family-name:var(--sk-skin-font)] relative max-w-64 " +
  "bg-sk-hue-950 px-2.5 py-1.5 text-[13px]/5 font-normal text-balance text-white " +
  "shadow-[0_-3px_0_0,0_3px_0_0,-3px_0_0_0,3px_0_0_0] shadow-sk-ink inset-ring-2 inset-ring-white/85 " +
  "dark:shadow-white " +
  // Opacity in three hard steps; the slide is a single hop of one pixel of the frame, never a glide.
  "transition-[opacity,translate] duration-(--sk-motion-base) ease-[steps(3),steps(2,jump-none)] " +
  "data-ending-style:duration-(--sk-motion-base-exit) data-starting-style:opacity-0 data-ending-style:opacity-0 " +
  "data-instant:transition-none " +
  "data-[side=top]:data-starting-style:translate-y-[3px] data-[side=bottom]:data-starting-style:-translate-y-[3px] " +
  "data-[side=left]:data-starting-style:translate-x-[3px] data-[side=right]:data-starting-style:-translate-x-[3px] " +
  "motion-reduce:transition-opacity motion-reduce:data-starting-style:translate-none";

// The tail steps down in pixels of the frame's own size, outlined in the border colour, and the box's
// colour flows into it through a gap in the border and the inner line. Base UI slides it along the edge
// to stay on the control when the box is nudged.
const ARROW =
  "flex h-3.5 w-[21px] data-[side=left]:h-[21px] data-[side=left]:w-3.5 data-[side=right]:h-[21px] " +
  "data-[side=right]:w-3.5 data-[side=top]:top-[calc(100%-2px)] data-[side=bottom]:bottom-[calc(100%-2px)] " +
  "data-[side=left]:left-[calc(100%-2px)] data-[side=right]:right-[calc(100%-2px)] " +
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
          <BaseTooltip.Positioner side={where} sideOffset={15} collisionPadding={8} arrowPadding={6} className="z-50">
            <BaseTooltip.Popup {...rest} className={join(POPUP, className)}>
              {content}
              <BaseTooltip.Arrow className={ARROW}>
                <svg aria-hidden="true" viewBox="0 0 21 14" shapeRendering="crispEdges" className="absolute top-1/2 left-1/2 h-3.5 w-[21px] shrink-0 -translate-1/2">
                  <path d="M3 5h3v3h3v3h3V8h3V5h3v3h-3v3h-3v3H9v-3H6V8H3Z" className="fill-sk-ink dark:fill-white" />
                  <path d="M3 0h15v5h-3v3h-3v3H9V8H6V5H3Z" className="fill-sk-hue-950" />
                </svg>
              </BaseTooltip.Arrow>
            </BaseTooltip.Popup>
          </BaseTooltip.Positioner>
        </BaseTooltip.Portal>
      )}
    </BaseTooltip.Root>
  );
}
