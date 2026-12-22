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
 * Glass: a frosted pill that blurs what is behind it, lit by a bright rim and a soft sheen on its upper
 * half, with a neutral shadow below: the same pane as the Glass toast and modal. It fades in, grows from
 * 96% and slides a few pixels from the side it opens on. Under reduced motion it only fades.
 */
const POPUP =
  "relative isolate max-w-64 origin-(--transform-origin) rounded-2xl bg-white/55 px-3 py-1.5 text-xs/5 " +
  "font-medium text-balance text-sk-ink backdrop-blur-xl backdrop-saturate-150 inset-ring inset-ring-white/70 " +
  "inset-shadow-[0_1px_0_0] inset-shadow-white shadow-[0_1px_2px_0,0_12px_28px_-12px] shadow-black/25 " +
  "before:pointer-events-none before:absolute before:inset-x-px before:top-px before:-z-10 before:h-1/2 " +
  "before:rounded-t-[inherit] before:bg-linear-to-b before:from-white/25 before:to-transparent " +
  // In the dark the pane is smoked like the Glass toast: the colour behind still shows through it, and
  // the sheen and rim keep it reading as glass rather than paint, while its light text holds.
  "dark:bg-black/40 dark:inset-ring-white/16 dark:inset-shadow-white/30 dark:shadow-black/60 " +
  "dark:before:from-white/12 " +
  "transition-[opacity,scale,translate] duration-(--sk-motion-base) ease-sk-out " +
  "data-ending-style:duration-(--sk-motion-base-exit) data-starting-style:scale-96 data-starting-style:opacity-0 " +
  "data-ending-style:scale-96 data-ending-style:opacity-0 data-instant:transition-none " +
  "data-[side=top]:data-starting-style:translate-y-1 data-[side=bottom]:data-starting-style:-translate-y-1 " +
  "data-[side=left]:data-starting-style:translate-x-1 data-[side=right]:data-starting-style:-translate-x-1 " +
  "motion-reduce:transition-opacity motion-reduce:data-starting-style:scale-100 " +
  "motion-reduce:data-ending-style:scale-100 motion-reduce:data-starting-style:translate-none";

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
