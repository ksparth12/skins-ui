"use client";

import { Dialog } from "@base-ui/react/dialog";
import type { ReactNode } from "react";

type Tone = "default" | "danger";

export interface ModalProps {
  /** The label of the button that opens it. */
  triggerLabel?: string;
  /** The heading, read out when it opens. */
  title?: string;
  /** The line under the title. */
  description?: string;
  /** Anything else to show between the description and the actions. */
  children?: ReactNode;
  /** The label of the main action. */
  confirmLabel?: string;
  /** The label of the button that closes it. */
  cancelLabel?: string;
  /** Danger colours the main action red, for things that can't be undone. */
  tone?: Tone;
  /** Called when the main action is pressed, just before it closes. */
  onConfirm?: () => void;
  /** Open when it first renders. */
  defaultOpen?: boolean;
  /** Controls whether it is open. Pair it with onOpenChange. */
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
}

/*
 * Clay: a soft, puffy sheet in a tint of your colour, over a soft dim of the page, like the Clay card.
 * A broad highlight sits on its upper left, a shade gathers along the bottom edge inside and a soft
 * neutral shadow falls below. It grows in slightly from the centre and fades; the buttons match the
 * Clay button, and pressing one squeezes it in.
 */
const BACKDROP =
  "fixed inset-0 z-50 bg-black/40 transition-opacity duration-(--sk-motion-slow) ease-sk-out " +
  "data-ending-style:duration-(--sk-motion-slow-exit) data-starting-style:opacity-0 " +
  "data-ending-style:opacity-0";

const POPUP =
  "fixed top-1/2 left-1/2 z-50 w-[min(28rem,calc(100vw-2rem))] -translate-x-1/2 -translate-y-1/2 isolate " +
  "rounded-[28px] bg-sk-hue-100 p-6 text-sk-ink outline-none inset-shadow-[0_-8px_16px_0] " +
  "inset-shadow-black/10 shadow-[0_2px_4px_0,0_32px_64px_-20px] shadow-black/30 " +
  "before:pointer-events-none before:absolute before:inset-0 before:-z-10 before:rounded-[inherit] " +
  "before:bg-radial-[ellipse_at_25%_0%] before:from-white/80 before:to-transparent before:to-55% " +
  "dark:bg-sk-hue-950 dark:inset-shadow-black/40 dark:shadow-black/70 dark:before:from-white/10 " +
  "transition-[opacity,scale,translate] duration-(--sk-motion-slow) ease-sk-out " +
  "data-ending-style:duration-(--sk-motion-slow-exit) data-starting-style:scale-95 " +
  "data-starting-style:opacity-0 data-ending-style:scale-95 data-ending-style:opacity-0 " +
  // Under reduced motion it only fades.
  "motion-reduce:data-starting-style:scale-100 motion-reduce:data-ending-style:scale-100";

const TITLE =
  "font-sk-display text-lg/7 font-semibold tracking-tight";

const DESCRIPTION =
  "mt-1.5 text-sm/6 text-pretty text-sk-ink/70 dark:text-sk-muted";

// A puffy button: highlight on the upper left, shade along the bottom inside, a soft shadow below.
// Pressing squeezes it in: it shrinks a little and the inner shade moves to the top.
const BUTTON =
  "relative isolate inline-flex h-10 shrink-0 cursor-pointer items-center justify-center rounded-2xl px-4.5 " +
  "text-sm font-bold transition-[background-color,box-shadow,scale] duration-(--sk-motion-fast) ease-sk-out " +
  "inset-shadow-[0_-5px_10px_0] inset-shadow-black/18 shadow-[0_10px_20px_-8px] shadow-black/35 " +
  "dark:shadow-black/70 before:pointer-events-none before:absolute before:inset-0 before:-z-10 before:rounded-[inherit] " +
  "before:bg-radial-[ellipse_at_30%_0%] before:from-white/30 before:to-transparent before:to-60% " +
  "active:scale-[0.96] active:inset-shadow-[0_4px_10px_0] active:inset-shadow-black/22 motion-reduce:active:scale-100 " +
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sk-ring";

const SECONDARY =
  "bg-sk-surface text-sk-ink inset-shadow-black/10 before:from-white hover:bg-sk-well " +
  "dark:bg-sk-raised dark:inset-shadow-black/40 dark:before:from-white/12 dark:hover:bg-sk-overlay";

const PRIMARY: Record<Tone, string> = {
  default: "bg-sk-accent-hover text-sk-accent-fg hover:bg-sk-accent-active",
  danger: "bg-sk-danger-solid-hover text-sk-danger-solid-fg hover:bg-sk-danger-solid-active",
};

const join = (...parts: Array<string | false | undefined>) => parts.filter(Boolean).join(" ");

export function Modal({
  triggerLabel = "Open",
  title,
  description,
  children,
  confirmLabel = "Confirm",
  cancelLabel = "Cancel",
  tone,
  onConfirm,
  defaultOpen,
  open,
  onOpenChange,
}: ModalProps) {
  const t: Tone = tone === "danger" ? "danger" : "default";
  return (
    <Dialog.Root defaultOpen={defaultOpen} open={open} onOpenChange={onOpenChange ? (next) => onOpenChange(next) : undefined}>
      <Dialog.Trigger className={join(BUTTON, PRIMARY[t])}>{triggerLabel}</Dialog.Trigger>
      <Dialog.Portal>
        <Dialog.Backdrop className={BACKDROP} />
        <Dialog.Popup className={POPUP}>
          {title && <Dialog.Title className={TITLE}>{title}</Dialog.Title>}
          {description && <Dialog.Description className={DESCRIPTION}>{description}</Dialog.Description>}
          {children}
          <div className="mt-6 flex flex-wrap justify-end gap-2.5">
            <Dialog.Close className={join(BUTTON, SECONDARY)}>{cancelLabel}</Dialog.Close>
            <Dialog.Close className={join(BUTTON, PRIMARY[t])} onClick={onConfirm}>
              {confirmLabel}
            </Dialog.Close>
          </div>
        </Dialog.Popup>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
