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
 * Brutal: a square tag with a thick ink outline and a hard shadow in ink, on a tint of your colour, with
 * the hint in bold capitals. It drops in a few pixels from the side it opens on, with no growth. Under
 * reduced motion it only fades.
 */
const POPUP =
  "max-w-64 border-2 border-sk-ink bg-sk-hue-100 px-2.5 py-1.5 text-[11px]/4 font-extrabold tracking-[0.08em] " +
  "text-balance text-black uppercase shadow-[3px_3px_0_0_var(--sk-ink)] dark:bg-sk-hue-200 " +
  "transition-[opacity,translate] duration-(--sk-motion-base) ease-sk-out " +
  "data-ending-style:duration-(--sk-motion-base-exit) data-starting-style:opacity-0 data-ending-style:opacity-0 " +
  "data-instant:transition-none " +
  "data-[side=top]:data-starting-style:translate-y-1.5 data-[side=bottom]:data-starting-style:-translate-y-1.5 " +
  "data-[side=left]:data-starting-style:translate-x-1.5 data-[side=right]:data-starting-style:-translate-x-1.5 " +
  "motion-reduce:transition-opacity";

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
          <BaseTooltip.Positioner side={where} sideOffset={8} collisionPadding={8} className="z-50">
            <BaseTooltip.Popup {...rest} className={join(POPUP, className)}>
              {content}
            </BaseTooltip.Popup>
          </BaseTooltip.Positioner>
        </BaseTooltip.Portal>
      )}
    </BaseTooltip.Root>
  );
}
