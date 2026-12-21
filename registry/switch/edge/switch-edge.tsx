"use client";

import { Switch as BaseSwitch } from "@base-ui/react/switch";
import type { ComponentPropsWithRef } from "react";

type Size = "sm" | "md";

export type SwitchProps = Omit<ComponentPropsWithRef<typeof BaseSwitch.Root>, "className"> & {
  /** The visible name of the setting. Without one, pass aria-label. */
  label?: string;
  /** Small or medium. The label grows with it. */
  size?: Size;
  className?: string;
};

/*
 * Edge: the track is set 3px inside a thin neutral plate, like a key in its frame, the same way as the
 * Edge button and card. The plate is the switch itself (a soft tint with a hairline edge); the track is
 * drawn inside it with a faint drop, and fills with the indicator colour when on. The plate stays
 * neutral, so the colour lives only in the track and never reads as a focus ring.
 */
const LABEL =
  "inline-flex items-center gap-3 font-medium text-sk-ink select-none has-data-disabled:cursor-not-allowed " +
  "has-data-disabled:opacity-45";

const TRACK =
  "relative isolate flex shrink-0 cursor-pointer data-disabled:cursor-not-allowed focus-visible:outline-2 " +
  "focus-visible:outline-offset-2 focus-visible:outline-sk-ring " +
  "transition-[translate,background-color,box-shadow] duration-(--sk-motion-base) ease-sk-out rounded-full " +
  // The plate, deepening a little under the pointer.
  "p-[5px] bg-black/5 inset-ring inset-ring-black/8 dark:bg-white/6 dark:inset-ring-white/8 " +
  "hover:not-data-disabled:bg-black/8 dark:hover:not-data-disabled:bg-white/9 " +
  // The track, 3px inside the plate with concentric corners.
  "before:pointer-events-none before:absolute before:inset-[3px] before:-z-10 before:rounded-full " +
  "before:bg-(--edge-face) before:[box-shadow:inset_0_1px_0_var(--edge-shine),0_1px_2px_var(--edge-drop)] " +
  "before:transition-[background-color] before:duration-(--sk-motion-base) before:ease-sk-out " +
  "[--edge-face:color-mix(in_oklab,black_14%,var(--sk-surface))] [--edge-shine:transparent] " +
  "[--edge-drop:color-mix(in_oklab,black_14%,transparent)] " +
  "dark:[--edge-face:color-mix(in_oklab,white_16%,var(--sk-raised))] " +
  "dark:[--edge-shine:color-mix(in_oklab,white_8%,transparent)] dark:[--edge-drop:color-mix(in_oklab,black_50%,transparent)] " +
  "data-checked:[--edge-face:var(--sk-indicator)] data-checked:[--edge-shine:color-mix(in_oklab,white_22%,transparent)]";

const THUMB =
  "block transition-[translate,background-color,box-shadow] duration-(--sk-motion-base) ease-sk-out " +
  "rounded-full bg-white shadow-[0_0_0_0.5px_0,0_1px_2px_0] shadow-black/20 data-checked:bg-sk-indicator-fg " +
  // Under reduced motion the thumb jumps across; only its colour eases.
  "motion-reduce:transition-[background-color]";

// The plate is a little larger than a plain track, so the track inside keeps room for the thumb.
const SIZES: Record<Size, { track: string; thumb: string; text: string }> = {
  sm: { track: "h-6 w-10", thumb: "size-3.5 data-checked:translate-x-4", text: "text-[13px]" },
  md: { track: "h-7 w-12", thumb: "size-[18px] data-checked:translate-x-5", text: "text-sm" },
};

const join = (...parts: Array<string | false | undefined>) => parts.filter(Boolean).join(" ");

export function Switch({ label, size, className, ...rest }: SwitchProps) {
  const s = SIZES[size === "sm" ? "sm" : "md"];
  return (
    <label className={join(LABEL, s.text, className)}>
      <BaseSwitch.Root {...rest} className={join(TRACK, s.track)}>
        <BaseSwitch.Thumb className={join(THUMB, s.thumb)} />
      </BaseSwitch.Root>
      {label}
    </label>
  );
}
