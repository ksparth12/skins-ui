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
 * Chrome: the Chrome secondary button opens a plate of polished metal, silver in light mode and gunmetal
 * in dark mode, like the Chrome card. Light falls from the top: a bright bevel along the upper edge, a
 * soft shade just under the middle and a little light again at the foot, with a machined edge and a
 * neutral drop. A small tail of the same metal points at the button. The button holds a pressed shade
 * while the panel is open, and a soft sheen passes over it once on hover. The plate fades in and slides a
 * few pixels from the side it opens on, growing only from 98% since metal doesn't stretch, and closes a
 * step quicker. Under reduced motion it only fades and the sheen stays out.
 */
// The reflection, bevel, edge and drop, from the Chrome button. Every layer is one gradient and one
// shadow list, so a state only retunes the variables.
const METAL =
  "overflow-hidden " +
  "bg-[image:linear-gradient(180deg,var(--chrome-top),var(--chrome-mid)_44%,var(--chrome-low)_58%,transparent_84%,var(--chrome-lift))] " +
  "[box-shadow:inset_0_1px_0_var(--chrome-bevel),inset_0_-1px_0_var(--chrome-foot),0_0_0_1px_var(--chrome-edge),0_1px_2px_var(--chrome-drop),0_6px_12px_-6px_var(--chrome-drop)] " +
  "[--chrome-drop:color-mix(in_oklab,black_22%,transparent)] dark:[--chrome-drop:color-mix(in_oklab,black_70%,transparent)] " +
  // The sheen passes once on hover; moving away resets it out of sight, so it never runs backwards.
  "before:pointer-events-none before:absolute before:inset-y-0 before:-left-1/2 before:z-0 before:w-1/3 before:-skew-x-12 " +
  "before:bg-linear-to-r before:from-transparent before:via-(--chrome-sheen) before:to-transparent before:transition-none " +
  "hover:not-data-disabled:before:translate-x-[450%] hover:not-data-disabled:before:transition-transform " +
  "hover:not-data-disabled:before:duration-700 hover:not-data-disabled:before:ease-sk-out motion-reduce:before:hidden";

const TRIGGER =
  METAL + " " +
  "relative isolate inline-flex shrink-0 cursor-pointer items-center justify-center whitespace-nowrap bg-sk-surface " +
  "font-semibold text-sk-ink outline-none select-none text-shadow-[0_1px_0] text-shadow-white/90 " +
  // Silver: a white face shaded by the same travel.
  "[--chrome-top:transparent] [--chrome-mid:color-mix(in_oklab,black_3%,transparent)] " +
  "[--chrome-low:color-mix(in_oklab,black_11%,transparent)] [--chrome-lift:color-mix(in_oklab,black_2%,transparent)] " +
  "[--chrome-bevel:white] [--chrome-foot:color-mix(in_oklab,white_70%,transparent)] " +
  "[--chrome-edge:color-mix(in_oklab,black_18%,transparent)] [--chrome-sheen:color-mix(in_oklab,white_85%,transparent)] " +
  "hover:not-data-disabled:[--chrome-mid:color-mix(in_oklab,black_5%,transparent)] " +
  // Pressed while held, and held there while its panel is open.
  "active:not-data-disabled:[--chrome-low:color-mix(in_oklab,black_16%,transparent)] " +
  "data-popup-open:[--chrome-mid:color-mix(in_oklab,black_5%,transparent)] " +
  "data-popup-open:[--chrome-low:color-mix(in_oklab,black_16%,transparent)] " +
  // Gunmetal: a dark face lit from above.
  "dark:bg-sk-raised dark:text-shadow-[0_-1px_0] dark:text-shadow-black/60 " +
  "dark:[--chrome-top:color-mix(in_oklab,white_16%,transparent)] dark:[--chrome-mid:color-mix(in_oklab,white_6%,transparent)] " +
  "dark:[--chrome-low:color-mix(in_oklab,black_30%,transparent)] dark:[--chrome-lift:color-mix(in_oklab,white_7%,transparent)] " +
  "dark:[--chrome-bevel:color-mix(in_oklab,white_20%,transparent)] dark:[--chrome-foot:color-mix(in_oklab,white_6%,transparent)] " +
  "dark:[--chrome-edge:color-mix(in_oklab,black_80%,transparent)] dark:[--chrome-sheen:color-mix(in_oklab,white_14%,transparent)] " +
  "dark:hover:not-data-disabled:[--chrome-mid:color-mix(in_oklab,white_9%,transparent)] " +
  "dark:active:not-data-disabled:[--chrome-low:color-mix(in_oklab,black_45%,transparent)] " +
  "dark:data-popup-open:[--chrome-mid:color-mix(in_oklab,white_9%,transparent)] " +
  "dark:data-popup-open:[--chrome-low:color-mix(in_oklab,black_45%,transparent)] " +
  "transition-[background-color,box-shadow,scale] duration-(--sk-motion-fast) ease-sk-out " +
  "motion-safe:active:not-data-disabled:scale-[0.97] " +
  "focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-sk-ring " +
  "data-disabled:cursor-not-allowed data-disabled:opacity-45";

