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
 * Neumorph: the Neumorph secondary button opens a soft panel pushed out of the page, lit from the upper
 * left like the Neumorph card: the face curves from lit to shaded, a thin bright rim catches the top-left
 * edge and a soft shade falls to the lower right. It has no tail, since a soft shadow can't follow one.
 * The button sinks in while the panel is open. The panel rises out of the page as it opens: it grows from
 * 96% while its shadows spread from flat. It closes a step quicker. Under reduced motion it only fades.
 * Shadows are only white and black, each part's in one list.
 */
const LIGHT =
  "[--nm-lit:color-mix(in_oklab,white_90%,transparent)] [--nm-shade:color-mix(in_oklab,black_14%,transparent)] " +
  "dark:[--nm-lit:color-mix(in_oklab,white_6%,transparent)] dark:[--nm-shade:color-mix(in_oklab,black_75%,transparent)]";

const RAISED =
  LIGHT + " " +
  "bg-[image:linear-gradient(145deg,var(--nm-a),var(--nm-b))] " +
  "[box-shadow:inset_1px_1px_0_var(--nm-rim),inset_-1px_-1px_0_var(--nm-shade),-4px_-4px_10px_var(--nm-lit),5px_5px_12px_var(--nm-shade)]";

const TRIGGER =
  RAISED + " " +
  "relative isolate inline-flex shrink-0 cursor-pointer items-center justify-center whitespace-nowrap bg-sk-surface " +
  "font-semibold text-sk-ink outline-none select-none " +
  "[--nm-a:transparent] [--nm-b:color-mix(in_oklab,black_6%,transparent)] [--nm-rim:white] " +
  "hover:not-data-disabled:bg-sk-well dark:bg-sk-raised dark:hover:not-data-disabled:bg-sk-overlay " +
  "dark:[--nm-a:color-mix(in_oklab,white_7%,transparent)] dark:[--nm-b:color-mix(in_oklab,black_25%,transparent)] " +
  "dark:[--nm-rim:color-mix(in_oklab,white_9%,transparent)] " +
  // It sinks in while held, and stays in while its panel is open: the curve turns over and the shade moves
  // inside. The two outer layers stay, flat and clear, so the shadow slides between raised and sunk.
  "active:not-data-disabled:bg-[image:linear-gradient(325deg,var(--nm-a),var(--nm-b))] " +
  "active:not-data-disabled:[box-shadow:inset_3px_3px_7px_var(--nm-shade),inset_-2px_-2px_6px_var(--nm-rim),0_0_0_transparent,0_0_0_transparent] " +
  "data-popup-open:bg-[image:linear-gradient(325deg,var(--nm-a),var(--nm-b))] " +
  "data-popup-open:[box-shadow:inset_3px_3px_7px_var(--nm-shade),inset_-2px_-2px_6px_var(--nm-rim),0_0_0_transparent,0_0_0_transparent] " +
  "transition-[background-color,color,box-shadow] duration-(--sk-motion-fast) ease-sk-out " +
  "focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-sk-ring " +
  "data-disabled:cursor-not-allowed data-disabled:opacity-45";

const SIZES: Record<Size, string> = {
  sm: "h-8 rounded-xl px-3.5 text-[13px]/5",
  md: "h-10 rounded-[14px] px-5 text-sm/5",
  lg: "h-12 rounded-2xl px-6 text-[15px]/6",
};