const SIZES: Record<Size, string> = {
  sm: "h-8 rounded-lg px-3.5 text-[13px]/5",
  md: "h-10 rounded-xl px-5 text-sm/5",
  lg: "h-12 rounded-[14px] px-6 text-[15px]/6",
};

const POPUP =
  "relative w-72 max-w-(--available-width) origin-(--transform-origin) rounded-xl bg-sk-surface p-4 text-sk-ink " +
  "outline-none " +
  // The reflection: one smooth top-to-bottom travel, kept faint so text stays easy to read.
  "bg-[image:linear-gradient(180deg,var(--chrome-top),var(--chrome-mid)_42%,var(--chrome-low)_62%,var(--chrome-lift))] " +
  // Bevel, foot, machined edge and drop, all neutral.
  "[box-shadow:inset_0_1px_0_var(--chrome-bevel),inset_0_-1px_0_var(--chrome-foot),0_0_0_1px_var(--chrome-edge),0_1px_2px_var(--chrome-drop),0_16px_32px_-12px_var(--chrome-drop)] " +
  // Silver.
  "[--chrome-top:transparent] [--chrome-mid:color-mix(in_oklab,black_3%,transparent)] " +
  "[--chrome-low:color-mix(in_oklab,black_8%,transparent)] [--chrome-lift:color-mix(in_oklab,black_2%,transparent)] " +
  "[--chrome-bevel:white] [--chrome-foot:color-mix(in_oklab,white_70%,transparent)] " +
  "[--chrome-edge:color-mix(in_oklab,black_16%,transparent)] [--chrome-drop:color-mix(in_oklab,black_20%,transparent)] " +
  // Gunmetal.
  "dark:bg-sk-raised " +
  "dark:[--chrome-top:color-mix(in_oklab,white_11%,transparent)] dark:[--chrome-mid:color-mix(in_oklab,white_4%,transparent)] " +
  "dark:[--chrome-low:color-mix(in_oklab,black_22%,transparent)] dark:[--chrome-lift:color-mix(in_oklab,white_5%,transparent)] " +
  "dark:[--chrome-bevel:color-mix(in_oklab,white_20%,transparent)] dark:[--chrome-foot:color-mix(in_oklab,white_5%,transparent)] " +
  "dark:[--chrome-edge:color-mix(in_oklab,black_80%,transparent)] dark:[--chrome-drop:color-mix(in_oklab,black_70%,transparent)] " +
  "transition-[opacity,scale,translate] duration-(--sk-motion-base) ease-sk-out " +
  "data-ending-style:duration-(--sk-motion-base-exit) data-starting-style:scale-98 data-starting-style:opacity-0 " +
  "data-ending-style:scale-98 data-ending-style:opacity-0 " +
  "data-[side=top]:data-starting-style:translate-y-1 data-[side=bottom]:data-starting-style:-translate-y-1 " +
  "data-[side=left]:data-starting-style:translate-x-1 data-[side=right]:data-starting-style:-translate-x-1 " +
  "motion-reduce:transition-opacity motion-reduce:data-starting-style:scale-100 " +
  "motion-reduce:data-ending-style:scale-100 motion-reduce:data-starting-style:translate-none";

// The tail starts on the plate's edge, so its fill covers the machined edge there and the two read as one
// piece. It takes the metal's tone where it meets the plate. Base UI slides it along the edge to stay on
// the button when the plate is nudged.
const ARROW =
  "flex h-2.5 w-5 data-[side=left]:h-5 data-[side=left]:w-2.5 data-[side=right]:h-5 data-[side=right]:w-2.5 " +
  "data-[side=top]:top-full data-[side=bottom]:bottom-full data-[side=left]:left-full data-[side=right]:right-full " +
  "data-[side=bottom]:*:rotate-180 data-[side=left]:*:-rotate-90 data-[side=right]:*:rotate-90";

// Struck into the metal: a light edge under the letters in light mode, a dark one above them in dark mode.
const TITLE =
  "pr-8 text-sm/5 font-semibold text-balance text-shadow-[0_1px_0] text-shadow-white/90 " +
  "dark:text-shadow-[0_-1px_0] dark:text-shadow-black/60";

const DESCRIPTION = "mt-1 pr-2 text-[13px]/5 text-pretty text-sk-muted";

const BODY = "mt-3";

// The Chrome primary button: anodised metal in your colour.
const ACTION =
  METAL + " " +
  "relative isolate inline-flex h-8 cursor-pointer items-center rounded-lg bg-sk-accent px-3.5 text-[13px]/5 " +
  "font-semibold text-sk-accent-fg outline-none select-none text-shadow-[0_-1px_0] text-shadow-black/25 " +
  "[--chrome-top:color-mix(in_oklab,white_30%,transparent)] [--chrome-mid:color-mix(in_oklab,white_6%,transparent)] " +
  "[--chrome-low:color-mix(in_oklab,black_14%,transparent)] [--chrome-lift:color-mix(in_oklab,white_12%,transparent)] " +
  "[--chrome-bevel:color-mix(in_oklab,white_45%,transparent)] [--chrome-foot:color-mix(in_oklab,white_14%,transparent)] " +
  "[--chrome-edge:color-mix(in_oklab,black_30%,transparent)] [--chrome-sheen:color-mix(in_oklab,white_28%,transparent)] " +
  "hover:bg-sk-accent-hover active:bg-sk-accent-active active:[--chrome-low:color-mix(in_oklab,black_22%,transparent)] " +
  "transition-[background-color,box-shadow,scale] duration-(--sk-motion-fast) ease-sk-out motion-safe:active:scale-[0.97] " +
  "focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-sk-ring";

// Like the Chrome ghost button: bare until hovered, when a faint bevel catches the light.
const CLOSE =
  "absolute top-2.5 right-2.5 grid size-7 cursor-pointer place-items-center rounded-lg text-sk-muted outline-none " +
  "transition-[background-color,color,box-shadow] duration-(--sk-motion-fast) ease-sk-out hover:bg-sk-hover " +
  "hover:text-sk-ink active:bg-sk-press " +
  "hover:[box-shadow:inset_0_1px_0_white,0_0_0_1px_color-mix(in_oklab,black_8%,transparent)] " +
  "dark:hover:[box-shadow:inset_0_1px_0_color-mix(in_oklab,white_10%,transparent)] " +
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
        <span className="relative z-[1]">{triggerLabel}</span>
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
                  <span className="relative z-[1]">{actionLabel}</span>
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
                <path d="M0 0h20L11.5 8.5q-1.5 1.5-3 0Z" className="fill-sk-surface dark:fill-sk-raised" />
                {/* The metal's tone where the tail meets the plate: its top edge, its foot or its middle. */}
                <path
                  d="M0 0h20L11.5 8.5q-1.5 1.5-3 0Z"
                  className="fill-(--chrome-mid) in-data-[side=bottom]:fill-(--chrome-top) in-data-[side=top]:fill-(--chrome-lift)"
                />
                <path d="M0 0L8.5 8.5q1.5 1.5 3 0L20 0" fill="none" strokeWidth="1" className="stroke-(--chrome-edge)" />
              </svg>
            </BasePopover.Arrow>
          </BasePopover.Popup>
        </BasePopover.Positioner>
      </BasePopover.Portal>
    </BasePopover.Root>
  );
}