const POPUP =
  "relative w-72 max-w-(--available-width) origin-(--transform-origin) rounded-[20px] bg-sk-surface p-4 " +
  "text-sk-ink outline-none " +
  "[--nm-a:transparent] [--nm-b:color-mix(in_oklab,black_6%,transparent)] [--nm-rim:white] " +
  "[--nm-lit:color-mix(in_oklab,white_90%,transparent)] [--nm-shade:color-mix(in_oklab,black_17%,transparent)] " +
  "[--nm-edge:color-mix(in_oklab,black_6%,transparent)] " +
  "dark:[--nm-a:color-mix(in_oklab,white_9%,transparent)] dark:[--nm-b:color-mix(in_oklab,black_35%,transparent)] " +
  "dark:[--nm-rim:color-mix(in_oklab,white_13%,transparent)] dark:[--nm-lit:color-mix(in_oklab,white_4%,transparent)] " +
  "dark:[--nm-shade:color-mix(in_oklab,black_90%,transparent)] dark:[--nm-edge:color-mix(in_oklab,black_70%,transparent)] " +
  "bg-[image:linear-gradient(145deg,var(--nm-a),var(--nm-b))] " +
  "[box-shadow:inset_1px_1px_0_var(--nm-rim),inset_-1px_-1px_0_var(--nm-edge),-8px_-8px_20px_var(--nm-lit),12px_12px_30px_var(--nm-shade)] " +
  // While it opens and closes, its shadows lie flat under it, so it rises out of the page and sinks back.
  "data-starting-style:[box-shadow:inset_1px_1px_0_var(--nm-rim),inset_-1px_-1px_0_var(--nm-edge),0_0_0_var(--nm-lit),0_0_0_var(--nm-shade)] " +
  "data-ending-style:[box-shadow:inset_1px_1px_0_var(--nm-rim),inset_-1px_-1px_0_var(--nm-edge),0_0_0_var(--nm-lit),0_0_0_var(--nm-shade)] " +
  "transition-[opacity,scale,box-shadow] duration-(--sk-motion-base) ease-sk-out " +
  "data-ending-style:duration-(--sk-motion-base-exit) data-starting-style:scale-96 data-starting-style:opacity-0 " +
  "data-ending-style:scale-96 data-ending-style:opacity-0 " +
  "motion-reduce:transition-opacity motion-reduce:data-starting-style:scale-100 " +
  "motion-reduce:data-ending-style:scale-100";

const TITLE = "pr-8 text-sm/5 font-semibold text-balance";

const DESCRIPTION = "mt-1 pr-2 text-[13px]/5 text-pretty text-sk-muted";

const BODY = "mt-3";

// The Neumorph primary button: your colour, raised, and it sinks in when pressed.
const ACTION =
  RAISED + " " +
  "active:bg-[image:linear-gradient(325deg,var(--nm-a),var(--nm-b))] " +
  "active:[box-shadow:inset_3px_3px_7px_var(--nm-shade),inset_-2px_-2px_6px_var(--nm-rim),0_0_0_transparent,0_0_0_transparent] " +
  "[--nm-a:color-mix(in_oklab,white_20%,transparent)] [--nm-b:color-mix(in_oklab,black_12%,transparent)] " +
  "[--nm-rim:color-mix(in_oklab,white_35%,transparent)] " +
  "relative isolate inline-flex h-8 cursor-pointer items-center rounded-xl bg-sk-accent px-3.5 text-[13px]/5 " +
  "font-semibold text-sk-accent-fg outline-none select-none hover:bg-sk-accent-hover active:bg-sk-accent-active " +
  "transition-[background-color,box-shadow] duration-(--sk-motion-fast) ease-sk-out " +
  "focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-sk-ring";

// Like the Neumorph ghost button: no body, and on hover the panel dips under it.
const CLOSE =
  "absolute top-2.5 right-2.5 grid size-7 cursor-pointer place-items-center rounded-full text-sk-muted outline-none " +
  "transition-[color,box-shadow] duration-(--sk-motion-fast) ease-sk-out hover:text-sk-ink " +
  "hover:[box-shadow:inset_2px_2px_5px_var(--nm-shade),inset_-2px_-2px_5px_var(--nm-lit)] " +
  "active:[box-shadow:inset_3px_3px_7px_var(--nm-shade),inset_-3px_-3px_7px_var(--nm-lit)] " +
  "focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-sk-ring " +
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
          sideOffset={14}
          collisionPadding={12}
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
